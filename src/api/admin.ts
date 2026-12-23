import { request } from "./client";

export type MessageStatus = "NEW" | "READ" | "REPLIED" | "ARCHIVED";

export interface InboxMessage {
  id: string;
  name: string;
  email: string;
  company?: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
  readAt?: string;
}

export interface InboxPage {
  items: InboxMessage[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  unread: number;
}

export function createAdminClient(username: string, password: string) {
  // btoa only handles Latin-1; encode as UTF-8 first so non-ASCII passwords work.
  const token = btoa(String.fromCodePoint(...new TextEncoder().encode(`${username}:${password}`)));
  const auth = { Authorization: `Basic ${token}` };

  return {
    list(status: MessageStatus | null, page: number) {
      const q = new URLSearchParams({ page: String(page), size: "20" });
      if (status) q.set("status", status);
      return request<InboxPage>(`/api/v1/admin/messages?${q}`, { headers: auth });
    },
    setStatus(id: string, status: MessageStatus) {
      return request<InboxMessage>(`/api/v1/admin/messages/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: auth,
        body: JSON.stringify({ status }),
      });
    },
    remove(id: string) {
      return request<void>(`/api/v1/admin/messages/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: auth,
      });
    },
  };
}

export type AdminClient = ReturnType<typeof createAdminClient>;
