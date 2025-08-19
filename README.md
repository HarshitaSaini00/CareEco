# A Near Real-Time/Configurable Data Synchronization System (MERN)

This project demonstrates a configurable, near real-time sync between two MongoDB collections representing a local and a cloud data source.

## Features
- Detect changed documents since last sync (both directions)
- Conflict resolution: last-write-wins (default), cloud-wins, local-wins
- Configurable directions: both, local_to_cloud, cloud_to_local
- Scheduling: interval (ms) or cron expression
- Minimal React dashboard to manage config, run sync on demand, and simulate changes

## Tech
- Server: Node.js, Express, Mongoose, node-cron
- Client: React + Vite
- DB: MongoDB (two collections on the same DB)

## Getting Started

1) Prereq: MongoDB running locally.

2) Server (Windows paths shown)
```
cd assignment\assignment\server
# create .env with MONGO_URI and PORT or copy from .env.example
# Sample .env contents:
#
# MONGO_URI=mongodb://127.0.0.1:27017/sync_assignment
# PORT=4000
npm i
npm run dev
```
Server runs at http://localhost:4000

3) Client
```
cd ..\client
npm i
npm run dev
```
Client runs at http://localhost:5173 and proxies /api to the server.

## API Highlights
- GET /api/sync/config
- POST /api/sync/config
- POST /api/sync/run
- POST /api/sync/local  { externalId, data }
- POST /api/sync/cloud  { externalId, data }
- GET  /api/sync/local
- GET  /api/sync/cloud

## Notes
- Collections: `local_items`, `cloud_items`, and `sync_state`.
- Each item: { externalId, data, updatedAt, lastUpdatedBy, deleted }
- For simplicity, `updatedAt` is managed at write time and compared for conflicts.
