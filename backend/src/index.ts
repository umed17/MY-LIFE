import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { assertProductionEnv } from './env.js'
import authRoutes from './routes/auth.js'
import stateRoutes from './routes/state.js'
import { attachFrontend } from './static.js'
import './db.js'

assertProductionEnv()

const app = express()
const port = Number(process.env.PORT ?? 3001)
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173'
const serveStatic =
  process.env.NODE_ENV === 'production' || process.env.SERVE_STATIC === '1'

if (serveStatic) {
  app.set('trust proxy', 1)
}

app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  }),
)
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mode: serveStatic ? 'production' : 'development' })
})

app.use('/api/auth', authRoutes)
app.use('/api/state', stateRoutes)

if (serveStatic) {
  attachFrontend(app)
}

app.listen(port, '0.0.0.0', () => {
  const base = clientOrigin || `http://localhost:${port}`
  console.log(`MY LIFE: ${base} (port ${port})`)
})