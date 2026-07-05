import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api.js";
import SelectorBar from "./components/SelectorBar.jsx";
import StatHeader from "./components/StatHeader.jsx";
import SpeedTraceChart from "./components/SpeedTraceChart.jsx";
import DeltaRibbon from "./components/DeltaRibbon.jsx";
import ThrottleBrakeChart from "./components/ThrottleBrakeChart.jsx";
import CornerTable from "./components/CornerTable.jsx";
import TyreDegradationChart from "./components/TyreDegradationChart.jsx";
import TrackEvolutionChart from "./components/TrackEvolutionChart.jsx";

const TABS = [
  { id: "speed", label: "Speed & Delta" },
  { id: "throttle", label: "Throttle / Brake" },
  { id: "corners", label: "Corner Table" },
  { id: "tyres", label: "Tyre Degradation" },
  { id: "evolution", label: "Track Evolution" },
];

export default function App() {
  const [seasons, setSeasons] = useState([]);
  const [year, setYear] = useState(null);
  const [events, setEvents] = useState([]);
  const [event, setEvent] = useState("");
  const [sessions, setSessions] = useState([]);
  const [session, setSession] = useState("");
  const [drivers, setDrivers] = useState([]);
  const [driver1, setDriver1] = useState("");
  const [driver2, setDriver2] = useState("");

  const [activeTab, setActiveTab] = useState("speed");

  const [compareData, setCompareData] = useState(null);
  const [cornerRows, setCornerRows] = useState(null);
  const [tyreData, setTyreData] = useState(null);
  const [evolutionData, setEvolutionData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // --- cascading selectors ---
  useEffect(() => {
    api.seasons().then((r) => {
      setSeasons(r.seasons);
      setYear(r.seasons[1] ?? r.seasons[0]); // default to last completed season
    }).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!year) return;
    setEvent(""); setSessions([]); setSession(""); setDrivers([]);
    api.events(year).then((r) => setEvents(r.events)).catch((e) => setError(e.message));
  }, [year]);

  useEffect(() => {
    if (!year || !event) return;
    setSession(""); setDrivers([]);
    api.sessions(year, event).then((r) => setSessions(r.sessions)).catch((e) => setError(e.message));
  }, [year, event]);

  useEffect(() => {
    if (!year || !event || !session) return;
    setDrivers([]); setDriver1(""); setDriver2("");
    setLoading(true);
    api.drivers(year, event, session)
      .then((r) => {
        setDrivers(r.drivers);
        if (r.drivers.length >= 2) {
          setDriver1(r.drivers[0].code);
          setDriver2(r.drivers[1].code);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [year, event, session]);

  // --- per-tab data fetching ---
  useEffect(() => {
    if (!year || !event || !session || !driver1 || !driver2) return;
    if (driver1 === driver2) return;

    if (activeTab === "speed" || activeTab === "throttle") {
      setLoading(true); setError("");
      api.compareTelemetry({ year, event, session, driver1, driver2 })
        .then(setCompareData)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }
    if (activeTab === "corners") {
      setLoading(true); setError("");
      api.cornerTable({ year, event, session, driver1, driver2 })
        .then((r) => setCornerRows(r.corners))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }
    if (activeTab === "tyres") {
      setLoading(true); setError("");
      api.tyres(year, event, session, [driver1, driver2])
        .then((r) => setTyreData(r.drivers))
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }
  }, [activeTab, year, event, session, driver1, driver2]);

  useEffect(() => {
    if (!year || !event || !session || activeTab !== "evolution") return;
    setLoading(true); setError("");
    api.trackEvolution(year, event, session)
      .then((r) => setEvolutionData(r.laps))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [activeTab, year, event, session]);

  const chartRows = useMemo(() => {
    if (!compareData) return [];
    const { distance, driver1: d1, driver2: d2, delta_seconds } = compareData;
    return distance.map((dist, i) => ({
      distance: dist,
      speed1: d1.speed[i],
      speed2: d2.speed[i],
      throttle1: d1.throttle[i],
      throttle2: d2.throttle[i],
      brake1Pct: d1.brake[i] ? 100 : 0,
      brake2Pct: d2.brake[i] ? 100 : 0,
      delta: delta_seconds[i],
    }));
  }, [compareData]);

  const driversPicked = driver1 && driver2 && driver1 !== driver2;

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">P/W</span>
          <div>
            <h1>PIT WALL</h1>
            <p>Telemetry &amp; race-strategy analysis, built on real FastF1 session data</p>
          </div>
        </div>
      </header>

      <SelectorBar
        seasons={seasons} events={events} sessions={sessions} drivers={drivers}
        year={year ?? ""} setYear={setYear}
        event={event} setEvent={setEvent}
        session={session} setSession={setSession}
        driver1={driver1} setDriver1={setDriver1}
        driver2={driver2} setDriver2={setDriver2}
        loading={loading}
      />

      {error && <div className="error-banner">⚠ {error}</div>}

      {!driversPicked && activeTab !== "evolution" && (
        <div className="empty-state">Pick a season, event, session, and two different drivers to compare.</div>
      )}

      <nav className="tab-strip">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={t.id === activeTab ? "tab active" : "tab"}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="content">
        {activeTab === "speed" && compareData && driversPicked && (
          <>
            <StatHeader compare={compareData} />
            <SpeedTraceChart data={chartRows} driver1={compareData.driver1} driver2={compareData.driver2} corners={compareData.corners} />
            <DeltaRibbon data={chartRows} driver1={compareData.driver1} driver2={compareData.driver2} />
          </>
        )}

        {activeTab === "throttle" && compareData && driversPicked && (
          <>
            <StatHeader compare={compareData} />
            <ThrottleBrakeChart data={chartRows} driver1={compareData.driver1} driver2={compareData.driver2} />
          </>
        )}

        {activeTab === "corners" && cornerRows && compareData && driversPicked && (
          <CornerTable rows={cornerRows} driver1={compareData.driver1} driver2={compareData.driver2} />
        )}

        {activeTab === "tyres" && tyreData && driversPicked && (
          <TyreDegradationChart drivers={tyreData} />
        )}

        {activeTab === "evolution" && evolutionData && (
          <TrackEvolutionChart points={evolutionData} />
        )}
      </main>

      <style>{`
        .app { max-width: 1180px; margin: 0 auto; padding: 28px 24px 60px; display: flex; flex-direction: column; gap: 18px; }
        .app-header { padding-bottom: 4px; }
        .brand { display: flex; align-items: center; gap: 16px; }
        .brand-mark {
          font-family: var(--font-mono); font-weight: 700; font-size: 14px;
          border: 1px solid var(--accent-purple); color: var(--accent-purple);
          padding: 6px 9px; border-radius: 4px; letter-spacing: 0.05em;
        }
        .brand h1 { font-family: var(--font-display); font-size: 28px; margin: 0; letter-spacing: 0.03em; }
        .brand p { margin: 2px 0 0; color: var(--text-faint); font-size: 13px; }
        .tab-strip { display: flex; gap: 4px; border-bottom: 1px solid var(--border); }
        .tab {
          background: transparent; border: none; color: var(--text-faint);
          font-family: var(--font-display); font-size: 13px; letter-spacing: 0.04em;
          text-transform: uppercase; padding: 10px 16px; cursor: pointer;
          border-bottom: 2px solid transparent;
        }
        .tab:hover { color: var(--text); }
        .tab.active { color: var(--accent-purple); border-bottom-color: var(--accent-purple); }
        .content { display: flex; flex-direction: column; gap: 16px; }
        .empty-state {
          padding: 40px; text-align: center; color: var(--text-faint);
          border: 1px dashed var(--border); border-radius: var(--radius); font-size: 14px;
        }
        .error-banner {
          background: rgba(232, 72, 58, 0.12); border: 1px solid var(--accent-red);
          color: var(--accent-red); padding: 10px 16px; border-radius: var(--radius);
          font-family: var(--font-mono); font-size: 13px;
        }
      `}</style>
    </div>
  );
}
