import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { DesignId } from "../../config/designs";
import type { Project } from "../../types/profile";
import { cn } from "../../utils/cn";
import { themes } from "./themes";
import { TITLE_ID, type ModalContext } from "./types";

interface Props {
  projects: Project[];
  /** Which project to open on. Visitors can switch to the others from inside the popup. */
  startIndex: number;
  design: DesignId;
  onClose: () => void;
}

const slide = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 28 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -28 }),
};

/**
 * Project details popup, shared by every design — each design supplies its own look in ./themes.
 * A native modal <dialog>: it sits in the browser's top layer (above any design's z-index stack),
 * traps focus, makes the page behind it inert and hands focus back when it closes.
 */
export function ProjectModal({ projects, startIndex, design, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(startIndex);
  const [image, setImage] = useState(0);
  const [dir, setDir] = useState(1);
  const theme = themes[design];

  const project = projects[index];
  const images = [{ src: project.image, caption: project.title }, ...project.gallery];
  const n = projects.length;

  const show = (next: number, direction: number) => {
    setDir(direction);
    setIndex(next);
    setImage(0);
  };
  const ctx: ModalContext = {
    projects,
    index,
    project,
    images,
    image,
    setImage,
    stepImage: (d) => setImage((i) => (i + d + images.length) % images.length),
    pick: (i) => i !== index && show(i, i > index ? 1 : -1),
    prev: () => show((index - 1 + n) % n, -1),
    next: () => show((index + 1) % n, 1),
    onClose,
  };

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    d.showModal();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = prevOverflow;
      if (d.open) d.close();
    };
  }, []);

  // A new project starts at the top (matters on phones, where the popup scrolls).
  // (Block body on purpose: newer browsers make scrollTo() return a Promise, which React would treat as a cleanup.)
  useEffect(() => {
    panel.current?.scrollTo({ top: 0 });
  }, [index]);

  // Keys pressed in here stay in here — otherwise Explore's car (and its panels' Escape handlers) would react.
  const onKeyDown = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.target instanceof HTMLElement && e.target.closest("a")) return;
    if (e.key === "ArrowRight") ctx.stepImage(1);
    if (e.key === "ArrowLeft") ctx.stepImage(-1);
  };
  // A click that lands on the <dialog> itself (not its content) is a click on the backdrop.
  const onClick = (e: MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={TITLE_ID}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={onKeyDown}
      onClick={onClick}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-4xl overflow-visible bg-transparent p-0 text-fg backdrop:bg-black/60 backdrop:backdrop-blur-sm lg:max-w-6xl"
    >
      {/* Two layers on purpose: the outer one carries the design's frame (Futuristic's corner brackets sit 1px
          outside the box), the inner one scrolls. On a single element that 1px would trigger scrollbars. */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className={cn("relative", theme.panel)}
      >
        <div
          ref={panel}
          className="relative max-h-[calc(100dvh-2rem)] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[inherit] [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]"
        >
        {theme.decor}
        <div className="relative">
          <theme.Header {...ctx} />
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.div
              key={project.slug}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-center"
            >
              <theme.Gallery {...ctx} />
              <theme.Details {...ctx} />
            </motion.div>
          </AnimatePresence>
          <theme.Footer {...ctx} />
        </div>
        </div>
      </motion.div>
    </dialog>
  );
}
