export function assertProductionEnv() {
  const production =
    process.env.NODE_ENV === 'production' || process.env.SERVE_STATIC === '1'

  if (!production) return

  const secret = process.env.JWT_SECRET?.trim()
  if (!secret || secret.length < 16) {
    console.error(
      '[MY LIFE] JWT_SECRET дар .env зарур аст (ҳадди аққал 16 аломат).',
    )
    process.exit(1)
  }

  const origin = process.env.CLIENT_ORIGIN?.trim()
  if (!origin) {
    console.warn(
      '[MY LIFE] CLIENT_ORIGIN холӣ аст — CORS барои localhost танзим шудааст. Дар production URL-и сайтро нависед.',
    )
  }
}