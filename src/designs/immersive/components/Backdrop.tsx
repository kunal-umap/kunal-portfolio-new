import { lazy, Suspense } from "react";
import { useTheme } from "../../../context/ThemeContext";
import { useReducedMotion } from "../../../hooks/useReducedMotion";

const Scene = lazy(() => import("../scene/Scene"));

/** Fixed layer behind the page: soft CSS gradient (always) + WebGL scene on top of it. */
export function Backdrop() {
  const { mode } = useTheme();
  const reduced = useReducedMotion();

  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_75%_30%,color-mix(in_srgb,var(--accent)_22%,transparent),transparent_70%),radial-gradient(50%_40%_at_10%_90%,color-mix(in_srgb,var(--accent-2)_16%,transparent),transparent_70%)]" />
      <Suspense fallback={null}>
        <Scene mode={mode} reducedMotion={reduced} />
      </Suspense>
      {/* Readability veil: keeps text contrast high as content scrolls over the scene. */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bg/40 to-bg/80" />
    </div>
  );
}
