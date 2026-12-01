import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BlueprintFrame } from '../common/BlueprintFrame';
import { AnnouncementTicker } from '../hero/AnnouncementTicker';
import {
  CONTACT_EMAIL,
  isEmailJSConfigured,
  sendContactInquiry,
  type EmailSendResult,
} from '../../services/emailjs';

interface ContactPageProps {
  onNavigateToHome?: () => void;
  onNavigateToProjects?: () => void;
}

interface FormState {
  name: string;
  email: string;
  company: string;
  services: string[];
  timeline: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const SERVICE_OPTIONS = [
  'Website Development',
  'Website Design',
  'Mobile Development',
  'App Design',
  'Website Management',
  'Full Product Build',
] as const;

const TIMELINE_OPTIONS = [
  'ASAP',
  '1–2 months',
  '3+ months',
  'Flexible',
] as const;

const NEXT_STEPS = [
  {
    number: '01',
    title: 'Brief review',
    description: 'We review your goals, scope, and technical needs carefully.',
  },
  {
    number: '02',
    title: 'Discovery call',
    description: 'A focused 25-minute chat to align on product direction and priorities.',
  },
  {
    number: '03',
    title: 'Roadmap & kickoff',
    description: 'Clear milestones, transparent scope, and fast execution.',
  },
] as const;

const INITIAL_FORM_STATE: FormState = {
  name: '',
  email: '',
  company: '',
  services: [],
  timeline: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactPage({
  onNavigateToHome,
  onNavigateToProjects,
}: ContactPageProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sendResult, setSendResult] = useState<EmailSendResult | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const emailJSConfigured = isEmailJSConfigured();

  const validate = (state: FormState): FormErrors => {
    const nextErrors: FormErrors = {};
    if (state.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!EMAIL_PATTERN.test(state.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (state.message.trim().length < 3) {
      nextErrors.message = 'Please enter a brief message about your project.';
    }
    return nextErrors;
  };

  const focusFirstErrorField = (validationErrors: FormErrors) => {
    const firstFieldId = validationErrors.name
      ? 'contact-name'
      : validationErrors.email
        ? 'contact-email'
        : validationErrors.message
          ? 'contact-message'
          : null;

    if (!firstFieldId) return;
    const element = document.getElementById(firstFieldId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus({ preventScroll: true });
    }
  };

  const toggleService = (service: string) => {
    setForm((prev) => {
      const exists = prev.services.includes(service);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((item) => item !== service)
          : [...prev.services, service],
      };
    });
  };

  const toggleTimeline = (value: string) => {
    setForm((prev) => ({
      ...prev,
      timeline: prev.timeline === value ? '' : value,
    }));
  };

  const handleFieldChange = (
    field: 'name' | 'email' | 'company' | 'message',
    value: string,
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'name' || field === 'email' || field === 'message') {
      setErrors((prev) => {
        if (!prev[field]) return prev;
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts; mailto link remains accessible.
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM_STATE);
    setErrors({});
    setSubmitError(null);
    setSendResult(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);

    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      focusFirstErrorField(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await sendContactInquiry({
        name: form.name,
        email: form.email,
        company: form.company,
        services: form.services,
        timeline: form.timeline,
        message: form.message,
      });
      setSendResult(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Something went wrong while sending your inquiry.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-300 px-6 lg:px-12 pt-2 sm:pt-4 pb-24"
    >
      {/* Top Blueprint Breadcrumb & Availability Bar */}
      <BlueprintFrame
        showNodes={false}
        showHorizontalGuides={true}
        borderStyle="y"
        className="w-full py-3 sm:py-3.5 mb-8 sm:mb-10 bg-transparent"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 font-sans text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateToHome}
              className="font-semibold text-primary-400 hover:text-primary-300 transition-colors cursor-pointer bg-transparent border-0 p-0"
            >
              Home
            </button>
            <span className="text-text-muted select-none">&gt;</span>
            <span className="font-medium text-text-secondary">Get in touch</span>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-bg-subtle px-3 py-1 text-xs font-medium text-text-secondary">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary-300 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary-300" />
            </span>
            Accepting new projects
          </span>
        </div>
      </BlueprintFrame>

      {/* Page Heading */}
      <div className="max-w-205 pb-8 sm:pb-10">
        <span className="inline-block font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary-400 dark:text-primary-300">
          Start a conversation
        </span>
        <h1 className="mt-3 font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] tracking-tight text-text-primary">
          Let’s build something worth shipping.
        </h1>
        <p className="mt-4 sm:mt-5 max-w-170 font-sans text-base sm:text-lg text-text-secondary leading-relaxed">
          Share your idea, product goals, or timeline. Whether you’re launching from scratch or levelling up an existing platform, we’ll reply within one business day.
        </p>
      </div>

      {/* Main Split Blueprint Contact Card */}
      <BlueprintFrame
        showNodes={true}
        showHorizontalGuides={true}
        borderStyle="all"
        className="w-full bg-bg-surface/90 dark:bg-primary-950/85 backdrop-blur-sm shadow-2xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-dashed divide-border-dashed">
          {/* Left Column: Direct Studio Info & Process */}
          <aside className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8 bg-bg-subtle/50 dark:bg-primary-800/20">
            <div className="space-y-8">
              {/* Direct Email Card */}
              <div className="space-y-3">
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Direct Channel
                </div>
                <div className="rounded-lg border border-dashed border-border-dashed bg-bg/80 dark:bg-primary-950/70 p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="font-display text-base sm:text-lg font-bold text-text-primary hover:text-primary-400 dark:hover:text-primary-300 transition-colors break-all"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-md border border-border-subtle bg-bg-subtle px-2.5 py-1 text-xs font-semibold text-text-secondary hover:text-text-primary hover:border-primary-300 transition-colors cursor-pointer"
                      aria-label="Copy contact email address"
                    >
                      {copiedEmail ? (
                        <>
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-emerald-600 dark:text-secondary-300"
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <svg
                            width="13"
                            height="13"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                          </svg>
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="font-sans text-xs sm:text-sm text-text-muted">
                    Typical response time: under 24 hours, Monday–Friday.
                  </p>
                </div>
              </div>

              {/* What Happens Next Timeline */}
              <div className="pt-6 border-t border-dashed border-border-dashed space-y-5">
                <div className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                  What happens next
                </div>

                <ol className="space-y-4">
                  {NEXT_STEPS.map((step) => (
                    <li key={step.number} className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border border-dashed border-primary-300/60 bg-primary-300/10 font-mono text-[11px] font-bold text-primary-400 dark:text-primary-200">
                        {step.number}
                      </span>
                      <div>
                        <h2 className="font-display text-sm sm:text-base font-bold text-text-primary">
                          {step.title}
                        </h2>
                        <p className="mt-0.5 font-sans text-xs sm:text-sm text-text-secondary leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Bottom Studio Metadata & Projects Link */}
            <div className="pt-6 border-t border-dashed border-border-dashed space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                    Focus
                  </div>
                  <div className="mt-1 font-sans text-xs sm:text-sm font-semibold text-text-primary">
                    Web, Mobile & UI/UX
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                    Collaboration
                  </div>
                  <div className="mt-1 font-sans text-xs sm:text-sm font-semibold text-text-primary">
                    Remote · Worldwide
                  </div>
                </div>
              </div>

              {onNavigateToProjects && (
                <button
                  type="button"
                  onClick={onNavigateToProjects}
                  className="group inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-primary-400 dark:text-primary-300 hover:underline underline-offset-4 cursor-pointer bg-transparent border-0 p-0"
                >
                  <span>Explore our past projects</span>
                  <svg
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </button>
              )}
            </div>
          </aside>

          {/* Right Column: Interactive EmailJS Form / Confirmation Receipt */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10">
            <AnimatePresence mode="wait">
              {sendResult ? (
                <motion.div
                  key="contact-success"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-full flex-col justify-center py-4 sm:py-8 space-y-6"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-300 text-gray-900 shadow-sm">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M8 0C8 4.418 11.582 8 16 8C11.582 8 8 11.582 8 16C8 11.582 4.418 8 0 8C4.418 8 8 4.418 8 0Z" />
                    </svg>
                  </div>

                  <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-400 dark:text-primary-300">
                      Inquiry Received · EmailJS {sendResult.status} {sendResult.responseText}
                    </span>
                    <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
                      Thanks, {form.name.trim()}. We’ve got your brief.
                    </h2>
                    <p className="mt-3 font-sans text-sm sm:text-base text-text-secondary leading-relaxed">
                      We’ve sent your project details to our team and will follow up at{' '}
                      <span className="font-semibold text-text-primary">{form.email.trim()}</span>{' '}
                      within one business day.
                    </p>
                  </div>

                  {/* Receipt Summary Card */}
                  <div className="rounded-lg border border-dashed border-border-dashed bg-bg-subtle/60 dark:bg-primary-800/30 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        Reference ID
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold text-text-primary">
                        {sendResult.referenceId}
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        Submitted
                      </div>
                      <div className="mt-1 font-sans text-sm font-medium text-text-primary">
                        {sendResult.submittedAt}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <div className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        Selected Scope
                      </div>
                      <div className="mt-1 font-sans text-sm font-medium text-text-primary">
                        {sendResult.servicesLabel}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center justify-center rounded-lg bg-secondary-300 px-6 py-3 font-sans text-sm font-semibold text-gray-800 shadow-sm transition-all hover:brightness-105 active:scale-[0.98] cursor-pointer"
                    >
                      Send another inquiry
                    </button>
                    {onNavigateToProjects && (
                      <button
                        type="button"
                        onClick={onNavigateToProjects}
                        className="inline-flex items-center justify-center rounded-lg bg-gray-100 dark:bg-white px-6 py-3 font-sans text-sm font-semibold text-gray-900 border border-border-subtle shadow-sm transition-all hover:bg-gray-200 active:scale-[0.98] cursor-pointer"
                      >
                        View our projects
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  {/* Configuration notice when EmailJS env variables aren't set yet */}
                  {!emailJSConfigured && (
                    <div className="rounded-lg border border-dashed border-primary-300/60 bg-primary-300/10 px-4 py-3 text-xs sm:text-sm text-text-secondary">
                      <span className="font-mono font-semibold text-primary-400 dark:text-primary-200">
                        Setup note:
                      </span>{' '}
                      Add <code className="font-mono text-xs">VITE_EMAILJS_SERVICE_ID</code>,{' '}
                      <code className="font-mono text-xs">VITE_EMAILJS_TEMPLATE_ID</code>, and{' '}
                      <code className="font-mono text-xs">VITE_EMAILJS_PUBLIC_KEY</code> in{' '}
                      <code className="font-mono text-xs">.env.local</code> and restart the dev server to enable live EmailJS delivery.
                    </div>
                  )}

                  {/* Capability / Service Multi-Select */}
                  <div className="space-y-2.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                        What can we help you build?
                      </span>
                      <span className="font-sans text-xs text-text-muted">
                        Select any
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {SERVICE_OPTIONS.map((service) => {
                        const isSelected = form.services.includes(service);
                        return (
                          <button
                            key={service}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleService(service)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 font-sans text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                              isSelected
                                ? 'border-primary-400 bg-primary-400 text-white shadow-xs'
                                : 'border-dashed border-border-dashed bg-bg/70 dark:bg-primary-950/50 text-text-secondary hover:border-primary-300 hover:text-text-primary'
                            }`}
                          >
                            {isSelected && (
                              <svg
                                width="13"
                                height="13"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                              >
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                            <span>{service}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Email Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-2"
                      >
                        Full name <span className="text-primary-400 dark:text-primary-300">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="from_name"
                        type="text"
                        autoComplete="name"
                        required
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        value={form.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        placeholder="Ada Lovelace"
                        className={`w-full rounded-lg border bg-bg/90 dark:bg-primary-950/75 px-4 py-3 font-sans text-base text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:ring-2 transition-colors ${
                          errors.name
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25'
                            : 'border-border-subtle focus:border-primary-300 focus:ring-primary-300/30'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          className="mt-1.5 font-sans text-xs text-rose-500 dark:text-rose-400"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-2"
                      >
                        Email address <span className="text-primary-400 dark:text-primary-300">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="from_email"
                        type="email"
                        autoComplete="email"
                        required
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        value={form.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        placeholder="ada@company.com"
                        className={`w-full rounded-lg border bg-bg/90 dark:bg-primary-950/75 px-4 py-3 font-sans text-base text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:ring-2 transition-colors ${
                          errors.email
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25'
                            : 'border-border-subtle focus:border-primary-300 focus:ring-primary-300/30'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          className="mt-1.5 font-sans text-xs text-rose-500 dark:text-rose-400"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Company & Timeline Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted mb-2"
                      >
                        Company or organization{' '}
                        <span className="normal-case tracking-normal font-sans font-normal opacity-75">
                          (optional)
                        </span>
                      </label>
                      <input
                        id="contact-company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        value={form.company}
                        onChange={(e) => handleFieldChange('company', e.target.value)}
                        placeholder="Acme Studio or Independent"
                        className="w-full rounded-lg border border-border-subtle bg-bg/90 dark:bg-primary-950/75 px-4 py-3 font-sans text-base text-text-primary placeholder:text-text-muted/60 focus:border-primary-300 focus:outline-none focus:ring-2 focus:ring-primary-300/30 transition-colors"
                      />
                    </div>

                    <div className="space-y-2">
                      <span className="block font-mono text-xs font-semibold uppercase tracking-wider text-text-muted">
                        Target timeline{' '}
                        <span className="normal-case tracking-normal font-sans font-normal opacity-75">
                          (optional)
                        </span>
                      </span>
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {TIMELINE_OPTIONS.map((option) => {
                          const isSelected = form.timeline === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => toggleTimeline(option)}
                              className={`rounded-lg border px-3.5 py-2.5 font-sans text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                isSelected
                                  ? 'border-primary-300 bg-primary-300/20 text-primary-400 dark:text-primary-200 font-semibold'
                                  : 'border-border-subtle bg-bg/60 dark:bg-primary-950/40 text-text-secondary hover:border-primary-300/60 hover:text-text-primary'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Project Brief / Message */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <label
                        htmlFor="contact-message"
                        className="font-mono text-xs font-semibold uppercase tracking-wider text-text-muted"
                      >
                        Project brief <span className="text-primary-400 dark:text-primary-300">*</span>
                      </label>
                      <span className="font-mono text-[11px] text-text-muted">
                        {form.message.length} chars
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      value={form.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      placeholder="Tell us about what you're building, core goals, or any links we should check out..."
                      className={`w-full resize-y rounded-lg border bg-bg/90 dark:bg-primary-950/75 px-4 py-3 font-sans text-base text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:ring-2 transition-colors ${
                        errors.message
                          ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/25'
                          : 'border-border-subtle focus:border-primary-300 focus:ring-primary-300/30'
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 font-sans text-xs text-rose-500 dark:text-rose-400"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {/* Submission Error Banner */}
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-xs sm:text-sm text-rose-600 dark:text-rose-300 space-y-2"
                    >
                      <p className="font-medium">{submitError}</p>
                      <p className="text-xs opacity-90">
                        You can also write to us directly at{' '}
                        <a
                          href={`mailto:${CONTACT_EMAIL}`}
                          className="underline font-semibold"
                        >
                          {CONTACT_EMAIL}
                        </a>
                        .
                      </p>
                    </div>
                  )}

                  {/* Submit Row */}
                  <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4 border-t border-dashed border-border-dashed">
                    <p className="font-sans text-xs text-text-muted">
                      Direct delivery via EmailJS. No mailing lists or spam.
                    </p>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-secondary-300 px-7 py-3.5 font-sans text-sm sm:text-base font-semibold text-gray-800 shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer w-full sm:w-auto shrink-0"
                    >
                      {isSubmitting ? (
                        <>
                          <svg
                            className="h-4 w-4 animate-spin"
                            viewBox="0 0 24 24"
                            fill="none"
                            aria-hidden="true"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="3"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                            />
                          </svg>
                          <span>Sending inquiry...</span>
                        </>
                      ) : (
                        <>
                          <span>Send message</span>
                          <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                          </svg>
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </BlueprintFrame>

      {/* Signature Marquee Ticker below Contact Card */}
      <div className="mt-14 sm:mt-16">
        <AnnouncementTicker showGuides={true} />
      </div>
    </motion.section>
  );
}
