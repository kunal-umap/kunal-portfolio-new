import { lazy, Suspense } from "react";
import { PageLoader } from "./components/PageLoader";
import HomePage from "./pages/HomePage";

// The private inbox is its own lazily loaded page, never linked from the public site.
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));

/** Two routes only, so a router library would be overkill: "/" and "/admin". */
export default function App() {
  const basePath = import.meta.env.BASE_URL;
  const pathname = window.location.pathname.startsWith(basePath)
    ? `/${window.location.pathname.slice(basePath.length)}`
    : window.location.pathname;
  const isAdmin = pathname.replace(/\/+$/, "") === "/admin";

  if (!isAdmin) return <HomePage />;
  return (
    <Suspense fallback={<PageLoader />}>
      <AdminPage />
    </Suspense>
  );
}
