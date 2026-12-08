import emailjs from '@emailjs/browser';

export interface ContactInquiryPayload {
  name: string;
  email: string;
  company: string;
  services: string[];
  timeline: string;
  message: string;
}

export interface EmailSendResult {
  referenceId: string;
  submittedAt: string;
  servicesLabel: string;
  status: number;
  responseText: string;
}

export const CONTACT_EMAIL =
  (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim() || 'sailoriolimited@gmail.com';

interface EmailJSConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

function getEmailJSConfig(): EmailJSConfig {
  return {
    serviceId: (import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined)?.trim() ?? '',
    templateId: (import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined)?.trim() ?? '',
    publicKey: (import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined)?.trim() ?? '',
  };
}

export function isEmailJSConfigured(): boolean {
  const { serviceId, templateId, publicKey } = getEmailJSConfig();
  return Boolean(serviceId && templateId && publicKey);
}

function generateReferenceId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SLY-${year}-${suffix}`;
}

function formatSubmittedTimestamp(): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date());
}

function extractEmailJSErrorMessage(error: unknown): string {
  if (typeof error === 'string' && error.trim()) {
    return error;
  }
  if (typeof error === 'object' && error !== null) {
    const maybeResponse = error as { text?: unknown; message?: unknown; status?: unknown };
    if (maybeResponse.status === 429) {
      return 'Please wait a few seconds before sending another inquiry.';
    }
    const statusPrefix =
      typeof maybeResponse.status === 'number' && maybeResponse.status > 0
        ? `EmailJS error (${maybeResponse.status}): `
        : '';
    if (typeof maybeResponse.text === 'string' && maybeResponse.text.trim()) {
      return `${statusPrefix}${maybeResponse.text}`;
    }
    if (typeof maybeResponse.message === 'string' && maybeResponse.message.trim()) {
      return `${statusPrefix}${maybeResponse.message}`;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Unable to send your message right now. Please try again or email us directly.';
}

/**
 * Sends a project inquiry using @emailjs/browser with template parameters
 * aligned to public/email-template.html and standard EmailJS defaults.
 */
export async function sendContactInquiry(
  payload: ContactInquiryPayload,
): Promise<EmailSendResult> {
  const { serviceId, templateId, publicKey } = getEmailJSConfig();

  if (!serviceId || !templateId || !publicKey) {
    throw new Error(
      'EmailJS is not configured yet. Add VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY to your .env.local file and restart the dev server.',
    );
  }

  const referenceId = generateReferenceId();
  const submittedAt = formatSubmittedTimestamp();
  const servicesLabel =
    payload.services.length > 0 ? payload.services.join(', ') : 'General Inquiry';
  const companyLabel = payload.company.trim() || 'Not specified';
  const timelineLabel = payload.timeline.trim() || 'Flexible';
  const title = `${servicesLabel} inquiry from ${payload.name.trim()}`;

  const templateParams: Record<string, string> = {
    // Standard EmailJS template aliases
    from_name: payload.name.trim(),
    from_email: payload.email.trim(),
    reply_to: payload.email.trim(),
    name: payload.name.trim(),
    email: payload.email.trim(),
    title,
    to_name: 'Sally Team',

    // Structured fields for public/email-template.html
    company: companyLabel,
    services: servicesLabel,
    timeline: timelineLabel,
    message: payload.message.trim(),
    reference_id: referenceId,
    submitted_at: submittedAt,
    year: String(new Date().getFullYear()),
  };

  try {
    const response = await emailjs.send(serviceId, templateId, templateParams, {
      publicKey,
      limitRate: {
        id: 'sally-contact-form',
        throttle: 5000,
      },
    });

    if (response.status < 200 || response.status >= 300) {
      throw new Error(`Unexpected response from EmailJS (${response.status}): ${response.text}`);
    }

    return {
      referenceId,
      submittedAt,
      servicesLabel,
      status: response.status,
      responseText: response.text,
    };
  } catch (error) {
    console.error('[EmailJS] Failed to send contact inquiry:', error);
    throw new Error(extractEmailJSErrorMessage(error), { cause: error });
  }
}
