import type { EnquiryPayload, EnquiryType } from '../src/types/studio.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d()\s-]{6,24}$/;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  sanitized?: {
    enquiry_type: EnquiryType;
    name: string;
    email: string;
    phone: string | null;
    business_name: string | null;
    product_id: string | null;
    service_type: string | null;
    budget: string | null;
    message: string;
  };
  isSpam?: boolean;
}

function cleanString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

export function isValidSlug(slug: string): boolean {
  return SLUG_RE.test(slug);
}

export function isSafeHttpsUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateEnquiryPayload(body: unknown): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { valid: false, errors: { form: 'Invalid request payload.' } };
  }

  const input = body as Partial<EnquiryPayload>;

  // Honeypot check — silently flag automated spam submissions
  const honeypot = cleanString(input.website_url, 200);
  if (honeypot.length > 0) {
    return { valid: false, errors: {}, isSpam: true };
  }

  const enquiryTypeRaw = cleanString(input.enquiry_type, 40);
  const enquiry_type: EnquiryType | null =
    enquiryTypeRaw === 'website_purchase' || enquiryTypeRaw === 'project_enquiry'
      ? enquiryTypeRaw
      : null;

  const name = cleanString(input.name, 120);
  const email = cleanString(input.email, 160).toLowerCase();
  const phone = cleanString(input.phone, 40);
  const business_name = cleanString(input.business_name, 140);
  const product_id = cleanString(input.product_id, 100);
  // Matches public.enquiries.service_type check constraint (<= 120 chars)
  const service_type = cleanString(input.service_type, 120);
  const budget = cleanString(input.budget, 80);
  const message = cleanString(input.message, 3000);

  const errors: Record<string, string> = {};

  if (!enquiry_type) {
    errors.enquiry_type = 'Please select a valid enquiry type.';
  }
  if (name.length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (enquiry_type === 'website_purchase') {
    if (!phone || !PHONE_RE.test(phone)) {
      errors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
    if (!product_id) {
      errors.product_id = 'This enquiry must be linked to a website product.';
    }
    if (message.length < 5) {
      errors.message = 'Please share any requirements or questions about this website.';
    }
  } else {
    if (phone && !PHONE_RE.test(phone)) {
      errors.phone = 'Please enter a valid phone number.';
    }
    if (!service_type) {
      errors.service_type = 'Please choose the service you are looking for.';
    }
    if (message.length < 10) {
      errors.message = 'Please tell us a little about your project (at least 10 characters).';
    }
  }

  if (Object.keys(errors).length > 0 || !enquiry_type) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    sanitized: {
      enquiry_type,
      name,
      email,
      phone: phone || null,
      business_name: business_name || null,
      product_id: product_id || null,
      service_type: service_type || null,
      budget: budget || null,
      message,
    },
  };
}
