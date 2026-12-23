import { useCallback, useEffect, useRef, useState } from "react";

/** Copy text to the clipboard and expose a short-lived "copied" flag for UI feedback. */
export function useCopy(resetAfterMs = 1800) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), resetAfterMs);
    } catch {
      // Clipboard blocked (insecure context / permissions) — fall back to mailto behaviour.
      window.location.href = `mailto:${text}`;
    }
  }, [resetAfterMs]);

  return { copied, copy };
}
