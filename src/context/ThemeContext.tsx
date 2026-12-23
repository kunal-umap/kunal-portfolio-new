import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { storage } from "../utils/storage";
import { DEFAULT_DESIGN, isDesignId, STORAGE_KEYS, type ColorMode, type DesignId } from "../config/designs";

interface ThemeContextValue {
  design: DesignId;
  mode: ColorMode;
  setDesign: (design: DesignId) => void;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function initialDesign(): DesignId {
  // A shared link like ?design=futuristic wins over the stored preference.
  const fromUrl = new URLSearchParams(window.location.search).get("design");
  if (isDesignId(fromUrl)) return fromUrl;
  const stored = storage.get(STORAGE_KEYS.design);
  return isDesignId(stored) ? stored : DEFAULT_DESIGN;
}

function initialMode(): ColorMode {
  const stored = storage.get(STORAGE_KEYS.mode);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [design, setDesignState] = useState<DesignId>(initialDesign);
  const [mode, setModeState] = useState<ColorMode>(initialMode);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.design = design;
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
    // Let the browser chrome (mobile address bar) match the page.
    const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg || "#000");
  }, [design, mode]);

  // Follow OS changes until the visitor picks a mode explicitly.
  useEffect(() => {
    if (storage.get(STORAGE_KEYS.mode)) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setModeState(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setDesign = useCallback((next: DesignId) => {
    setDesignState(next);
    storage.set(STORAGE_KEYS.design, next);
    const url = new URL(window.location.href);
    if (url.searchParams.has("design")) {
      url.searchParams.set("design", next);
      window.history.replaceState(null, "", url);
    }
    window.scrollTo({ top: 0 });
  }, []);

  const setMode = useCallback((next: ColorMode) => {
    setModeState(next);
    storage.set(STORAGE_KEYS.mode, next);
  }, []);

  const toggleMode = useCallback(() => setMode(mode === "dark" ? "light" : "dark"), [mode, setMode]);

  const value = useMemo(
    () => ({ design, mode, setDesign, setMode, toggleMode }),
    [design, mode, setDesign, setMode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
