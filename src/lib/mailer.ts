import nodemailer, { type Transporter } from 'nodemailer';
import { SITE } from '@/data/site';
import type { InquiryRecord } from './inquiries-store';

function escHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isMailerConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim());
}

let cachedTransporter: Transporter | null = null;
let cachedKey = '';

function getTransporter(): Transporter {
  const user = process.env.GMAIL_USER?.trim() ?? '';
  const pass = (process.env.GMAIL_APP_PASSWORD ?? '').replace(/\s+/g, '');
  const key = `${user}:${pass.length}`;

  if (!cachedTransporter || cachedKey !== key) {
    cachedKey = key;
    cachedTransporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user, pass },
    });
  }
  return cachedTransporter;
}

export interface MailResult {
  sent: boolean;
  skipped?: boolean;
  reason?: string;
}

export async function sendInquiryEmail(inquiry: InquiryRecord): Promise<MailResult> {
  if (!isMailerConfigured()) {
    return { sent: false, skipped: true, reason: 'Gmail SMTP env vars not configured.' };
  }

  const fromUser = process.env.GMAIL_USER!.trim();
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || SITE.email;

  const textLines = [
    `New TESCA Tourism Inquiry`,
    `-------------------------`,
    `Ref ID: ${inquiry.id}`,
    `Name: ${inquiry.fullName}`,
    `Mobile: +91 ${inquiry.phone}`,
    inquiry.email ? `Email: ${inquiry.email}` : '',
    `Destination: ${inquiry.destination}`,
    `Travel Style: ${inquiry.travelType}`,
    `Preferred Month: ${inquiry.travelMonth}`,
    `Travelers: ${inquiry.travelers}`,
    `Budget: ${inquiry.budget}`,
    inquiry.notes ? `Notes: ${inquiry.notes}` : '',
    ``,
    `Quick WhatsApp: https://wa.me/91${inquiry.phone}`,
  ].filter(Boolean);

  const html = `
    <div style="font-family: Arial, sans-serif; color: #132022; max-width: 600px; margin: 0 auto; border: 1px solid #d6efef; border-radius: 14px; overflow: hidden;">
      <div style="background: #042022; color: #ffffff; padding: 20px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #f6a030; font-weight: bold;">New Trip Inquiry</p>
        <h2 style="margin: 6px 0 0; font-size: 22px;">${escHtml(inquiry.destination)}</h2>
      </div>
      <div style="padding: 24px; background: #faf9f6;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 8px 0; color: #5d6f73; width: 140px;"><strong>Name</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.fullName)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d6f73;"><strong>Mobile</strong></td><td style="padding: 8px 0;">+91 ${escHtml(inquiry.phone)}</td></tr>
          ${inquiry.email ? `<tr><td style="padding: 8px 0; color: #5d6f73;"><strong>Email</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.email)}</td></tr>` : ''}
          <tr><td style="padding: 8px 0; color: #5d6f73;"><strong>Travel Style</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.travelType)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d6f73;"><strong>Month</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.travelMonth)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d6f73;"><strong>Travelers</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.travelers)}</td></tr>
          <tr><td style="padding: 8px 0; color: #5d6f73;"><strong>Budget</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.budget)}</td></tr>
          ${inquiry.notes ? `<tr><td style="padding: 8px 0; color: #5d6f73; vertical-align: top;"><strong>Notes</strong></td><td style="padding: 8px 0;">${escHtml(inquiry.notes)}</td></tr>` : ''}
        </table>
        <div style="margin-top: 20px;">
          <a href="https://wa.me/91${escHtml(inquiry.phone)}" style="display: inline-block; background: #059669; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 999px; font-weight: bold; font-size: 13px;">
            Reply on WhatsApp
          </a>
        </div>
        <p style="margin-top: 18px; font-size: 12px; color: #5d6f73;">Reference ID: ${escHtml(inquiry.id)}</p>
      </div>
    </div>
  `.trim();

  try {
    const transporter = getTransporter();
    await transporter.sendMail({
      from: `"TESCA Tourism Desk" <${fromUser}>`,
      to: toEmail,
      replyTo: inquiry.email || undefined,
      subject: `New Trip Inquiry: ${inquiry.destination} — ${inquiry.fullName}`,
      text: textLines.join('\n'),
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error('[mailer] Failed to send inquiry notification:', err instanceof Error ? err.message : 'unknown error');
    return { sent: false, reason: 'SMTP delivery failed.' };
  }
}
