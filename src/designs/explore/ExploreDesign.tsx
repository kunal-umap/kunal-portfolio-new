import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PartyPopper } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import type { SectionId } from "../../types/profile";
import { sectionLandmarks, type ZoneId } from "./game/config";
import { createControls, useKeyboardControls } from "./game/controls";

// Layout pieces specific to this design
import { FastTravel } from "./components/FastTravel";
import { Hud } from "./components/Hud";
import { InfoPanel } from "./components/InfoPanel";
import { ListView } from "./components/ListView";
import { StartScreen } from "./components/StartScreen";
import { TouchJoystick } from "./components/TouchJoystick";

// The 3D world is its own chunk. It starts downloading as soon as this design opens,
// behind the start screen, so it's usually ready before the visitor presses Start.
const World = lazy(() => import("./world/World"));

type Modal = "travel" | "list" | null;

export default function ExploreDesign() {
  const { mode, setDesign } = useTheme();
  const controls = useMemo(createControls, []);
  useKeyboardControls(controls);
  // Dev-only handle for automated tests (e.g. teleporting to the secret). Stripped from production builds.
  if (import.meta.env.DEV) (window as unknown as { __exploreControls: typeof controls }).__exploreControls = controls;

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const [modal, setModal] = useState<Modal>(null);
  const [zone, setZone] = useState<ZoneId | null>(null);
  const [dismissed, setDismissed] = useState<ZoneId | null>(null);
  const [visited, setVisited] = useState<Set<SectionId>>(() => new Set());
  const [celebrate, setCelebrate] = useState(false);
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const celebrated = useRef(false);

  // Only drive while actually playing — never while a menu or the start screen is up.
  useEffect(() => {
    controls.enabled = started && modal === null;
  }, [controls, started, modal]);

  const onZoneChange = useCallback((z: ZoneId | null) => {
    setZone(z);
    setDismissed(null);
    if (z && z !== "secret") setVisited((v) => (v.has(z) ? v : new Set(v).add(z)));
  }, []);

  useEffect(() => {
    if (visited.size === sectionLandmarks.length && !celebrated.current) {
      celebrated.current = true;
      setCelebrate(true);
      const t = window.setTimeout(() => setCelebrate(false), 7000);
      return () => window.clearTimeout(t);
    }
  }, [visited]);

  const travel = useCallback(
    (to: ZoneId) => {
      controls.teleportTo = to;
      setModal(null);
      setStarted(true);
    },
    [controls],
  );

  const closePanel = useCallback(() => setDismissed(zone), [zone]);
  const panelZone = started && zone && zone !== dismissed ? zone : null;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[linear-gradient(to_bottom,var(--sky-top),var(--sky-bottom))] font-sans text-fg">
      <main id="main" className="absolute inset-0">
        <Suspense fallback={null}>
          {!failed && (
            <World
              controls={controls}
              mode={mode}
              activeZone={zone}
              onZoneChange={onZoneChange}
              onReady={() => setReady(true)}
              onError={() => setFailed(true)}
            />
          )}
        </Suspense>
      </main>

      <Hud
        controls={controls}
        visited={visited}
        onFastTravel={() => setModal("travel")}
        onListView={() => setModal("list")}
        showDriveHint={visited.size === 0}
        playing={started}
        touch={touch}
      />

      <AnimatePresence>{panelZone && <InfoPanel zone={panelZone} onClose={closePanel} />}</AnimatePresence>

      {started && touch && !modal && !panelZone && <TouchJoystick controls={controls} />}

      <AnimatePresence>
        {celebrate && (
          <motion.div
            role="status"
            initial={{ y: -30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -30, opacity: 0 }}
            className="fixed left-1/2 top-24 z-30 flex w-[min(26rem,calc(100vw-1.5rem))] -translate-x-1/2 items-center gap-3 rounded-2xl border-2 border-accent bg-surface p-3 shadow-2xl backdrop-blur-md"
          >
            <PartyPopper className="size-6 shrink-0 text-accent" aria-hidden />
            <p className="flex-1 text-sm">
              <b>You've explored everything!</b> Fancy saying hi?
            </p>
            <button type="button" onClick={() => travel("contact")} className="rounded-xl bg-accent px-3 py-2 text-sm font-bold text-on-accent">
              Lighthouse
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!started && (
          <StartScreen
            ready={ready}
            failed={failed}
            touch={touch}
            onStart={() => setStarted(true)}
            onListView={() => setModal("list")}
            onClassic={() => setDesign("minimal")}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modal === "travel" && <FastTravel visited={visited} onTravel={travel} onClose={() => setModal(null)} />}
        {modal === "list" && <ListView onClose={() => setModal(null)} />}
      </AnimatePresence>
    </div>
  );
}
