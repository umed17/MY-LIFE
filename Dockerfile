# MY LIFE — single container (API + static frontend + SQLite)
FROM node:22-bookworm-slim AS build

RUN apt-get update && apt-get install -y python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./frontend/
COPY backend/package.json backend/package-lock.json ./backend/

RUN npm ci --prefix frontend && npm ci --prefix backend

COPY frontend ./frontend
COPY backend ./backend

RUN npm run build --prefix frontend && npm run build --prefix backend

FROM node:22-bookworm-slim AS run

RUN apt-get update && apt-get install -y python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV SERVE_STATIC=1
ENV PORT=3001

COPY backend/package.json backend/package-lock.json ./backend/
RUN npm ci --prefix backend --omit=dev

COPY --from=build /app/backend/dist ./backend/dist
COPY --from=build /app/frontend/dist ./frontend/dist

RUN mkdir -p /app/backend/data

EXPOSE 3001
VOLUME ["/app/backend/data"]

CMD ["node", "backend/dist/index.js"]