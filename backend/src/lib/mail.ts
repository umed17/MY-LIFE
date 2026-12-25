import nodemailer from 'nodemailer'
import type Transporter from 'nodemailer/lib/mailer/index.js'

let transporter: Transporter | null = null

function getTransporter() {
  if (transporter) return transporter

  const host = process.env.SMTP_HOST
  const port = Number(process.env.SMTP_PORT ?? 587)
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  if (!host || !user || !pass) return null

  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  })
  return transporter
}

export async function sendPasswordResetCode(email: string, code: string) {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? 'noreply@mylife.local'
  const subject = 'MY LIFE — код барои пароли нав'
  const text = [
    'Салом!',
    '',
    `Коди шумо: ${code}`,
    'Ин код 15 дақиқа эътибор дорад.',
    '',
    'Агар шумо инро талаб накарда бошед, паёмро нодида гиред.',
  ].join('\n')
  const html = `
    <p>Салом!</p>
    <p>Коди барои гузоштани пароли нав:</p>
    <p style="font-size:24px;font-weight:bold;letter-spacing:4px">${code}</p>
    <p>Ин код <strong>15 дақиқа</strong> эътибор дорад.</p>
  `

  const transport = getTransporter()
  if (!transport) {
    console.log(`[MY LIFE] Password reset for ${email} — code: ${code} (SMTP not configured)`)
    return { delivered: false as const, devLogged: true as const }
  }

  await transport.sendMail({ from, to: email, subject, text, html })
  return { delivered: true as const, devLogged: false as const }
}