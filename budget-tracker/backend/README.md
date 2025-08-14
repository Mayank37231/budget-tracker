# Budget Tracker Backend (JSON storage, no native build)

Pure-JS backend. No C++ build tools required. Stores transactions in `data/transactions.json` and caches USD→INR rate for 15 minutes with offline fallbacks.

## Setup
```bash
copy .env.example .env   # Windows
# or: cp .env.example .env

npm install
npm run init:db
npm run dev  # http://localhost:4000
```

## Endpoints
- `GET /api/health`
- `GET /api/rate`
- `GET /api/transactions`
- `GET /api/summary`
- `POST /api/transactions?offline=0|1`  (server validates, UTC timestamps, converts using cached rate)
- `POST /api/convert-pending`  (attempt conversion for any pending items; client may call after regaining connectivity)

## Notes
- Description limited to 100 chars; amount must be positive.
- Timestamps stored as UTC ISO strings and should be shown in local time by the frontend.
- Category colors should be fixed on the client for consistent charts.
