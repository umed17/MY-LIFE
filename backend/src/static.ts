import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Express } from 'express'
import express from 'express'

const moduleDir = path.dirname(fileURLToPath(import.meta.url))

export function resolveFrontendDist(): string | null {
  if (process.env.STATIC_DIR) {
    const dir = path.resolve(process.env.STATIC_DIR)
    if (fs.existsSync(path.join(dir, 'index.html'))) return dir
    return null
  }

  const candidates = [
    path.join(moduleDir, '../../frontend/dist'),
    path.join(process.cwd(), 'frontend', 'dist'),
    path.join(process.cwd(), '..', 'frontend', 'dist'),
  ]

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'index.html'))) return dir
  }
  return null
}

export function attachFrontend(app: Express) {
  const dist = resolveFrontendDist()
  if (!dist) {
    console.warn('[MY LIFE] frontend/dist ёфт нашуд — танҳо API кор мекунад.')
    return
  }

  console.log(`[MY LIFE] Static files: ${dist}`)
  app.use(express.static(dist, { index: false, maxAge: '7d' }))
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(dist, 'index.html'))
  })
}