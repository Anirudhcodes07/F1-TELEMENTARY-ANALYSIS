import React from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";

function fmtLapTime(seconds) {
  if (seconds == null) return "-";
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(3).padStart(6, "0");
  return `${m}:${s}`;
}

export default function TyreDegradationChart({ drivers }) {
  // Flatten to one Line per (driver, stint), each carrying its own data array.
  const lines = [];
  drivers.forEach((drv, di) => {
    drv.stints.forEach((stint) => {
      lines.push({
        key: `${drv.code}-s${stint.stint}`,
        name: `${drv.code} · stint ${stint.stint} (${stint.compound})`,
        color: stint.color,
        dash: di % 2 === 0 ? "0" : "5 3",
        data: stint.laps.map((l) => ({ tyre_life: l.tyre_life, lap_time: l.lap_time })),
      });
    });
  });

  return (
    <div className="chart-card">
      <div className="chart-title">TYRE DEGRADATION <span>lap time vs tyre age, by stint &amp; compound</span></div>
      <ResponsiveContainer width="100%" height={340}>
        <LineChart margin={{ top: 10, right: 20, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#242830" vertical={false} />
          <XAxis
            dataKey="tyre_life"
            type="number"
            allowDuplicatedCategory={false}
            label={{ value: "Tyre life (laps)", position: "insideBottom", offset: -2, fill: "var(--text-faint)", fontSize: 11 }}
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
          />
          <YAxis
            dataKey="lap_time"
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            width={60}
            tickFormatter={fmtLapTime}
            domain={["dataMin - 0.5", "dataMax + 0.5"]}
          />
          <Tooltip
            formatter={(value, name) => [fmtLapTime(value), name]}
            labelFormatter={(l) => `Tyre life: ${l} laps`}
            contentStyle={{ background: "var(--panel-raised)", border: "1px solid var(--border)", fontFamily: "var(--font-mono)", fontSize: 12 }}
          />
          <Legend wrapperStyle={{ fontFamily: "var(--font-body)", fontSize: 11 }} />
          {lines.map((l) => (
            <Line
              key={l.key}
              data={l.data}
              dataKey="lap_time"
              name={l.name}
              stroke={l.color}
              strokeDasharray={l.dash}
              dot={{ r: 2 }}
              strokeWidth={2}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
      <style>{`
        .chart-card { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 18px 8px; }
        .chart-title { font-family: var(--font-display); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px; }
        .chart-title span { font-family: var(--font-mono); text-transform: none; letter-spacing: 0; color: var(--text-faint); margin-left: 8px; font-size: 11px; }
      `}</style>
    </div>
  );
}
