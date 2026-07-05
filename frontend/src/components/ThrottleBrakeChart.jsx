import React from "react";
import {
  ResponsiveContainer, ComposedChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";
import { TelemetryTooltip } from "./SpeedTraceChart.jsx";

export default function ThrottleBrakeChart({ data, driver1, driver2 }) {
  return (
    <div className="chart-card">
      <div className="chart-title">THROTTLE &amp; BRAKE <span>% applied vs distance</span></div>
      <ResponsiveContainer width="100%" height={240}>
        <ComposedChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#242830" vertical={false} />
          <XAxis dataKey="distance" tickFormatter={(v) => `${Math.round(v)}m`} stroke="var(--text-faint)" tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }} />
          <YAxis stroke="var(--text-faint)" tick={{ fontFamily: "var(--font-mono)", fontSize: 11 }} width={36} domain={[0, 100]} />
          <Tooltip content={<TelemetryTooltip driver1={driver1} driver2={driver2} unit="%" />} />
          <Legend wrapperStyle={{ fontFamily: "var(--font-body)", fontSize: 12 }} />
          <Line type="monotone" dataKey="throttle1" name={`${driver1.code} throttle`} stroke={driver1.color} dot={false} strokeWidth={1.75} isAnimationActive={false} />
          <Line type="monotone" dataKey="throttle2" name={`${driver2.code} throttle`} stroke={driver2.color} dot={false} strokeWidth={1.75} strokeDasharray="4 2" isAnimationActive={false} />
          <Line type="stepAfter" dataKey="brake1Pct" name={`${driver1.code} brake`} stroke="var(--accent-red)" dot={false} strokeWidth={1.25} isAnimationActive={false} />
          <Line type="stepAfter" dataKey="brake2Pct" name={`${driver2.code} brake`} stroke="var(--accent-red)" strokeOpacity={0.5} dot={false} strokeWidth={1.25} strokeDasharray="4 2" isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
      <style>{`
        .chart-card { background: var(--panel); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 18px 8px; }
        .chart-title { font-family: var(--font-display); font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px; }
        .chart-title span { font-family: var(--font-mono); text-transform: none; letter-spacing: 0; color: var(--text-faint); margin-left: 8px; font-size: 11px; }
      `}</style>
    </div>
  );
}
