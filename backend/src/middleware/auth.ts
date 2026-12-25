import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'

export type AuthUser = { id: string; email: string }

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser
  }
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET must be set (min 16 chars). Copy backend/.env.example to backend/.env')
  }
  return secret
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, email: user.email }, jwtSecret(), { expiresIn: '30d' })
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'UNAUTHORIZED' })
    return
  }
  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, jwtSecret()) as jwt.JwtPayload
    if (!payload.sub || typeof payload.email !== 'string') {
      res.status(401).json({ error: 'UNAUTHORIZED' })
      return
    }
    req.user = { id: String(payload.sub), email: payload.email }
    next()
  } catch {
    res.status(401).json({ error: 'UNAUTHORIZED' })
  }
}