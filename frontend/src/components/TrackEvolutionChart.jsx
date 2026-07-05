import React from "react";
import {
  ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis,
  CartesianGrid, Tooltip,
} from "recharts";

function fmtLapTime(seconds) {
  if (seconds == null) return "-";
  const m = Math.floor(seconds / 60);
  const s = (seconds % 60).toFixed(2).padStart(5, "0");
  return `${m}:${s}`;
}

export default function TrackEvolutionChart({ points }) {
  return (
    <div className="chart-card">
      <div className="chart-title">TRACK EVOLUTION <span>field median lap time by lap number</span></div>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={points} margin={{ top: 10, right: 20, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#242830" vertical={false} />
          <XAxis
            dataKey="lap_number"
            label={{ value: "Lap", position: "insideBottom", offset: -2, fill: "var(--text-faint)", fontSize: 11 }}
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
          />
          <YAxis
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            width={64}
            tickFormatter={fmtLapTime}
            domain={["dataMin - 0.5", "dataMax + 0.5"]}
          />
          <Tooltip
            formatter={(value, name) => [fmtLapTime(value), "Median lap time"]}
            labelFormatter={(l) => `Lap ${l}`}
            contentStyle={{ background: "var(--panel-raised)", border: "1px solid var(--border)", fontFamily: "var(--font-mono)", fontSize: 12 }}
          />
          <Area type="monotone" dataKey="median_lap_time" stroke="var(--accent-green)" fill="var(--accent-green)" fillOpacity={0.12} isAnimationActive={false} />
          <Line type="monotone" dataKey="median_lap_time" stroke="var(--accent-green)" dot={false} strokeWidth={2} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
      <p className="note">Track grip typically improves (lap times fall) as rubber is laid down through a session — flat or rising sections often flag traffic, weather, or a red flag.</p>
      <style>{`
        .chart-card { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 18px 8px; }
        .chart-title { font-family: var(--font-display); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px; }
        .chart-title span { font-family: var(--font-mono); text-transform: none; letter-spacing: 0; color: var(--text-faint); margin-left: 8px; font-size: 11px; }
        .note { font-size: 12px; color: var(--text-faint); margin: 4px 0 10px; }
      `}</style>
    </div>
  );
}
