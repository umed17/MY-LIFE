# MY LIFE — Deploy

## Санҷиши маҳаллӣ (production mode)

```bash
# 1. backend/.env — JWT_SECRET (≥16), CLIENT_ORIGIN, SMTP (ихтиёрӣ)
cp backend/.env.example backend/.env

# 2. Build
npm run build

# 3. Start (сайт + API дар порти 3001)
cd backend
set NODE_ENV=production
set SERVE_STATIC=1
npm start
```

Windows PowerShell:

```powershell
$env:NODE_ENV="production"
$env:SERVE_STATIC="1"
npm run build
npm start
```

Санҷиш: `http://localhost:3001/api/health` → `{"ok":true,"mode":"production"}`

## Docker

```bash
# backend/.env пур кунед
docker compose up -d --build
```

Маълумот дар volume `mylife-data` (SQLite).

## Environment

| Variable | Лозим? | Тавсиф |
|----------|--------|--------|
| `JWT_SECRET` | ✅ production | ≥16 аломат, тасодуфӣ |
| `CLIENT_ORIGIN` | ✅ | URL-и сайт (https://…) |
| `PORT` | | Пешфарз 3001 |
| `SMTP_*` | барои email | Фаромӯшии парол |
| `VITE_API_URL` | | Холӣ агар як домен |

## HTTPS

Пеши Node **Nginx** / **Caddy** гузоред; `proxy_pass` → `localhost:3001`.