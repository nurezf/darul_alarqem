import nodemailer from "nodemailer";

let transporter = null;

function createTransporterFromEnv() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } =
    process.env;
  if (!SMTP_HOST || !SMTP_PORT) return null;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: SMTP_SECURE === "true" || Number(SMTP_PORT) === 465,
    auth:
      SMTP_USER && SMTP_PASS ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });
}

export function getTransporter() {
  if (transporter) return transporter;
  transporter = createTransporterFromEnv();
  return transporter;
}

export async function sendMail({ to, subject, html, text, from }) {
  const t = getTransporter();
  if (!t) {
    console.warn("No SMTP configured. sendMail will log the message instead.");
    console.log({ to, subject, text, html, from });
    return { accepted: [to], message: "logged-only" };
  }

  const info = await t.sendMail({
    from: from || process.env.SMTP_FROM || `no-reply@localhost`,
    to,
    subject,
    text,
    html,
  });
  return info;
}
