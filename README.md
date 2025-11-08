# FuelEU Maritime — Minimal Full-Stack Implementation

Overview
- Minimal hexagonal-style example implementing Fuel EU compliance calculations, banking and pooling features.
- Backend: Node.js + TypeScript (Express). Frontend: React + TypeScript (Vite).
- This repository is a scaffold for the assignment; core logic implemented and exposed via /api.

Setup (backend)
1. `cd backend`
2. `npm install`
3. `npm run dev`
   - Server will run on http://localhost:4000
Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`
   - Frontend will proxy requests to backend in this minimal example; open index.html with dev server.

API examples
- `GET /api/routes`
- `POST /api/routes/R001/baseline`
- `GET /api/routes/comparison`
- `GET /api/compliance/cb?shipId=R001&year=2024`
- `POST /api/pools` JSON body: { year:2024, members: [{shipId:'R001', cbBefore:100}, ...] }

Tests
- Backend: `cd backend && npm run test`

Notes
- For brevity and to keep the assignment self-contained, the backend uses in-memory stores for routes & banking in this scaffold.
- Prisma schema and docker-compose are included for a full Postgres-backed implementation if you run migrations and provide DATABASE_URL.
