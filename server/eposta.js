import nodemailer from 'nodemailer'

const port = Number(process.env.SMTP_PORT || 465)
const smtp = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null

// SMTP ayarlı değilken (yerel geliştirme) e-posta gönderilmez: konsola yazılır, testler buradan okur
export const gidenler = []

export async function epostaGonder(to, subject, text) {
  if (!smtp) {
    console.log(`[mail] ${to} | ${subject} | ${text.replace(/\s+/g, ' ')}`)
    gidenler.push({ to, subject, text })
    return
  }
  await smtp.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, text })
}
