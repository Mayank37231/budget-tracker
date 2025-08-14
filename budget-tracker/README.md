# USD→INR Budget Tracker (Express + React)

A ready-to-run full-stack app that tracks expenses in USD/INR, converts to INR using a cached exchange rate, persists data, and shows a real-time summary with a per-category pie chart.

## Features & Requirements Mapping
- Exchange rate cached for 15 minutes (memory + DB meta).
- Transaction input (Amount, Currency, Category, optional Description). Stores original & INR, UTC timestamp.
- Summary view: total INR, count, per-category breakdown (pie chart) with consistent colors.
- Storage: SQLite persisting across restarts.
- Offline: queue in localStorage; server supports `?offline=1` to store without immediate conversion and converts later using cached rate.
- Validation: reject non-positive amounts; limit description to 100 chars.

## Quick Start
### Backend
```bash
cd backend
copy .env.example .env
npm i
npm run init:db
npm run dev   # http://localhost:4000
```
### Frontend
```bash
cd ../frontend
npm i
npm run dev   # http://localhost:5173
```
Vite proxies `/api` to the backend.

## Build / Production
- Backend: `npm run start`
- Frontend: `npm run build` then `npm run preview` (or serve `dist/` and proxy `/api`).

## Tech
Backend: Node.js, Express, better-sqlite3, Zod, node-fetch  
Frontend: React 18, Vite, Recharts
