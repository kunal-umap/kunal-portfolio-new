import { useCallback, useEffect, useState } from "react";
import { LogOut, RefreshCw } from "lucide-react";
import { ApiRequestError, type AdminClient, type InboxPage, type MessageStatus } from "../../../api";
import { cn } from "../../../utils/cn";
import { MessageCard } from "./MessageCard";

const filters: { label: string; value: MessageStatus | null }[] = [
  { label: "All", value: null },
  { label: "New", value: "NEW" },
  { label: "Read", value: "READ" },
  { label: "Replied", value: "REPLIED" },
  { label: "Archived", value: "ARCHIVED" },
];

export function Inbox({ client, onLogout }: { client: AdminClient; onLogout: () => void }) {
  const [filter, setFilter] = useState<MessageStatus | null>(null);
  const [page, setPage] = useState(0);
  const [data, setData] = useState<InboxPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await client.list(filter, page));
    } catch (err) {
      if (err instanceof ApiRequestError && err.error.kind === "unauthorized") onLogout();
      else setError("Couldn't load messages. Try refreshing.");
    } finally {
      setLoading(false);
    }
  }, [client, filter, page, onLogout]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id: string, status: MessageStatus) => {
    const updated = await client.setStatus(id, status);
    setData((d) => d && {
      ...d,
      items: d.items.map((m) => (m.id === id ? updated : m)),
      unread: d.unread + (updated.status === "NEW" ? 1 : 0) - (d.items.find((m) => m.id === id)?.status === "NEW" ? 1 : 0),
    });
  };

  const remove = async (id: string) => {
    await client.remove(id);
    load();
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <header className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Inbox</h1>
          <p className="text-sm text-muted">{data ? `${data.unread} unread · ${data.totalItems} in view` : " "}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} aria-label="Refresh" className="grid size-10 place-items-center rounded-lg border border-line hover:bg-fg/5">
            <RefreshCw className={cn("size-4", loading && "animate-spin")} aria-hidden />
          </button>
          <button type="button" onClick={onLogout} className="flex items-center gap-2 rounded-lg border border-line px-3 text-sm hover:bg-fg/5">
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      </header>

      <nav aria-label="Filter" className="mt-8 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.label}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => {
              setFilter(f.value);
              setPage(0);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-sm transition-colors",
              filter === f.value ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg",
            )}
          >
            {f.label}
          </button>
        ))}
      </nav>

      {error && <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>}

      <ul className="mt-6 space-y-3">
        {data?.items.map((m) => (
          <li key={m.id}>
            <MessageCard message={m} onStatus={updateStatus} onDelete={remove} />
          </li>
        ))}
      </ul>

      {data && data.items.length === 0 && !loading && (
        <p className="mt-16 text-center text-muted">Nothing here yet.</p>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between text-sm">
          <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-40">
            ← Newer
          </button>
          <span className="text-muted">
            Page {page + 1} of {data.totalPages}
          </span>
          <button type="button" disabled={page + 1 >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-line px-3 py-1.5 disabled:opacity-40">
            Older →
          </button>
        </div>
      )}
    </div>
  );
}
