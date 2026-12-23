import { request } from "./client";

export interface ContactPayload {
  name: string;
  email: string;
  company: string;
  message: string;
  /** Honeypot — always empty for humans. */
  website: string;
  elapsedMs: number;
}

export function sendContactMessage(payload: ContactPayload) {
  return request<{ status: string }>("/api/v1/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
