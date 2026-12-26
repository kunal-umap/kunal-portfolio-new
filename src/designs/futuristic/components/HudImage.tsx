import { cn } from "../../../utils/cn";

/** An image run through the HUD treatment: accent-tinted monochrome + scanlines, full colour on hover. */
export function HudImage({ src, alt, className, eager = false }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={cn("hud-image bg-surface", className)}>
      <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} className="size-full object-cover group-hover:scale-[1.03]" />
    </div>
  );
}
