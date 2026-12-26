import { motion } from "motion/react";
import { profile } from "../../../data/profile";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Square bottom: the bust ends in a clean horizontal line. Only the far left/right edges soften, so the
 * shoulders don't stop at the photo's hard vertical edges (the head sits well inside the fade).
 */
const fadeOut = "linear-gradient(to right, transparent 0%, black 16%, black 84%, transparent 100%)";

/** Neutral grounding shadow (no coloured glow — that made the orb read as a halo). */
const grounding = "drop-shadow(0 28px 36px rgb(0 0 0 / 0.28))";

/**
 * Wide screens (`orb-wide`, defined in index.css to match Scene.tsx): the borderless cut-out stands to the
 * lower-left of the 3D orb (orb centre ≈ 73% across, mid-height; your head ≈ 68% across, a little higher),
 * so the orb sits behind your shoulder as scenery instead of framing your head like a halo.
 * It ignores the pointer, so clicks still reach the orb.
 */
export function HeroPortraitOverlay() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-dvh orb-wide:block" aria-hidden>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 1, ease }}
        className="absolute left-[68%] top-[22dvh] w-[52dvh] -translate-x-1/2"
      >
        {/* Shadow goes on the wrapper: a mask clips everything outside the element, including its own shadow. */}
        <div style={{ filter: grounding }}>
          <img
            src={profile.photoCutout}
            alt=""
            width={1200}
            height={1200}
            style={{ maskImage: fadeOut, WebkitMaskImage: fadeOut }}
            className="w-full select-none"
          />
        </div>
        <span className="glass absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1.5 font-display text-sm font-medium">
          {profile.role} · {profile.location.split(",")[0]}
        </span>
      </motion.div>
    </div>
  );
}

/**
 * Narrow screens (the orb moves to the corner there): a round avatar in the hero's flow —
 * the cut-out on a violet→pink disc, with the head rising slightly above the rim.
 */
export function HeroPortraitInline() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.15, duration: 0.8, ease }}
      className="relative mb-6 size-32 orb-wide:hidden"
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent to-accent-2 shadow-[0_16px_40px_-12px_var(--accent)]" />
      {/* Clip to the circle, except let the top of the head rise above it. */}
      <div className="absolute inset-x-0 -top-4 bottom-0 overflow-hidden rounded-b-full">
        <img src={profile.photoCutout} alt={`Portrait of ${profile.name}`} width={1200} height={1200} className="absolute bottom-0 w-full" />
      </div>
    </motion.div>
  );
}
