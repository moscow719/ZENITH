const nodemailer = require('nodemailer');

let transporter;

const getMailerSettings = () => {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM?.trim();
  const port = Number(process.env.SMTP_PORT || 587);

  if (!host || !user || !password || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    const error = new Error('Checkout email verification is not configured');
    error.statusCode = 503;
    throw error;
  }

  return { host, user, password, from, port };
};

const getTransporter = () => {
  const { host, user, password, from, port } = getMailerSettings();

  if (!transporter) {
    const secure = process.env.SMTP_SECURE === undefined
      ? port === 465
      : process.env.SMTP_SECURE === 'true';
    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass: password },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
    });
  }

  return { transporter, from };
};

const assertCheckoutVerificationMailerConfigured = () => {
  getMailerSettings();
};

const sendCheckoutVerificationCode = async (email, code) => {
  const mailer = getTransporter();
  await mailer.transporter.sendMail({
    from: mailer.from,
    to: email,
    subject: 'Atelier Wardrobe checkout verification',
    text: `Your checkout verification code is ${code}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
    html: `<p>Your checkout verification code is <strong>${code}</strong>.</p><p>It expires in 10 minutes. If you did not request this code, you can ignore this email.</p>`,
  });
};

module.exports = {
  assertCheckoutVerificationMailerConfigured,
  sendCheckoutVerificationCode,
};
