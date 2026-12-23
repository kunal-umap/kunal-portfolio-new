import { useEffect, useState } from "react";
import type { AdminClient } from "../../api";
import { Inbox } from "./components/Inbox";
import { LoginForm } from "./components/LoginForm";

/**
 * Private inbox at /admin. Credentials live only in memory for this tab —
 * nothing is written to localStorage or cookies, so closing the tab logs you out.
 */
export default function AdminPage() {
  const [client, setClient] = useState<AdminClient | null>(null);

  useEffect(() => {
    document.title = "Inbox · Portfolio";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    document.documentElement.classList.toggle("dark", window.matchMedia("(prefers-color-scheme: dark)").matches);
    return () => robots.remove();
  }, []);

  return (
    <div className="min-h-dvh bg-bg font-sans text-fg">
      {client ? <Inbox client={client} onLogout={() => setClient(null)} /> : <LoginForm onSuccess={setClient} />}
    </div>
  );
}
