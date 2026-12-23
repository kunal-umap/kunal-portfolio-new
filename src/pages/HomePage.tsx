import { lazy, Suspense, type ComponentType } from "react";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import type { DesignId } from "../config/designs";
import { StyleDock } from "../components/StyleDock";
import { PageLoader } from "../components/PageLoader";

// Each design is its own chunk: visitors only download the one they're viewing
// (the Three.js bundle is only pulled in by the immersive design).
const designComponents: Record<DesignId, ComponentType> = {
  minimal: lazy(() => import("../designs/minimal/MinimalDesign")),
  futuristic: lazy(() => import("../designs/futuristic/FuturisticDesign")),
  immersive: lazy(() => import("../designs/immersive/ImmersiveDesign")),
  explore: lazy(() => import("../designs/explore/ExploreDesign")),
};

function ActiveDesign() {
  const { design } = useTheme();
  const Design = designComponents[design];
  return (
    <Suspense fallback={<PageLoader />}>
      <Design key={design} />
    </Suspense>
  );
}

/** Explore puts the switcher in its game HUD instead — the bottom of the screen belongs to the joystick. */
function GlobalStyleDock() {
  const { design } = useTheme();
  return design === "explore" ? null : <StyleDock />;
}

/** The public portfolio: whichever design the visitor picked, plus the style switcher. */
export default function HomePage() {
  return (
    <ThemeProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent"
      >
        Skip to content
      </a>
      <ActiveDesign />
      <GlobalStyleDock />
    </ThemeProvider>
  );
}
