import { lazy, Suspense } from "react";
import { PageLoader } from "./components/PageLoader";
import HomePage from "./pages/HomePage";

// The private inbox is its own lazily loaded page, never linked from the public site.
const AdminPage = lazy(() => import("./pages/admin/AdminPage"));

/** Two routes only, so a router library would be overkill: "/" and "/admin". */
export default function App() {
  const isAdmin = window.location.pathname.replace(/\/+$/, "") === "/admin";

  if (!isAdmin) return <HomePage />;
  return (
    <Suspense fallback={<PageLoader />}>
      <AdminPage />
    </Suspense>
  );
}
