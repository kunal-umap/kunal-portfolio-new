import type { ReactNode } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "../../utils/cn";
import type { ModalContext } from "./types";

export interface GalleryStyle {
  /** Wrapper around the gallery (padding). */
  wrap?: string;
  /** The main image frame. */
  frame: string;
  /** Previous/next image buttons. */
  nav: string;
  /** Caption drawn over the bottom of the image, or underneath it. */
  captionPlacement: "overlay" | "below";
  caption: (text: string, position: number, total: number) => ReactNode;
  thumb: string;
  thumbActive: string;
  /** Extra layers inside the frame, above the image (scanlines, labels…). */
  overlay?: ReactNode;
}

/** Shared image gallery: main image, prev/next, caption, thumbnails. Each design passes its own look. */
export function Gallery({ ctx, style }: { ctx: ModalContext; style: GalleryStyle }) {
  const { images, image, setImage, stepImage } = ctx;
  const current = images[image];
  const many = images.length > 1;

  return (
    <div className={cn("p-3 sm:p-4", style.wrap)}>
      <figure className={cn("relative aspect-[16/10] overflow-hidden", style.frame)}>
        <motion.img
          key={current.src}
          src={current.src}
          alt={current.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="size-full object-cover"
        />
        {style.overlay}
        {many && (
          <>
            <button type="button" onClick={() => stepImage(-1)} aria-label="Previous image" className={cn("absolute left-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center transition", style.nav)}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => stepImage(1)} aria-label="Next image" className={cn("absolute right-3 top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center transition", style.nav)}>
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        )}
        {style.captionPlacement === "overlay" && (
          <figcaption className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 bg-gradient-to-t from-black/65 to-transparent px-4 pb-3 pt-10 text-sm text-white">
            {style.caption(current.caption, image + 1, images.length)}
          </figcaption>
        )}
      </figure>
      {style.captionPlacement === "below" && (
        <figcaption className="mt-3 flex items-baseline justify-between gap-3 text-sm">{style.caption(current.caption, image + 1, images.length)}</figcaption>
      )}

      {many && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Choose image">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              onClick={() => setImage(i)}
              aria-label={`Show image ${i + 1}: ${img.caption}`}
              aria-current={i === image}
              className={cn(
                "relative aspect-[16/10] w-20 shrink-0 overflow-hidden opacity-55 transition hover:opacity-100 sm:w-24",
                style.thumb,
                i === image && cn("opacity-100", style.thumbActive),
              )}
            >
              <img src={img.src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
