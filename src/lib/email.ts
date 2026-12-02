/**
 * A plain `mailto:` link silently no-ops when the browser has no desktop mail
 * client configured. Route email links through Gmail's web compose window
 * instead, which always opens in the browser.
 */
export function toGmailComposeUrl(mailtoOrEmail: string): string {
  const email = mailtoOrEmail.replace(/^mailto:/, "");
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
}

const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

/**
 * Web3Forms access keys are designed to be public (they only allow sending to
 * the inbox the key was created for), so it is safe to inline at build time.
 */
export const contactFormAccessKey = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "";

export interface ContactSubmission {
  name: string;
  email: string;
  topic: string;
  message: string;
  /** Extra link the topic asks for, such as a meeting link. */
  link?: { label: string; url: string };
}

interface Web3FormsResponse {
  success: boolean;
  message?: string;
}

/** Sends the contact form to the site owner's inbox. Resolves `true` on success. */
export async function sendContactMessage(submission: ContactSubmission): Promise<boolean> {
  const response = await fetch(WEB3FORMS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: contactFormAccessKey,
      subject: `[${submission.topic}] Portfolio inquiry from ${submission.name}`,
      from_name: "Portfolio Contact Form",
      name: submission.name,
      email: submission.email,
      replyto: submission.email,
      topic: submission.topic,
      ...(submission.link ? { [submission.link.label]: submission.link.url } : {}),
      message: submission.message,
    }),
  });
  const result = (await response.json()) as Web3FormsResponse;
  return response.ok && result.success;
}
