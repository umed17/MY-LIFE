# MY LIFE

Premium bilingual personal life management app (Tajik + Russian).

## Stack

- React + TypeScript + Vite
- `i18next` + `react-i18next`
- Framer Motion, Lucide, Recharts
- Local persistence via `localStorage`

## Languages

- Default: **Tajik (`tg`)** — stored in `localStorage` key `mylife-lang`
- Secondary: **Russian (`ru`)**
- Switch instantly from the header language switcher (no page reload)

Translations live in:

- `frontend/src/i18n/locales/tg/translation.json`
- `frontend/src/i18n/locales/ru/translation.json`

## Run (development)

Terminal 1 — API:

```bash
cd backend
cp .env.example .env   # if .env missing
npm install
npm run dev
```

Terminal 2 — frontend:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** → register with email + password. Data is stored on the server (SQLite in `backend/data/`). After logout, sign in again with the same email.

## Deploy (your server)

1. Set strong `JWT_SECRET` in `backend/.env`.
2. Set `CLIENT_ORIGIN` to your site URL (e.g. `https://my-life.example.com`).
3. Build frontend with `VITE_API_URL=` empty if API is served on same host behind reverse proxy, or set full API URL.
4. Run `npm run start` in `backend` and serve `frontend/dist` via nginx/Caddy.

## Build

```bash
cd frontend
npm run build
```

Locale formatting uses `tg-TJ` / `ru-RU`, timezone `Asia/Dushanbe`, currency **TJS**.