# Aura Trip Builder (merged, updated)

This repository contains two separate projects:
- `backend/` — Express API server (port 5000)
- `Frontend/` — Vite React frontend (port 8080 dev)

We configured the Vite dev server to proxy `/api` requests to `http://localhost:5000`.

## Run locally

### Backend
```bash
cd backend
npm install
cp .env.example .env
# fill .env with your keys
npm run dev
```

### Frontend
```bash
cd Frontend
npm install
# dev server runs on port 8080 (vite)
npm run dev
```

## Notes
- Do not commit `.env` with secrets.
- Backend env keys: see backend/.env.example
- Frontend can access VITE_ prefixed env vars via import.meta.env.VITE_*
- For production, build frontend (`npm run build`) and deploy separately.
