import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter: nodemailer.Transporter | null = null;

// Initialize Nodemailer transporter if valid SMTP configuration is available
const isSmtpConfigured =
  env.SMTP_HOST &&
  env.SMTP_HOST !== 'mock' &&
  env.SMTP_USER &&
  env.SMTP_USER !== 'mock';

if (isSmtpConfigured) {
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465, // true for 465, false for other ports
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<void> {
  if (transporter) {
    await transporter.sendMail({
      from: env.EMAIL_FROM || 'noreply@invoizory.com',
      to,
      subject,
      text,
      html,
    });
    console.log(`✉️ Email sent to ${to}: ${subject}`);
  } else {
    console.log('\n=================== MOCK EMAIL SENT ===================');
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Text:    ${text}`);
    console.log('=======================================================\n');
  }
}

export async function sendVerificationEmail(
  to: string,
  token: string
): Promise<void> {
  const url = `${env.CLIENT_URL}/verify-email?token=${token}`;
  const text = `Welcome to Invoizory! Please verify your email by clicking the link: ${url}`;
  const html = `
    <h1>Welcome to Invoizory!</h1>
    <p>Please verify your email by clicking the link below:</p>
    <a href="${url}" target="_blank">Verify Email</a>
    <p>This link is valid for 24 hours.</p>
  `;
  await sendEmail({ to, subject: 'Verify your email address - Invoizory', text, html });
}

export async function sendPasswordResetEmail(
  to: string,
  token: string
): Promise<void> {
  const url = `${env.CLIENT_URL}/reset-password?token=${token}`;
  const text = `You requested a password reset. Please use this link to reset your password: ${url}`;
  const html = `
    <h1>Reset Your Password</h1>
    <p>You requested a password reset. Please click the link below to reset your password:</p>
    <a href="${url}" target="_blank">Reset Password</a>
    <p>This link is valid for 1 hour. If you did not make this request, you can safely ignore this email.</p>
  `;
  await sendEmail({ to, subject: 'Reset your password - Invoizory', text, html });
}

export async function sendContactNotification(
  fromName: string,
  fromEmail: string,
  subject: string,
  message: string
): Promise<void> {
  const text = `Support Inquiry Received:\nName: ${fromName}\nEmail: ${fromEmail}\nSubject: ${subject}\n\nMessage:\n${message}`;
  const html = `
    <h2>Support Inquiry Received</h2>
    <p><strong>Name:</strong> ${fromName}</p>
    <p><strong>Email:</strong> ${fromEmail}</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <p><strong>Message:</strong></p>
    <p>${message.replace(/\n/g, '<br>')}</p>
  `;
  // Send email to admin
  await sendEmail({
    to: env.EMAIL_FROM || 'admin@invoizory.com',
    subject: `Support: ${subject}`,
    text,
    html,
  });
}
