import React from "react";
import {
  ResponsiveContainer, ComposedChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine, Legend,
} from "recharts";

export default function SpeedTraceChart({ data, driver1, driver2, corners }) {
  return (
    <div className="chart-card">
      <div className="chart-title">SPEED TRACE <span>km/h vs distance</span></div>
      <ResponsiveContainer width="100%" height={320}>
        <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#242830" vertical={false} />
          <XAxis
            dataKey="distance"
            tickFormatter={(v) => `${Math.round(v)}m`}
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
          />
          <YAxis
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            width={40}
          />
          <Tooltip content={<TelemetryTooltip driver1={driver1} driver2={driver2} unit=" km/h" field="speed" />} />
          <Legend wrapperStyle={{ fontFamily: "var(--font-body)", fontSize: 12 }} />
          {corners.map((c) => (
            <ReferenceLine
              key={c.number}
              x={c.distance}
              stroke="#3a3f49"
              strokeDasharray="2 4"
              label={{
                value: `${c.number}${c.letter || ""}`,
                position: "top",
                fill: "var(--text-faint)",
                fontSize: 10,
                fontFamily: "var(--font-mono)",
              }}
            />
          ))}
          <Line type="monotone" dataKey="speed1" name={driver1.code} stroke={driver1.color} dot={false} strokeWidth={2} isAnimationActive={false} />
          <Line type="monotone" dataKey="speed2" name={driver2.code} stroke={driver2.color} dot={false} strokeWidth={2} isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
      <style>{`
        .chart-card {
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px 18px 8px;
        }
        .chart-title {
          font-family: var(--font-display);
          font-size: 13px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 8px;
        }
        .chart-title span {
          font-family: var(--font-mono);
          text-transform: none;
          letter-spacing: 0;
          color: var(--text-faint);
          margin-left: 8px;
          font-size: 11px;
        }
      `}</style>
    </div>
  );
}

export function TelemetryTooltip({ active, payload, label, driver1, driver2, unit = "", field }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: "var(--panel-raised)", border: "1px solid var(--border)",
      borderRadius: 4, padding: "8px 12px", fontFamily: "var(--font-mono)", fontSize: 12,
    }}>
      <div style={{ color: "var(--text-faint)", marginBottom: 4 }}>{Math.round(label)}m</div>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ color: p.stroke || p.fill }}>
          {p.name}: {typeof p.value === "number" ? p.value.toFixed(1) : p.value}{unit}
        </div>
      ))}
    </div>
  );
}
