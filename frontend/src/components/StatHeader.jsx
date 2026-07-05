import React from "react";

function fmtLapTime(seconds) {
  if (seconds == null) return "-";
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(3).padStart(6, "0");
  return `${m}:${s}`;
}

export default function StatHeader({ compare }) {
  const { driver1: d1, driver2: d2 } = compare;
  const gap = d1.lap_time != null && d2.lap_time != null ? d2.lap_time - d1.lap_time : null;

  return (
    <div className="stat-header">
      <div className="driver-block" style={{ borderColor: d1.color }}>
        <div className="driver-name" style={{ color: d1.color }}>{d1.code}</div>
        <div className="lap-time">{fmtLapTime(d1.lap_time)}</div>
        <div className="compound">{d1.compound || "—"}</div>
      </div>

      <div className="gap-block">
        <div className="gap-label">GAP</div>
        <div className="gap-value" style={{ color: gap > 0 ? "var(--accent-yellow)" : "var(--accent-purple)" }}>
          {gap == null ? "-" : `${gap > 0 ? "+" : ""}${gap.toFixed(3)}s`}
        </div>
      </div>

      <div className="driver-block" style={{ borderColor: d2.color }}>
        <div className="driver-name" style={{ color: d2.color }}>{d2.code}</div>
        <div className="lap-time">{fmtLapTime(d2.lap_time)}</div>
        <div className="compound">{d2.compound || "—"}</div>
      </div>

      <style>{`
        .stat-header {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 14px 22px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }
        .driver-block {
          border-left: 3px solid;
          padding-left: 14px;
        }
        .driver-name { font-family: var(--font-display); font-size: 20px; letter-spacing: 0.04em; }
        .lap-time { font-family: var(--font-mono); font-size: 22px; }
        .compound { font-family: var(--font-mono); font-size: 11px; color: var(--text-faint); text-transform: uppercase; }
        .gap-block { text-align: center; min-width: 100px; }
        .gap-label { font-family: var(--font-display); font-size: 11px; letter-spacing: 0.1em; color: var(--text-faint); }
        .gap-value { font-family: var(--font-mono); font-size: 22px; font-weight: 700; }
      `}</style>
    </div>
  );
}
