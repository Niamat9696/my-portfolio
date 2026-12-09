"use client";

import { useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";
import { ArrowUpRight, CircleAlert, CircleCheck, Copy, LoaderCircle, Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Toast } from "@/components/ui/Toast";
import { GithubIcon, LinkedinIcon } from "@/components/ui/BrandIcons";
import { contactFormAccessKey, sendContactMessage, toGmailComposeUrl } from "@/lib/email";
import type { ContactContent, PersonalInfo, SocialLink } from "@/types";

interface ContactProps {
  contact: ContactContent;
  personal: PersonalInfo;
  socialLinks: SocialLink[];
}

const iconMap = { github: GithubIcon, linkedin: LinkedinIcon, mail: Mail } as const;

type SubmitStatus = "idle" | "sending" | "success" | "error";

type FieldName = "name" | "email" | "link" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

/** Order matters: the first invalid field in this order receives focus on submit. */
const FIELD_ORDER: FieldName[] = ["name", "email", "link", "message"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const canSendDirectly = contactFormAccessKey !== "";

export function Contact({ contact, personal, socialLinks }: ContactProps) {
  const [toastVisible, setToastVisible] = useState(false);
  const [topicId, setTopicId] = useState(contact.topics[0]?.id ?? "");
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const activeTopic = contact.topics.find((topic) => topic.id === topicId);
  const messages = contact.validation;

  function validateField(field: FieldName, rawValue: string): string | undefined {
    const value = rawValue.trim();
    switch (field) {
      case "name":
        return value ? undefined : messages.nameRequired;
      case "email":
        if (!value) return messages.emailRequired;
        return EMAIL_PATTERN.test(value) ? undefined : messages.emailInvalid;
      case "link":
        if (!activeTopic?.linkField) return undefined;
        if (!value) return messages.linkRequired;
        return isValidHttpUrl(value) ? undefined : messages.linkInvalid;
      case "message":
        return value ? undefined : messages.messageRequired;
    }
  }

  function updateFieldError(field: FieldName, value: string) {
    setErrors((current) => ({ ...current, [field]: validateField(field, value) }));
  }

  /** Re-check on blur once the visitor has typed something, so tabbing through doesn't flag fields. */
  function handleFieldBlur(event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.currentTarget.name as FieldName;
    if (event.currentTarget.value.trim() || errors[field]) updateFieldError(field, event.currentTarget.value);
  }

  /** Clear an error as soon as the visitor fixes it. */
  function handleFieldChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const field = event.currentTarget.name as FieldName;
    if (errors[field]) updateFieldError(field, event.currentTarget.value);
  }

  function errorProps(field: FieldName) {
    const error = errors[field];
    return {
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `contact-${field}-error` : undefined,
      onBlur: handleFieldBlur,
      onChange: handleFieldChange,
      className: `${fieldClasses} ${error ? "border-red-400/60 focus:border-red-400/70 focus:ring-red-400/25" : ""}`,
    };
  }

  function renderError(field: FieldName) {
    const error = errors[field];
    if (!error) return null;
    return (
      <p id={`contact-${field}-error`} className="mt-2 flex items-start gap-1.5 text-xs leading-5 text-red-300">
        <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {error}
      </p>
    );
  }

  async function handleCopyEmail() {
    if (!personal.email) return;
    await navigator.clipboard.writeText(personal.email);
    setToastVisible(true);
    setTimeout(() => setToastVisible(false), 2000);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    // Honeypot: real visitors never see or fill this field.
    if (String(data.get("website") ?? "") !== "") return;
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const topic = activeTopic?.label ?? "General";
    const linkUrl = String(data.get("link") ?? "").trim();
    const link = activeTopic?.linkField && linkUrl ? { label: activeTopic.linkField.label, url: linkUrl } : undefined;

    const values: Record<FieldName, string> = { name, email: from, link: linkUrl, message };
    const nextErrors: FieldErrors = {};
    for (const field of FIELD_ORDER) nextErrors[field] = validateField(field, values[field]);
    setErrors(nextErrors);
    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      const element = form.elements.namedItem(firstInvalid);
      if (element instanceof HTMLElement) element.focus();
      return;
    }

    if (!canSendDirectly) {
      if (!personal.email) return;
      const subject = `[${topic}] Portfolio inquiry from ${name}`;
      const linkLine = link ? `${link.label}: ${link.url}\n\n` : "";
      const body = `${linkLine}${message}\n\n— ${name} (${from})`;
      const url = `${toGmailComposeUrl(personal.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }

    setStatus("sending");
    try {
      const sent = await sendContactMessage({ name, email: from, topic, message, link });
      if (sent) {
        // Clear only the text fields; the topic radios are controlled by state.
        for (const field of ["name", "email", "message", "link"]) {
          const element = form.elements.namedItem(field);
          if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) element.value = "";
        }
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const fieldClasses =
    "mt-2 w-full rounded-xl border border-white/10 bg-background/60 px-3.5 py-3 text-base text-foreground sm:px-4 sm:text-sm placeholder:text-foreground-secondary/50 transition-colors duration-200 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/25";
  const labelClasses = "font-mono text-[11px] uppercase tracking-[0.14em] text-foreground-secondary";
  const requiredMark = (
    <span className="ml-0.5 text-red-300" aria-hidden="true">*</span>
  );

  interface InfoItem {
    key: string;
    icon: LucideIcon;
    label: string;
    value: string;
    href: string | null;
  }
  const infoItems: InfoItem[] = [];
  if (personal.email) {
    infoItems.push({ key: "email", icon: Mail, label: "Email", value: personal.email, href: toGmailComposeUrl(personal.email) });
  }
  if (personal.phone) {
    infoItems.push({ key: "phone", icon: Phone, label: "Phone", value: personal.phone, href: `tel:${personal.phone}` });
  }
  if (personal.location) {
    infoItems.push({ key: "location", icon: MapPin, label: "Location", value: personal.location, href: null });
  }

  return (
    <section id="contact" className="scroll-mt-24 py-14 sm:px-4 sm:py-24 lg:py-32">
      <Container>
        <div className="surface-grid relative mx-auto overflow-hidden rounded-3xl border border-white/10 bg-card/65 px-4 py-7 shadow-[0_40px_100px_-55px_rgba(59,130,246,0.6)] sm:rounded-[2rem] sm:p-10 lg:p-14">
          <div className="absolute left-1/2 top-0 h-56 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-[90px]" aria-hidden="true" />

          <div className="relative grid gap-8 sm:gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-gradient-logo">
                {contact.sectionLabel}
              </p>
              <h2 className="mt-4 whitespace-pre-line text-[clamp(2rem,1.3rem+2.6vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.04em] text-foreground text-balance">
                {contact.heading}
              </h2>
              <p className="mt-5 max-w-md text-base leading-7 text-foreground-secondary">
                {contact.description}
              </p>

              <ul className="mt-8 space-y-3">
                {infoItems.map(({ key, icon: Icon, label, value, href }) => {
                  const inner = (
                    <>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/8 bg-white/[0.03]">
                        <Icon className="icon-gradient h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-foreground-secondary/70">
                          {label}
                        </span>
                        <span className="block truncate text-sm text-foreground">{value}</span>
                      </span>
                    </>
                  );
                  return (
                    <li key={key}>
                      {href ? (
                        <a
                          href={href}
                          target={href.startsWith("http") ? "_blank" : undefined}
                          rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="flex items-center gap-3 rounded-xl border border-white/8 bg-background/40 p-3 transition-colors duration-200 hover:border-accent/45"
                        >
                          {inner}
                        </a>
                      ) : (
                        <div className="flex items-center gap-3 rounded-xl border border-white/8 bg-background/40 p-3">
                          {inner}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {personal.email && (
                  <Button variant="secondary" onClick={handleCopyEmail}>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    {contact.copyEmailLabel}
                  </Button>
                )}
                {socialLinks.map((link) => {
                  if (!link.url) return null;
                  const Icon = iconMap[link.icon as keyof typeof iconMap];
                  if (!Icon || link.url.startsWith("mailto:")) return null;
                  return (
                    <a
                      key={link.platform}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={link.ariaLabel}
                      className="grid h-11 w-11 place-items-center rounded-xl border border-white/10 text-foreground-secondary transition-all duration-200 hover:-translate-y-px hover:border-accent/45 hover:text-accent"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="gradient-border rounded-2xl bg-background/50 p-4 backdrop-blur-sm sm:p-7"
            >
              {contact.topics.length > 0 && (
                <fieldset className="mb-6">
                  <legend className={labelClasses}>{contact.topicsLabel}</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {contact.topics.map((topic) => (
                      <label key={topic.id} className="cursor-pointer">
                        <input
                          type="radio"
                          name="topic"
                          value={topic.id}
                          checked={topicId === topic.id}
                          onChange={() => {
                            setTopicId(topic.id);
                            setErrors((current) => ({ ...current, link: undefined }));
                          }}
                          className="peer sr-only"
                        />
                        <span
                          className={`inline-flex min-h-9 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background ${
                            topicId === topic.id
                              ? "bg-gradient-logo border-white/10 text-white"
                              : "border-white/10 bg-white/[0.025] text-foreground-secondary hover:border-accent/45 hover:text-foreground"
                          }`}
                        >
                          {topic.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className={labelClasses}>Name{requiredMark}</label>
                  <input id="contact-name" name="name" type="text" required autoComplete="name" placeholder="Your name" {...errorProps("name")} />
                  {renderError("name")}
                </div>
                <div>
                  <label htmlFor="contact-email" className={labelClasses}>Email{requiredMark}</label>
                  <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" {...errorProps("email")} />
                  {renderError("email")}
                </div>
              </div>
              {activeTopic?.linkField && (
                <div className="mt-5">
                  <label htmlFor="contact-link" className={labelClasses}>{activeTopic.linkField.label}{requiredMark}</label>
                  <input
                    id="contact-link"
                    name="link"
                    type="url"
                    required
                    inputMode="url"
                    autoComplete="url"
                    placeholder={activeTopic.linkField.placeholder}
                    {...errorProps("link")}
                  />
                  {renderError("link")}
                </div>
              )}
              <div className="mt-5">
                <label htmlFor="contact-message" className={labelClasses}>Message{requiredMark}</label>
                <textarea id="contact-message" name="message" required rows={6} placeholder={activeTopic?.placeholder ?? "Tell me about your project or opportunity…"} {...errorProps("message")} className={`${errorProps("message").className} resize-y`} />
                {renderError("message")}
              </div>
              {/* Honeypot field, hidden from people and assistive tech. */}
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="contact-website">Leave this empty</label>
                <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                <p className="text-center text-xs leading-5 text-foreground-secondary/70 sm:max-w-[28ch] sm:text-left">
                  {canSendDirectly ? contact.formNote : contact.fallbackFormNote}
                </p>
                <Button type="submit" variant="primary" disabled={status === "sending"} aria-busy={status === "sending"} className="w-full sm:w-auto">
                  {status === "sending" ? (
                    <>
                      {contact.sendingLabel}
                      <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      {contact.ctaLabel}
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </div>
              <div role="status" aria-live="polite">
                {status === "success" && (
                  <p className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] px-4 py-3 text-sm text-emerald-200">
                    <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {contact.successMessage}
                  </p>
                )}
                {status === "error" && (
                  <p className="mt-5 flex items-start gap-2 rounded-xl border border-red-400/25 bg-red-400/[0.06] px-4 py-3 text-sm text-red-200">
                    <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {contact.errorMessage}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </Container>

      <Toast message={contact.copiedLabel} visible={toastVisible} />
    </section>
  );
}
