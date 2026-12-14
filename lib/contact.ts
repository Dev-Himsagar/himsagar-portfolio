/** Shared validation for the contact form (used on both client and server). */

export type ContactInput = { name: string; email: string; subject: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const LIMITS = { name: 100, email: 254, subject: 150, message: 5000, messageMin: 10 } as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalise(raw: Partial<Record<keyof ContactInput, unknown>>): ContactInput {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  return {
    name: str(raw.name).replace(/[\r\n]+/g, " "),
    email: str(raw.email).toLowerCase(),
    subject: str(raw.subject).replace(/[\r\n]+/g, " "),
    message: str(raw.message),
  };
}

export function validate(v: ContactInput): ContactErrors {
  const e: ContactErrors = {};
  if (!v.name) e.name = "Please add your name.";
  else if (v.name.length > LIMITS.name) e.name = `Keep it under ${LIMITS.name} characters.`;
  if (!v.email) e.email = "Please add your email so I can reply.";
  else if (v.email.length > LIMITS.email || !EMAIL_RE.test(v.email)) e.email = "That email address doesn't look right.";
  if (!v.subject) e.subject = "A short subject helps.";
  else if (v.subject.length > LIMITS.subject) e.subject = `Keep it under ${LIMITS.subject} characters.`;
  if (v.message.length < LIMITS.messageMin) e.message = "Tell me a little more (at least a sentence).";
  else if (v.message.length > LIMITS.message) e.message = `Keep it under ${LIMITS.message} characters.`;
  return e;
}
