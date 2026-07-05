"""
main.py — FastAPI backend for the F1 Pit Wall Telemetry Dashboard.

Run locally:
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

All data comes from FastF1 (https://docs.fastf1.dev), which pulls real
session/telemetry data recorded by the official F1 timing system.
The first request for a given year/event/session will download and cache
data to ./ff1_cache — subsequent requests are fast.
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional

import telemetry_service as svc

app = FastAPI(title="F1 Pit Wall Telemetry API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _wrap(fn, *args, **kwargs):
    try:
        return fn(*args, **kwargs)
    except Exception as exc:  # surface FastF1 / data errors as clean HTTP errors
        raise HTTPException(status_code=502, detail=f"{type(exc).__name__}: {exc}")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/seasons")
def seasons():
    # FastF1 / F1 timing data is reliably available from 2018 onward
    import datetime
    current_year = datetime.date.today().year
    return {"seasons": list(range(current_year, 2017, -1))}


@app.get("/api/events")
def events(year: int = Query(..., description="Season year, e.g. 2024")):
    return {"events": _wrap(svc.get_event_schedule, year)}


@app.get("/api/sessions")
def sessions(year: int, event: str):
    return {"sessions": _wrap(svc.get_sessions_for_event, year, event)}


@app.get("/api/drivers")
def drivers(year: int, event: str, session: str):
    return {"drivers": _wrap(svc.get_drivers_for_session, year, event, session)}


@app.get("/api/telemetry/compare")
def telemetry_compare(
    year: int, event: str, session: str,
    driver1: str, driver2: str,
    lap1: str = "fastest", lap2: str = "fastest",
):
    return _wrap(svc.compare_drivers_telemetry, year, event, session,
                 driver1.upper(), driver2.upper(), lap1, lap2)


@app.get("/api/telemetry/corners")
def telemetry_corners(
    year: int, event: str, session: str,
    driver1: str, driver2: str,
    lap1: str = "fastest", lap2: str = "fastest",
):
    return {"corners": _wrap(svc.get_corner_comparison_table, year, event, session,
                              driver1.upper(), driver2.upper(), lap1, lap2)}


@app.get("/api/tyres")
def tyres(year: int, event: str, session: str, drivers: str):
    """`drivers` is a comma-separated list of driver codes, e.g. VER,HAM"""
    driver_list = [d.strip().upper() for d in drivers.split(",") if d.strip()]
    return {"drivers": _wrap(svc.tyre_degradation, year, event, session, driver_list)}


@app.get("/api/track-evolution")
def track_evolution(year: int, event: str, session: str):
    return {"laps": _wrap(svc.track_evolution, year, event, session)}
