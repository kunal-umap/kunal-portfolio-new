import { useCallback, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ApiRequestError, sendContactMessage } from "../api";
import { profile } from "../data/profile";

export type ContactField = "name" | "email" | "company" | "message";
type Values = Record<ContactField, string> & { website: string };
type Errors = Partial<Record<ContactField, string>>;
export type FormStatus = "idle" | "submitting" | "success" | "error";

const EMPTY: Values = { name: "", email: "", company: "", message: "", website: "" };
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;
export const MESSAGE_MAX = 5000;

/** Mirrors the backend rules so most mistakes are caught before a round trip. */
function validate(v: Values): Errors {
  const e: Errors = {};
  const name = v.name.trim();
  const email = v.email.trim();
  const message = v.message.trim();

  if (!name) e.name = "Please tell me your name.";
  else if (name.length < 2 || name.length > 100) e.name = "Name should be 2-100 characters.";

  if (!email) e.email = "An email is needed so I can reply.";
  else if (email.length > 254 || !EMAIL_RE.test(email)) e.email = "That doesn't look like a valid email.";

  if (v.company.trim().length > 120) e.company = "Company should be at most 120 characters.";

  if (!message) e.message = "Message can't be empty.";
  else if (message.length < 20) e.message = `A little more detail, please (${20 - message.length} more characters).`;
  else if (message.length > MESSAGE_MAX) e.message = `Please keep it under ${MESSAGE_MAX} characters.`;

  return e;
}

/**
 * All contact-form behaviour, independent of how a design chooses to render it.
 * Each theme builds its own markup around {@link field} and {@link honeypot}.
 */
export function useContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [notice, setNotice] = useState("");
  // Time trap: measured from first interaction, on the client's own monotonic clock.
  const startedAt = useRef<number | null>(null);

  const onChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    startedAt.current ??= performance.now();
    const name = e.target.name as keyof Values;
    const next = { ...values, [name]: e.target.value };
    setValues(next);
    // Re-validate live only after the user has left the field once — no shouting mid-typing.
    if (name !== "website" && touched[name]) {
      setErrors((prev) => ({ ...prev, [name]: validate(next)[name] }));
    }
  }, [values, touched]);

  const onBlur = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const name = e.target.name as ContactField;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validate(values)[name] }));
  }, [values]);

  const onSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return;

    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, company: true, message: true });
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      document.querySelector<HTMLElement>(`[data-contact-field="${first}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    setNotice("");
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        company: values.company.trim(),
        message: values.message.trim(),
        website: values.website,
        elapsedMs: Math.round(performance.now() - (startedAt.current ?? performance.now())),
      });
      setStatus("success");
      setValues(EMPTY);
      setTouched({});
      startedAt.current = null;
    } catch (err) {
      setStatus("error");
      const apiError = err instanceof ApiRequestError ? err.error : ({ kind: "network" } as const);
      switch (apiError.kind) {
        case "validation":
          setErrors(apiError.fields as Errors);
          setNotice("Some fields need another look.");
          break;
        case "rate-limited":
          setNotice(
            `You've sent a few messages already. Please try again ${
              apiError.retryAfterSeconds ? `in about ${Math.ceil(apiError.retryAfterSeconds / 60)} min` : "later"
            }, or email me at ${profile.email}.`,
          );
          break;
        case "unavailable":
          setNotice(apiError.detail);
          break;
        default:
          setNotice(`Couldn't reach the server. You can email me directly at ${profile.email}.`);
      }
    }
  }, [status, values]);

  const reset = useCallback(() => {
    setStatus("idle");
    setNotice("");
  }, []);

  /** Spread onto an input/textarea: wires value, handlers and a11y attributes. */
  const field = (name: ContactField) => ({
    id: `contact-${name}`,
    name,
    value: values[name],
    onChange,
    onBlur,
    "data-contact-field": name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  /** Off-screen field bots fill in. Hidden from sighted users, screen readers and tab order. */
  const honeypot = {
    name: "website",
    value: values.website,
    onChange,
    tabIndex: -1,
    autoComplete: "off",
    "aria-hidden": true,
    style: { position: "absolute", left: "-10000px", width: 1, height: 1, opacity: 0 } as const,
  };

  return {
    values,
    errors,
    status,
    notice,
    submitting: status === "submitting",
    messageLength: values.message.length,
    field,
    honeypot,
    onSubmit,
    reset,
  };
}
