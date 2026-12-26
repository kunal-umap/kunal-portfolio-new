import { useId, useRef, useState } from "react";

/** How many projects a phone shows before "Show more". */
export const PHONE_PROJECT_LIMIT = 3;

/**
 * Phones only: show the first few items of a long list, the rest behind a "show more" button.
 *
 * Hiding is done with Tailwind's `max-md:hidden` (see `hideOnPhone`), and the button itself is `md:hidden`,
 * so tablets and desktops always see everything — no JS media queries, no layout flash on load.
 */
export function usePhoneLimit(total: number, limit = PHONE_PROJECT_LIMIT) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLUListElement & HTMLOListElement>(null);
  // Unique per list: Explore can show the same list twice (Workshop panel + list view).
  const listId = useId();
  const extra = Math.max(0, total - limit);

  return {
    listRef,
    listId,
    expanded,
    /** Whether there is anything to reveal at all. */
    enabled: extra > 0,
    /** True for items that are tucked away on phones right now. Pair with the `max-md:hidden` class. */
    hideOnPhone: (index: number) => !expanded && index >= limit,
    label: expanded ? "Show fewer projects" : `Show ${extra} more project${extra === 1 ? "" : "s"}`,
    toggle: () => {
      // Collapsing removes a lot of height; bring the list back into view so the visitor isn't left below it.
      if (expanded) listRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      setExpanded((e) => !e);
    },
  };
}
