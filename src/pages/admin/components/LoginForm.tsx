import { useState, type FormEvent } from "react";
import { Loader2, Lock } from "lucide-react";
import { ApiRequestError, createAdminClient, type AdminClient } from "../../../api";

export function LoginForm({ onSuccess }: { onSuccess: (client: AdminClient) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const client = createAdminClient(username.trim(), password);
    try {
      await client.list(null, 0); // cheap credential check
      onSuccess(client);
    } catch (err) {
      const kind = err instanceof ApiRequestError ? err.error.kind : "network";
      setError(
        kind === "unauthorized"
          ? "Wrong username or password."
          : kind === "rate-limited"
            ? "Too many attempts. Wait a minute and try again."
            : "Can't reach the API. Is the backend running and VITE_API_URL correct?",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-2xl border border-line bg-surface p-8">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
            <Lock className="size-5" aria-hidden />
          </span>
          <div>
            <h1 className="font-serif text-xl">Inbox</h1>
            <p className="text-sm text-muted">Sign in to read messages</p>
          </div>
        </div>
        <label className="block text-sm">
          <span className="text-muted">Username</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
            className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="mt-1 w-full rounded-lg border border-line bg-bg px-3 py-2 focus:border-accent focus:outline-none"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-fg px-4 py-2.5 text-bg disabled:opacity-60"
        >
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Sign in
        </button>
      </form>
    </main>
  );
}
