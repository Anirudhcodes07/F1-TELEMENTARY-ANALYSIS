"""
telemetry_service.py

Wraps the FastF1 library (https://docs.fastf1.dev) to pull REAL F1 telemetry
(from the official F1 timing feed) and shape it into JSON-friendly structures
for the pit wall dashboard frontend.

FastF1 needs outbound internet access (to the F1 live timing / Ergast mirrors)
the first time a session is requested. Results are cached to disk afterwards
(see CACHE_DIR below) so repeat requests are fast and work offline.
"""

import os
import numpy as np
import pandas as pd
import fastf1
import fastf1.plotting
from functools import lru_cache

CACHE_DIR = os.path.join(os.path.dirname(__file__), "ff1_cache")
os.makedirs(CACHE_DIR, exist_ok=True)
fastf1.Cache.enable_cache(CACHE_DIR)

SESSION_NAMES = {
    "FP1": "Practice 1",
    "FP2": "Practice 2",
    "FP3": "Practice 3",
    "Q": "Qualifying",
    "SQ": "Sprint Qualifying",
    "S": "Sprint",
    "R": "Race",
}

# Fallback compound colors if fastf1.plotting lookup fails for a given season
COMPOUND_FALLBACK_COLORS = {
    "SOFT": "#DA291C",
    "MEDIUM": "#FFD12E",
    "HARD": "#F0F0EC",
    "INTERMEDIATE": "#43B02A",
    "WET": "#0067AD",
    "UNKNOWN": "#888888",
}


def _clean(value):
    """Recursively replace NaN/NaT/inf with None so the payload is valid JSON."""
    if isinstance(value, dict):
        return {k: _clean(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_clean(v) for v in value]
    if isinstance(value, float) and (np.isnan(value) or np.isinf(value)):
        return None
    if isinstance(value, (pd.Timestamp,)):
        return str(value)
    if isinstance(value, pd.Timedelta):
        return value.total_seconds()
    if pd.isna(value) if not isinstance(value, (list, dict)) else False:
        return None
    return value


@lru_cache(maxsize=16)
def _load_session(year: int, event: str, session: str):
    ses = fastf1.get_session(year, event, session)
    ses.load(telemetry=True, laps=True, weather=False, messages=False)
    return ses


def get_event_schedule(year: int):
    schedule = fastf1.get_event_schedule(year, include_testing=False)
    events = []
    for _, row in schedule.iterrows():
        events.append({
            "round": int(row["RoundNumber"]),
            "name": row["EventName"],
            "location": row["Location"],
            "country": row["Country"],
            "date": str(row["EventDate"].date()) if pd.notna(row["EventDate"]) else None,
        })
    return events


def get_sessions_for_event(year: int, event: str):
    schedule = fastf1.get_event_schedule(year, include_testing=False)
    match = schedule[schedule["EventName"] == event]
    if match.empty:
        # allow partial / fuzzy match on name or location
        match = schedule[schedule["EventName"].str.contains(event, case=False, na=False)]
    if match.empty:
        return []
    row = match.iloc[0]
    sessions = []
    for i in range(1, 6):
        key = f"Session{i}"
        if key in row and pd.notna(row[key]) and row[key]:
            code = {
                "Practice 1": "FP1", "Practice 2": "FP2", "Practice 3": "FP3",
                "Qualifying": "Q", "Sprint Qualifying": "SQ", "Sprint": "S",
                "Race": "R", "Sprint Shootout": "SQ",
            }.get(row[key], row[key])
            sessions.append({"code": code, "name": row[key]})
    return sessions


def get_drivers_for_session(year: int, event: str, session: str):
    ses = _load_session(year, event, session)
    drivers = []
    for drv_num in ses.drivers:
        info = ses.get_driver(drv_num)
        try:
            color = fastf1.plotting.get_driver_color(info["Abbreviation"], session=ses)
        except Exception:
            color = "#999999"
        drivers.append({
            "code": info["Abbreviation"],
            "number": info["DriverNumber"],
            "name": f"{info['FirstName']} {info['LastName']}",
            "team": info["TeamName"],
            "color": color,
        })
    return drivers


def _corner_markers(ses):
    circuit = ses.get_circuit_info()
    corners = []
    for _, c in circuit.corners.iterrows():
        corners.append({
            "number": int(c["Number"]),
            "letter": c.get("Letter", "") or "",
            "distance": float(c["Distance"]),
        })
    return corners


def compare_drivers_telemetry(year: int, event: str, session: str,
                               driver1: str, driver2: str,
                               lap1: str = "fastest", lap2: str = "fastest"):
    ses = _load_session(year, event, session)

    def _get_lap(drv, lap_choice):
        laps = ses.laps.pick_driver(drv)
        if lap_choice == "fastest":
            return laps.pick_fastest()
        return laps[laps["LapNumber"] == int(lap_choice)].iloc[0]

    l1 = _get_lap(driver1, lap1)
    l2 = _get_lap(driver2, lap2)

    tel1 = l1.get_telemetry().add_distance()
    tel2 = l2.get_telemetry().add_distance()

    # cumulative time in seconds from start of the lap, per telemetry sample
    tel1 = tel1.copy()
    tel2 = tel2.copy()
    tel1["t_s"] = (tel1["Time"] - tel1["Time"].iloc[0]).dt.total_seconds()
    tel2["t_s"] = (tel2["Time"] - tel2["Time"].iloc[0]).dt.total_seconds()

    max_dist = float(min(tel1["Distance"].max(), tel2["Distance"].max()))
    grid = np.linspace(0, max_dist, 400)

    def interp(tel, col):
        return np.interp(grid, tel["Distance"], tel[col])

    speed1 = interp(tel1, "Speed")
    speed2 = interp(tel2, "Speed")
    throttle1 = interp(tel1, "Throttle")
    throttle2 = interp(tel2, "Throttle")
    brake1 = interp(tel1, "Brake").astype(float)
    brake2 = interp(tel2, "Brake").astype(float)
    gear1 = interp(tel1, "nGear")
    gear2 = interp(tel2, "nGear")
    time1 = interp(tel1, "t_s")
    time2 = interp(tel2, "t_s")
    delta = time2 - time1  # positive => driver2 slower (has lost time) at this point

    corners = _corner_markers(ses)

    def driver_meta(code):
        info = ses.get_driver(code)
        try:
            color = fastf1.plotting.get_driver_color(code, session=ses)
        except Exception:
            color = "#999999"
        return {"code": code, "name": f"{info['FirstName']} {info['LastName']}", "color": color}

    payload = {
        "distance": grid.tolist(),
        "corners": corners,
        "driver1": {
            **driver_meta(driver1),
            "lap_time": l1["LapTime"].total_seconds() if pd.notna(l1["LapTime"]) else None,
            "compound": l1.get("Compound"),
            "speed": speed1.tolist(),
            "throttle": throttle1.tolist(),
            "brake": brake1.tolist(),
            "gear": gear1.tolist(),
        },
        "driver2": {
            **driver_meta(driver2),
            "lap_time": l2["LapTime"].total_seconds() if pd.notna(l2["LapTime"]) else None,
            "compound": l2.get("Compound"),
            "speed": speed2.tolist(),
            "throttle": throttle2.tolist(),
            "brake": brake2.tolist(),
            "gear": gear2.tolist(),
        },
        "delta_seconds": delta.tolist(),  # driver2 relative to driver1
    }
    return _clean(payload)


def tyre_degradation(year: int, event: str, session: str, drivers: list[str]):
    ses = _load_session(year, event, session)
    result = []
    for drv in drivers:
        laps = ses.laps.pick_driver(drv).pick_quicklaps(1.15)  # drop obvious outliers
        if laps.empty:
            laps = ses.laps.pick_driver(drv)
        stints = []
        for (stint_num, compound), grp in laps.groupby(["Stint", "Compound"]):
            grp = grp.sort_values("LapNumber")
            try:
                color = fastf1.plotting.get_compound_color(compound, session=ses)
            except Exception:
                color = COMPOUND_FALLBACK_COLORS.get(str(compound).upper(), "#888888")
            laps_data = []
            for _, lap in grp.iterrows():
                lt = lap["LapTime"]
                laps_data.append({
                    "lap_number": int(lap["LapNumber"]),
                    "tyre_life": int(lap["TyreLife"]) if pd.notna(lap["TyreLife"]) else None,
                    "lap_time": lt.total_seconds() if pd.notna(lt) else None,
                })
            if laps_data:
                stints.append({
                    "stint": int(stint_num),
                    "compound": compound,
                    "color": color,
                    "laps": laps_data,
                })
        info = ses.get_driver(drv)
        try:
            drv_color = fastf1.plotting.get_driver_color(drv, session=ses)
        except Exception:
            drv_color = "#999999"
        result.append({
            "code": drv,
            "name": f"{info['FirstName']} {info['LastName']}",
            "color": drv_color,
            "stints": stints,
        })
    return _clean(result)


def track_evolution(year: int, event: str, session: str):
    ses = _load_session(year, event, session)
    laps = ses.laps.pick_quicklaps(1.10)
    if laps.empty:
        laps = ses.laps
    grouped = laps.groupby("LapNumber")["LapTime"].median().dropna()
    points = [{"lap_number": int(ln), "median_lap_time": lt.total_seconds()}
              for ln, lt in grouped.items()]
    points.sort(key=lambda p: p["lap_number"])

    # rolling improvement relative to first valid lap group, as a simple
    # "track evolution" / rubber-in indicator
    if points:
        baseline = points[0]["median_lap_time"]
        for p in points:
            p["delta_vs_first"] = p["median_lap_time"] - baseline
    return _clean(points)


def get_corner_comparison_table(year: int, event: str, session: str,
                                 driver1: str, driver2: str,
                                 lap1: str = "fastest", lap2: str = "fastest"):
    """Per-corner min speed + arrival time delta for two drivers on chosen laps."""
    base = compare_drivers_telemetry(year, event, session, driver1, driver2, lap1, lap2)
    distance = np.array(base["distance"])
    speed1 = np.array(base["driver1"]["speed"])
    speed2 = np.array(base["driver2"]["speed"])
    delta = np.array(base["delta_seconds"])

    rows = []
    corners = base["corners"]
    for i, c in enumerate(corners):
        d = c["distance"]
        next_d = corners[i + 1]["distance"] if i + 1 < len(corners) else distance[-1]
        mask = (distance >= d - 30) & (distance <= min(d + 30, next_d))
        if not mask.any():
            continue
        idx_min1 = np.argmin(speed1[mask])
        idx_min2 = np.argmin(speed2[mask])
        rows.append({
            "corner": c["number"],
            "letter": c["letter"],
            "min_speed_driver1": float(speed1[mask][idx_min1]),
            "min_speed_driver2": float(speed2[mask][idx_min2]),
            "delta_at_corner": float(delta[mask][len(delta[mask]) // 2]),
        })
    return _clean(rows)
