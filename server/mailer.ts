import type { SavedEnquiry } from '../src/types/studio.ts';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export interface EmailDeliveryResult {
  sent: boolean;
  reason?: 'not_configured' | 'delivery_failed' | 'network_error';
}

export async function sendEnquiryNotification(
  enquiry: SavedEnquiry,
): Promise<EmailDeliveryResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.ENQUIRY_NOTIFICATION_EMAIL?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Curve Studio <noreply@curvestudio.in>';

  if (!apiKey || !toEmail) {
    return { sent: false, reason: 'not_configured' };
  }

  const isWebsite = enquiry.enquiry_type === 'website_purchase';
  const subject = isWebsite
    ? `Website Enquiry: ${enquiry.product_name_snapshot || 'Website Product'} — ${enquiry.name}`
    : `Project Enquiry: ${enquiry.service_type || 'General'} — ${enquiry.name}`;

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
          <td style="padding:10px 14px;border-bottom:1px solid #263B59;color:#94A3B8;font-size:13px;white-space:nowrap;">${escapeHtml(label)}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #263B59;color:#F8FAFC;font-size:14px;">${escapeHtml(val)}</td>
        </tr>`,
    )
    .join('');

  const html = `
    <div style="font-family:'Roboto',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#080F1D;color:#F8FAFC;padding:24px;border-radius:16px;">
      <h2 style="font-size:18px;font-weight:600;margin:0 0 16px;color:#F8FAFC;">New Curve Studio Enquiry</h2>
      <table style="width:100%;border-collapse:collapse;background:#111E33;border:1px solid #263B59;border-radius:12px;overflow:hidden;">
        ${htmlRows}
      </table>
      <div style="margin-top:16px;padding:14px;background:#111E33;border:1px solid #263B59;border-radius:12px;">
        <div style="font-size:12px;color:#94A3B8;margin-bottom:6px;">Message / Requirements</div>
        <div style="font-size:14px;line-height:1.55;color:#CBD5E1;white-space:pre-wrap;">${escapeHtml(enquiry.message || 'Not provided')}</div>
      </div>
      <p style="font-size:12px;color:#94A3B8;margin-top:16px;">Reference ID: ${escapeHtml(enquiry.id)}</p>
    </div>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: enquiry.email,
        subject,
        html,
      }),
    });
    if (!response.ok) {
      console.error('[mailer] Resend delivery failed with status:', response.status);
      return { sent: false, reason: 'delivery_failed' };
    }
    return { sent: true };
  } catch (err) {
    console.error(
      '[mailer] Resend network error:',
      err instanceof Error ? err.message : 'unknown',
    );
    return { sent: false, reason: 'network_error' };
  }
}
