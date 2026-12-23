import { motion } from "motion/react";
import { ArrowRight, List, Loader2, MonitorSmartphone } from "lucide-react";
import { profile } from "../../../data/profile";
import { ResumeLink } from "../../../components/ResumeLink";

interface Props {
  ready: boolean;
  failed: boolean;
  touch: boolean;
  onStart: () => void;
  onListView: () => void;
  onClassic: () => void;
}

function Key({ children }: { children: string }) {
  return (
    <kbd className="inline-grid min-w-8 place-items-center rounded-lg border-2 border-b-4 border-line bg-bg px-2 py-1 font-display text-xs font-bold">
      {children}
    </kbd>
  );
}

/**
 * Shown instantly while the 3D world loads in the background — it's the real loading
 * state, not a fake delay. "Start" only waits if the world genuinely isn't ready yet.
 */
export function StartScreen({ ready, failed, touch, onStart, onListView, onClassic }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-40 overflow-y-auto bg-bg/55 backdrop-blur-md"
    >
      <div className="flex min-h-full items-center justify-center px-4 pb-6 pt-20 min-[360px]:pt-24 short:pt-[4.5rem]">
        <motion.div
          initial={{ y: 24, scale: 0.96 }}
          animate={{ y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="w-full max-w-md rounded-[2rem] border-2 border-line bg-surface p-5 text-center shadow-2xl min-[360px]:p-6 sm:p-8 short:max-w-xl short:p-5"
        >
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent">Interactive portfolio</p>
          <h1 className="mt-2 font-display text-[1.7rem] min-[360px]:text-3xl font-bold leading-tight sm:text-4xl short:text-2xl">
            {profile.shortName}'s tiny planet
          </h1>
          <p className="mt-3 text-sm text-muted min-[360px]:text-base short:hidden">Drive around and pull up to each building to discover my work. Five landmarks — and one secret.</p>

          <div className="mt-6 flex items-center justify-center gap-4 rounded-2xl bg-fg/5 p-4 text-sm short:mt-4 short:p-2.5">
            {touch ? (
              <p className="text-muted">Use the joystick in the bottom-left corner to drive.</p>
            ) : (
              <>
                <div className="grid grid-cols-3 gap-1">
                  <span />
                  <Key>W</Key>
                  <span />
                  <Key>A</Key>
                  <Key>S</Key>
                  <Key>D</Key>
                </div>
                <div className="space-y-1.5 text-left text-muted">
                  <p>or arrow keys to drive</p>
                  <p>
                    <Key>Shift</Key> boost · <Key>Space</Key> brake
                  </p>
                </div>
              </>
            )}
          </div>

          {/* One row on short (landscape) screens so everything fits without scrolling. */}
          <div className="mt-6 grid grid-cols-2 gap-2 text-sm font-semibold short:mt-4 short:grid-cols-[1.4fr_1fr_1fr]">
            {failed ? (
              <p className="col-span-2 rounded-2xl bg-red-500/10 p-3 text-red-600 short:col-span-3 dark:text-red-300">
                Your browser couldn't start the 3D world. No problem — everything is in the list view.
              </p>
            ) : (
              <button
                type="button"
                onClick={onStart}
                disabled={!ready}
                autoFocus
                className="col-span-2 flex items-center justify-center gap-2 rounded-2xl bg-accent px-6 py-4 font-display text-lg font-bold text-on-accent shadow-[0_5px_0_0_rgb(0_0_0/0.25)] transition-transform active:translate-y-1 active:shadow-none disabled:opacity-70 short:col-span-1 short:px-3 short:py-3 short:text-base"
              >
                {ready ? (
                  <>
                    Start driving <ArrowRight className="size-5" aria-hidden />
                  </>
                ) : (
                  <>
                    <Loader2 className="size-5 animate-spin" aria-hidden /> Building the world…
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onListView}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-line px-3 py-3 hover:bg-fg/5"
            >
              <List className="size-4 shrink-0" aria-hidden />
              <span className="min-[360px]:hidden">Read instead</span>
              <span className="hidden min-[360px]:inline">Just show me everything</span>
            </button>
            <button
              type="button"
              onClick={onClassic}
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-line px-3 py-3 hover:bg-fg/5"
            >
              <MonitorSmartphone className="size-4 shrink-0" aria-hidden /> Classic site
            </button>
          </div>
          <ResumeLink className="mt-4 inline-block text-sm text-muted underline underline-offset-4 hover:text-accent short:mt-3">
            In a hurry? Download my résumé (PDF)
          </ResumeLink>
        </motion.div>
      </div>
    </motion.div>
  );
}
