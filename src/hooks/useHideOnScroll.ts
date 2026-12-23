import { useEffect, useState } from "react";

/**
 * True while the user is scrolling down through content, false when they scroll up,
 * stop for a moment, or reach the top/bottom. Used to get floating UI out of the way
 * of text on small screens.
 */
export function useHideOnScroll({ threshold = 12, idleMs = 1200 } = {}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    let idle: number | undefined;

    const onScroll = () => {
      const y = window.scrollY;
      const atEdge = y < 80 || window.innerHeight + y >= document.documentElement.scrollHeight - 80;
      if (atEdge) setHidden(false);
      else if (y - lastY > threshold) setHidden(true);
      else if (lastY - y > threshold) setHidden(false);
      if (Math.abs(y - lastY) > threshold) lastY = y;

      window.clearTimeout(idle);
      idle = window.setTimeout(() => setHidden(false), idleMs);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
    };
  }, [threshold, idleMs]);

  return hidden;
}
