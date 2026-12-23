import { useState } from "react";
import { Archive, Mail, Trash2, Undo2 } from "lucide-react";
import type { InboxMessage, MessageStatus } from "../../../api";
import { cn } from "../../../utils/cn";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

const badge: Record<MessageStatus, string> = {
  NEW: "bg-accent text-on-accent",
  READ: "bg-fg/10 text-muted",
  REPLIED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  ARCHIVED: "bg-fg/5 text-muted",
};

interface Props {
  message: InboxMessage;
  onStatus: (id: string, status: MessageStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function MessageCard({ message: m, onStatus, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const toggle = () => {
    setOpen((o) => !o);
    if (!open && m.status === "NEW") run(() => onStatus(m.id, "READ"));
  };

  const replyHref = `mailto:${m.email}?subject=${encodeURIComponent(`Re: your message${m.company ? ` (${m.company})` : ""}`)}`;

  return (
    <article className={cn("rounded-2xl border bg-surface transition-colors", m.status === "NEW" ? "border-accent/40" : "border-line")}>
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-start gap-4 p-5 text-left">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("font-medium", m.status === "NEW" && "font-semibold")}>{m.name}</span>
            {m.company && <span className="text-sm text-muted">· {m.company}</span>}
            <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide", badge[m.status])}>{m.status}</span>
          </div>
          <p className="text-sm text-muted">{m.email}</p>
          {!open && <p className="mt-2 line-clamp-2 text-sm text-fg/80">{m.message}</p>}
        </div>
        <time dateTime={m.createdAt} className="shrink-0 text-xs text-muted">
          {dateFormat.format(new Date(m.createdAt))}
        </time>
      </button>

      {open && (
        <div className="border-t border-line px-5 pb-5 pt-4">
          {/* Rendered as text — React escapes it, so message content can never inject markup. */}
          <p className="whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <a
              href={replyHref}
              onClick={() => run(() => onStatus(m.id, "REPLIED"))}
              className="inline-flex items-center gap-2 rounded-lg bg-fg px-3 py-1.5 text-bg"
            >
              <Mail className="size-4" aria-hidden /> Reply
            </a>
            {m.status !== "NEW" && (
              <button type="button" disabled={busy} onClick={() => run(() => onStatus(m.id, "NEW"))} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 hover:bg-fg/5">
                <Undo2 className="size-4" aria-hidden /> Mark unread
              </button>
            )}
            {m.status !== "ARCHIVED" && (
              <button type="button" disabled={busy} onClick={() => run(() => onStatus(m.id, "ARCHIVED"))} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 hover:bg-fg/5">
                <Archive className="size-4" aria-hidden /> Archive
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => window.confirm(`Delete the message from ${m.name}? This can't be undone.`) && run(() => onDelete(m.id))}
              className="ml-auto inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-red-600 hover:bg-red-500/10 dark:text-red-400"
            >
              <Trash2 className="size-4" aria-hidden /> Delete
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
