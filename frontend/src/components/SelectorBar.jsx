import React from "react";

function Field({ label, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      <style>{`
        .field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .field-label {
          font-family: var(--font-display);
          font-size: 11px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--text-faint);
        }
      `}</style>
    </label>
  );
}

export default function SelectorBar({
  seasons, events, sessions, drivers,
  year, setYear, event, setEvent, session, setSession,
  driver1, setDriver1, driver2, setDriver2,
  loading,
}) {
  return (
    <div className="selector-bar">
      <Field label="Season">
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {seasons.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </Field>

      <Field label="Grand Prix">
        <select value={event} onChange={(e) => setEvent(e.target.value)} disabled={!events.length}>
          <option value="">Select event…</option>
          {events.map((ev) => (
            <option key={ev.round} value={ev.name}>{ev.round}. {ev.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Session">
        <select value={session} onChange={(e) => setSession(e.target.value)} disabled={!sessions.length}>
          <option value="">Select session…</option>
          {sessions.map((s) => (
            <option key={s.code} value={s.code}>{s.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Driver 1">
        <select value={driver1} onChange={(e) => setDriver1(e.target.value)} disabled={!drivers.length}>
          <option value="">—</option>
          {drivers.map((d) => (
            <option key={d.code} value={d.code}>{d.code} · {d.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Driver 2">
        <select value={driver2} onChange={(e) => setDriver2(e.target.value)} disabled={!drivers.length}>
          <option value="">—</option>
          {drivers.map((d) => (
            <option key={d.code} value={d.code}>{d.code} · {d.name}</option>
          ))}
        </select>
      </Field>

      {loading && <span className="loading-tag">SYNCING…</span>}

      <style>{`
        .selector-bar {
          display: flex;
          gap: 20px;
          align-items: flex-end;
          flex-wrap: wrap;
          padding: 16px 20px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: var(--radius);
        }
        .selector-bar select {
          background-color: var(--panel-raised);
          color: var(--text);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 7px 10px;
          font-family: var(--font-mono);
          font-size: 13px;
          min-width: 150px;
          color-scheme: dark;
        }
        .selector-bar select:disabled { opacity: 0.4; }
        .selector-bar select option {
          background-color: var(--panel-raised);
          color: var(--text);
        }
        .loading-tag {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--accent-purple);
          letter-spacing: 0.1em;
          align-self: center;
          animation: blink 1.2s infinite;
        }
        @keyframes blink { 50% { opacity: 0.35; } }
      `}</style>
    </div>
  );
}
