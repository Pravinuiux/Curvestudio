import crypto from 'node:crypto';
import { Resend } from 'resend';
import type { SavedEnquiry } from '../src/types/studio.ts';

const DEFAULT_ENQUIRY_EMAIL = 'curvestudiotech@gmail.com';
const SANDBOX_FROM_EMAIL = 'Curve Studio <onboarding@resend.dev>';
const SIMPLE_EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function sanitizeRecipientEmail(raw: string | undefined): string {
  const candidate = stripHeaderBreaks(raw || '');
  return SIMPLE_EMAIL_RE.test(candidate) ? candidate : DEFAULT_ENQUIRY_EMAIL;
}

function getMailerEnv() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const toEmail = sanitizeRecipientEmail(process.env.ENQUIRY_NOTIFICATION_EMAIL);
  const rawFrom = stripHeaderBreaks(process.env.RESEND_FROM_EMAIL || '');
  const fromEmail = rawFrom || SANDBOX_FROM_EMAIL;
  const usingSandboxSender = fromEmail.toLowerCase().includes('onboarding@resend.dev');
  return { apiKey, toEmail, fromEmail, usingSandboxSender };
}

function sanitizeResendErrorMessage(err: { name?: string; message?: string; statusCode?: number | null }): string {
  const msg = (err.message || '').trim();
  if (!msg) return 'Resend rejected the email request.';
  // Avoid reflecting any unexpected key-like tokens
  if (/re_[a-zA-Z0-9_]{8,}/.test(msg)) {
    return 'Resend rejected the email request. Please check your RESEND_API_KEY secret.';
  }
  return msg.slice(0, 220);
}

export interface ResendConfigStatus {
  configured: boolean;
  recipient: string;
  fromAddress: string;
  usingSandboxSender: boolean;
}

export function getResendConfigStatus(): ResendConfigStatus {
  const { apiKey, toEmail, fromEmail, usingSandboxSender } = getMailerEnv();
  return {
    configured: Boolean(apiKey),
    recipient: toEmail,
    fromAddress: fromEmail,
    usingSandboxSender,
  };
}

export interface EmailDeliveryResult {
  sent: boolean;
  recipient: string;
  messageId?: string;
  reason?: 'not_configured' | 'delivery_failed' | 'network_error';
  errorMessage?: string;
}

export async function sendEnquiryNotification(
  enquiry: SavedEnquiry,
): Promise<EmailDeliveryResult> {
  const { apiKey, toEmail, fromEmail } = getMailerEnv();

  if (!apiKey) {
    return {
      sent: false,
      recipient: toEmail,
      reason: 'not_configured',
      errorMessage: 'RESEND_API_KEY is not configured in server secrets.',
    };
  }

  const isWebsite = enquiry.enquiry_type === 'website_purchase';
  const subject = stripHeaderBreaks(
    isWebsite
      ? `Website Enquiry: ${enquiry.product_name_snapshot || 'Website Product'} — ${enquiry.name}`
      : `Project Enquiry: ${enquiry.service_type || 'General'} — ${enquiry.name}`,
  ).slice(0, 180);

  const rows: Array<[string, string]> = [
    ['Enquiry type', isWebsite ? 'Website Purchase Enquiry' : 'General Project Enquiry'],
    ['Name', enquiry.name],
    ['Email', enquiry.email],
    ['Phone / WhatsApp', enquiry.phone || 'Not provided'],
    ['Business name', enquiry.business_name || 'Not provided'],
  ];

  if (enquiry.product_name_snapshot) {
    rows.push(['Website product', enquiry.product_name_snapshot]);
  }
  if (enquiry.service_type) {
    rows.push(['Service required', enquiry.service_type]);
  }
  if (enquiry.budget) {
    rows.push(['Budget', enquiry.budget]);
  }

  const htmlRows = rows
    .map(
      ([label, val]) =>
        `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.12);color:rgba(255,255,255,0.68);font-size:13px;white-space:nowrap;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.12);color:#FFFFFF;font-size:14px;">${escapeHtml(val)}</td>
        </tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#000000;color:#FFFFFF;padding:24px;border-radius:16px;border:1px solid rgba(255,255,255,0.16);">
      <p style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#FF5500;margin:0 0 6px;">Curve Studio</p>
      <h2 style="font-size:20px;font-weight:600;margin:0 0 18px;color:#FFFFFF;">${isWebsite ? 'New Website Enquiry' : 'New Project Enquiry'}</h2>
      <table style="width:100%;border-collapse:collapse;background:#000000;border:1px solid rgba(255,255,255,0.16);border-radius:12px;overflow:hidden;">
        ${htmlRows}
      </table>
      <div style="margin-top:16px;padding:14px;background:#000000;border:1px solid rgba(255,255,255,0.16);border-radius:12px;">
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#FF5500;margin-bottom:6px;">Message / Requirements</div>
        <div style="font-size:14px;line-height:1.55;color:#FFFFFF;white-space:pre-wrap;">${escapeHtml(enquiry.message || 'Not provided')}</div>
      </div>
      <p style="font-size:12px;color:rgba(255,255,255,0.62);margin-top:16px;">Reference ID: ${escapeHtml(enquiry.id)} · Reply directly to this email to contact ${escapeHtml(enquiry.name)}.</p>
    </div>
  `;

  const textLines = [
    'New Curve Studio Enquiry',
    '------------------------',
    ...rows.map(([label, val]) => `${label}: ${val}`),
    '',
    'Message / Requirements:',
    enquiry.message || 'Not provided',
    '',
    `Reference ID: ${enquiry.id}`,
  ].join('\n');

  const replyToClean = stripHeaderBreaks(enquiry.email);
  const resend = new Resend(apiKey);

  try {
    const { data, error } = await resend.emails.send(
      {
        from: fromEmail,
        to: [toEmail],
        ...(SIMPLE_EMAIL_RE.test(replyToClean) ? { replyTo: replyToClean } : {}),
        subject,
        html,
        text: textLines,
      },
      {
        idempotencyKey: `enquiry-${enquiry.id}`,
      },
    );

    if (error) {
      const safeMsg = sanitizeResendErrorMessage(error);
      console.error('[mailer] Resend delivery failed:', error.name || 'unknown', error.statusCode ?? '');
      return {
        sent: false,
        recipient: toEmail,
        reason: 'delivery_failed',
        errorMessage: safeMsg,
      };
    }

    return {
      sent: true,
      recipient: toEmail,
      messageId: data?.id,
    };
  } catch (err) {
    console.error(
      '[mailer] Resend network error:',
      err instanceof Error ? err.message : 'unknown',
    );
    return {
      sent: false,
      recipient: toEmail,
      reason: 'network_error',
      errorMessage: 'Unable to reach the email delivery service right now.',
    };
  }
}

export async function sendTestEnquiryEmail(
  requestedByEmail: string,
): Promise<EmailDeliveryResult> {
  const { apiKey, toEmail, fromEmail } = getMailerEnv();

  if (!apiKey) {
    return {
      sent: false,
      recipient: toEmail,
      reason: 'not_configured',
      errorMessage: 'RESEND_API_KEY is not configured in Settings → Secrets yet.',
    };
  }

  const timestamp = new Date().toUTCString();
  const safeRequester = stripHeaderBreaks(requestedByEmail);
  const resend = new Resend(apiKey);

  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#000000;color:#FFFFFF;padding:24px;border-radius:16px;border:1px solid rgba(255,255,255,0.16);">
      <p style="font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#FF5500;margin:0 0 6px;">Curve Studio</p>
      <h2 style="font-size:20px;font-weight:600;margin:0 0 12px;color:#FFFFFF;">Resend Email Delivery Confirmed</h2>
      <p style="font-size:14px;line-height:1.6;color:rgba(255,255,255,0.82);margin:0 0 16px;">
        This test confirms that your Curve Studio website can send enquiry notifications directly to this inbox using Resend.
      </p>
      <div style="padding:14px;background:#000000;border:1px solid rgba(255,255,255,0.16);border-radius:12px;font-size:13px;color:rgba(255,255,255,0.78);">
        <div><strong style="color:#FFFFFF;">Triggered by:</strong> ${escapeHtml(safeRequester)}</div>
        <div style="margin-top:6px;"><strong style="color:#FFFFFF;">Timestamp:</strong> ${escapeHtml(timestamp)}</div>
      </div>
    </div>
  `;

  const text = [
    'Curve Studio — Resend Email Delivery Confirmed',
    '',
    'Your Curve Studio website can now send enquiry notifications directly to this inbox.',
    `Triggered by: ${safeRequester}`,
    `Timestamp: ${timestamp}`,
  ].join('\n');

  try {
    const { data, error } = await resend.emails.send(
      {
        from: fromEmail,
        to: [toEmail],
        subject: 'Curve Studio — Test Enquiry Email',
        html,
        text,
      },
      {
        idempotencyKey: `admin-test-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`,
      },
    );

    if (error) {
      const safeMsg = sanitizeResendErrorMessage(error);
      console.error('[mailer] Resend test email failed:', error.name || 'unknown', error.statusCode ?? '');
      return {
        sent: false,
        recipient: toEmail,
        reason: 'delivery_failed',
        errorMessage: safeMsg,
      };
    }

    return {
      sent: true,
      recipient: toEmail,
      messageId: data?.id,
    };
  } catch (err) {
    console.error(
      '[mailer] Resend test network error:',
      err instanceof Error ? err.message : 'unknown',
    );
    return {
      sent: false,
      recipient: toEmail,
      reason: 'network_error',
      errorMessage: 'Unable to reach Resend right now. Please try again.',
    };
  }
}
