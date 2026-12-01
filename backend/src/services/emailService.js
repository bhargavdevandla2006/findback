import nodemailer from 'nodemailer';
import env from '../config/env.js';

const isSmtpConfigured = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

let transporter = null;
if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

/**
 * Send a transactional notification email via Nodemailer (safely no-ops with log if SMTP is unconfigured).
 */
export async function sendNotificationEmail({ to, subject, text, html }) {
  if (!to) return;

  if (!transporter) {
    if (env.nodeEnv !== 'test') {
      console.log(`[Email Preview] To: ${to} | Subject: ${subject} | ${text}`);
    }
    return;
  }

  try {
    await transporter.sendMail({
      from: env.smtp.from,
      to,
      subject: `[FindBack] ${subject}`,
      text,
      html:
        html ||
        `<div style="font-family: Arial, sans-serif; color: #0f1d38;">
          <h2 style="color: #1d4ed8;">FindBack Notification</h2>
          <p>${text}</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0;" />
          <p style="font-size: 12px; color: #64748b;">FindBack Smart Lost &amp; Found Platform</p>
        </div>`,
    });
  } catch (error) {
    console.warn('[Email] Delivery failed:', error.message);
  }
}
