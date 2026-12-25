# Deploy: Netlify (сайт) + Render (API)

Netlify **танҳо frontend**-ро мегирад. **Express + SQLite** дар Render (ренг/free) кор мекунад.

## A) API дар Render (аввал)

1. [https://dashboard.render.com](https://dashboard.render.com) → аккаунт / GitHub пайванд кунед.
2. **New +** → **Web Service** → репо **`umed17/MY-LIFE`**.
3. Танзимот:
   - **Name:** `my-life-api`
   - **Root Directory:** `backend`
   - **Runtime:** Node
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Instance type:** Free (агар лозим бошад)
4. **Environment Variables:**

   | Key | Value |
   |-----|--------|
   | `NODE_ENV` | `production` |
   | `SERVE_STATIC` | `0` |
   | `JWT_SECRET` | матни тасодуфӣ ≥16 аломат |
   | `CLIENT_ORIGIN` | муваққат `https://my-life.netlify.app` (баъд иваз) |

5. **Disks** → Add disk:
   - **Mount path:** `/opt/render/project/src/data`
   - **Size:** 1 GB
6. **Create Web Service** — интизор шавед то **Deploy** сабук шавад.
7. URL-и сервисро нусха бардоред, мисол:  
   `https://my-life-api.onrender.com`  
   Санҷиш: браузер → `https://my-life-api.onrender.com/api/health`

## B) Frontend дар Netlify

1. [https://app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → **GitHub** → `MY-LIFE`.
2. Netlify `netlify.toml`-ро мехонад (танзимотҳо автоматӣ):
   - Base: `frontend`
   - Build: `npm run build`
   - Publish: `dist`
3. **Site configuration** → **Environment variables**:

   | Key | Value |
   |-----|--------|
   | `VITE_API_URL` | `https://my-life-api.onrender.com` (бе `/` дар охир) |

4. **Deploy site**.
5. URL-и Netlify-ро гиред, мисол `https://something.netlify.app`.

## C) Пайваст кардан (CORS)

1. Дар **Render** → сервис → **Environment** → `CLIENT_ORIGIN`-ро тағйир диҳед ба URL-и **ҳақиқии** Netlify (мисол `https://something.netlify.app`).
2. **Save** → Render худ rebuild мекунад.
3. Дар Netlify → **Deploys** → **Trigger deploy** (агар `VITE_API_URL` иваз шуда бошад).

## Санҷиш

- Сайт Netlify кушоед → бақайдгирӣ / воридшавӣ.
- Агар хато: браузер → F12 → Network → дархостҳои `/api/...` URL ва статусро бубинед.

## Фаромӯшии парол

Дар Render SMTP (`SMTP_HOST`, `SMTP_USER`, …) илова кунед — мисол `backend/.env.example`.