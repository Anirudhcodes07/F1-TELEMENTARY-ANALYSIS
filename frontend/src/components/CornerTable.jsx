import React from "react";

export default function CornerTable({ rows, driver1, driver2 }) {
  return (
    <div className="chart-card">
      <div className="chart-title">CORNER BY CORNER <span>min speed &amp; gap at apex</span></div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Corner</th>
              <th style={{ color: driver1.color }}>{driver1.code} min km/h</th>
              <th style={{ color: driver2.color }}>{driver2.code} min km/h</th>
              <th>Faster</th>
              <th>Gap at corner</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const faster = r.min_speed_driver1 >= r.min_speed_driver2 ? driver1 : driver2;
              return (
                <tr key={r.corner}>
                  <td className="mono">T{r.corner}{r.letter}</td>
                  <td className="mono">{r.min_speed_driver1.toFixed(0)}</td>
                  <td className="mono">{r.min_speed_driver2.toFixed(0)}</td>
                  <td>
                    <span className="badge" style={{ borderColor: faster.color, color: faster.color }}>
                      {faster.code}
                    </span>
                  </td>
                  <td className="mono" style={{ color: r.delta_at_corner > 0 ? "var(--accent-yellow)" : "var(--accent-purple)" }}>
                    {r.delta_at_corner > 0 ? "+" : ""}{r.delta_at_corner.toFixed(3)}s
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <style>{`
        .chart-card { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 18px; }
        .chart-title { font-family: var(--font-display); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 12px; }
        .chart-title span { font-family: var(--font-mono); text-transform: none; letter-spacing: 0; color: var(--text-faint); margin-left: 8px; font-size: 11px; }
        .table-wrap { max-height: 360px; overflow-y: auto; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th { text-align: left; font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.05em; font-size: 11px; color: var(--text-faint); padding: 6px 10px; position: sticky; top: 0; background: var(--panel); border-bottom: 1px solid var(--border); }
        td { padding: 6px 10px; border-bottom: 1px solid #1e2229; }
        .mono { font-family: var(--font-mono); }
        .badge { border: 1px solid; border-radius: 3px; padding: 1px 6px; font-family: var(--font-mono); font-size: 11px; }
      `}</style>
    </div>
  );
}
