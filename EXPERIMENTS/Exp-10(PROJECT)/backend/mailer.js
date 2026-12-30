import 'dotenv/config';
import nodemailer from 'nodemailer';

// Keep SMTP configuration separate from the Express routes,
// just like the mailer.js in UniTrade. Never commit real credentials.
export function emailConfigured(env = process.env) {
  return Boolean(env.SMTP_HOST && (env.EMAIL_USER || env.SMTP_USER) &&
    (env.EMAIL_PASS || env.SMTP_PASS) && env.REPORT_TO);
}

export async function sendEmail(subject, text, env = process.env, createTransport = nodemailer.createTransport) {
  if (!emailConfigured(env)) {
    throw new Error('Email is not configured in backend/.env.');
  }
  const user = env.EMAIL_USER || env.SMTP_USER;
  const transport = createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT || 465),
    secure: env.SMTP_SECURE !== 'false',
    auth: { user, pass: env.EMAIL_PASS || env.SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  try {
    const info = await transport.sendMail({
      from: user,
      to: env.REPORT_TO,
      subject,
      text,
    });
    if (!info.accepted?.length) throw new Error('Mail provider did not accept the report.');
    return info;
  } finally {
    transport.close?.();
  }
}
