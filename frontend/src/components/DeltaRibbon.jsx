import React from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";

/**
 * Renders the gap between driver2 and driver1 through the lap.
 * Positive (yellow) = driver2 is behind / losing time at this point.
 * Negative (purple) = driver2 is ahead / gaining time at this point.
 * This purple/yellow split mirrors the "fastest sector" delta convention
 * used on real F1 broadcast graphics.
 */
export default function DeltaRibbon({ data, driver1, driver2 }) {
  const shaped = data.map((d) => ({
    distance: d.distance,
    gain: d.delta < 0 ? d.delta : 0,
    loss: d.delta > 0 ? d.delta : 0,
  }));

  return (
    <div className="chart-card">
      <div className="chart-title">
        DELTA <span>{driver2.code} relative to {driver1.code} · seconds</span>
      </div>
      <ResponsiveContainer width="100%" height={140}>
        <AreaChart data={shaped} margin={{ top: 6, right: 20, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#242830" vertical={false} />
          <XAxis dataKey="distance" hide />
          <YAxis
            stroke="var(--text-faint)"
            tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }}
            width={40}
            tickFormatter={(v) => v.toFixed(1)}
          />
          <ReferenceLine y={0} stroke="var(--text-faint)" />
          <Tooltip
            formatter={(value, name) => {
              const v = value || 0;
              return [`${v.toFixed(3)}s`, name === "loss" ? `${driver2.code} losing` : `${driver2.code} gaining`];
            }}
            labelFormatter={(l) => `${Math.round(l)}m`}
            contentStyle={{
              background: "var(--panel-raised)", border: "1px solid var(--border)",
              fontFamily: "var(--font-mono)", fontSize: 12,
            }}
          />
          <Area type="monotone" dataKey="loss" stroke="var(--accent-yellow)" fill="var(--accent-yellow)" fillOpacity={0.25} isAnimationActive={false} />
          <Area type="monotone" dataKey="gain" stroke="var(--accent-purple)" fill="var(--accent-purple)" fillOpacity={0.3} isAnimationActive={false} />
        </AreaChart>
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
