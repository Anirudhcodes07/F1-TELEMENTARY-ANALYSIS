# Pit Wall — F1 Telemetry Dashboard

A pit-wall style dashboard for comparing real F1 driver telemetry: speed traces,
throttle/brake, corner-by-corner deltas, tyre degradation, and track evolution.

Data comes from **[FastF1](https://docs.fastf1.dev)**, which pulls actual session
data recorded by the official F1 timing system (car telemetry, lap times, tyre
stints, etc.) for every session back to 2018.

```
f1-dashboard/
├── backend/    FastAPI service wrapping FastF1
└── frontend/   React (Vite) dashboard UI
```

## 1. Backend setup

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate   # optional but recommended
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The first request for a given year/event/session downloads real telemetry from
FastF1's data sources and caches it in `backend/ff1_cache/`. This requires
internet access; after the first fetch, everything is served from the local
cache and works offline. Interactive API docs: `http://localhost:8000/docs`.

### Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /api/seasons` | Years available |
| `GET /api/events?year=` | Grand Prix calendar for a season |
| `GET /api/sessions?year=&event=` | Sessions (FP1–3, Q, Sprint, Race) for an event |
| `GET /api/drivers?year=&event=&session=` | Drivers who took part, with team colors |
| `GET /api/telemetry/compare?...&driver1=&driver2=` | Distance-aligned speed/throttle/brake/gear + delta trace for two drivers |
| `GET /api/telemetry/corners?...&driver1=&driver2=` | Per-corner min speed & gap table |
| `GET /api/tyres?...&drivers=VER,HAM` | Stint-by-stint lap times vs tyre age, colored by compound |
| `GET /api/track-evolution?year=&event=&session=` | Field median lap time by lap number (grip evolution) |

By default `lap1`/`lap2` pick each driver's fastest lap; pass a lap number
instead (`lap1=23`) to compare specific laps.

## 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`). If your backend
runs somewhere other than `http://localhost:8000`, set `VITE_API_BASE` in a
`.env` file in `frontend/`:

```
VITE_API_BASE=http://localhost:8000
```

## Notes on data availability

- FastF1 telemetry (speed/throttle/brake/gear) is generally reliable from the
  **2018 season onward**.
- Some early-season or red-flagged sessions have incomplete telemetry; the
  backend will surface a clear error message rather than fail silently.
- The FastF1 cache can grow large over time — it's safe to delete
  `backend/ff1_cache/` at any point; data will simply be re-downloaded.
