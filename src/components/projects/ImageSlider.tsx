"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { withBasePath } from "@/lib/base-path";
import type { ProjectImage } from "@/types";

export interface ImageSliderLabels {
  previous: string;
  next: string;
  goTo: string;
}

interface ImageSliderProps {
  images: ProjectImage[];
  /**
   * `web`: one landscape screenshot per view, framed at 16:10.
   * `mobile`: several portrait screens per view at a shared height; each keeps
   * its own aspect ratio, so widths vary.
   */
  variant: "web" | "mobile";
  label: string;
  labels: ImageSliderLabels;
  /** Eager-load the first slide (above-the-fold hero). */
  priority?: boolean;
}

export function ImageSlider({ images, variant, label, labels, priority = false }: ImageSliderProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  // Scroll offsets the track can actually reach. When several slides fit in
  // view (mobile screens on desktop), there are fewer stops than slides, so
  // the dots and arrows step through stops rather than individual slides.
  const [stops, setStops] = useState<number[]>([0]);
  const [active, setActive] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    const next: number[] = [];
    for (const child of Array.from(track.children) as HTMLElement[]) {
      const stop = Math.min(child.offsetLeft, maxScroll);
      if (next.length === 0 || stop - next[next.length - 1] > 4) next.push(stop);
    }
    const left = track.scrollLeft;
    let nearest = 0;
    next.forEach((stop, index) => {
      if (Math.abs(stop - left) < Math.abs(next[nearest] - left)) nearest = index;
    });
    setStops((prev) => (prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
    setActive(nearest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    update();
    track.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [update]);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const left = stops[Math.max(0, Math.min(index, stops.length - 1))];
      track.scrollTo({ left, behavior: reducedMotion ? "auto" : "smooth" });
    },
    [stops, reducedMotion],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(active + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(active - 1);
    }
  };

  const canPrev = active > 0;
  const canNext = active < stops.length - 1;
  const isWeb = variant === "web";
  const hasMany = stops.length > 1;

  const arrowClass =
    "absolute top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-background/80 text-foreground shadow-lg backdrop-blur transition-opacity duration-200 hover:border-primary/50 disabled:pointer-events-none disabled:opacity-0 sm:flex";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label} className="relative">
      <div className="relative">
        <ul
          ref={trackRef}
          tabIndex={images.length > 1 ? 0 : -1}
          onKeyDown={onKeyDown}
          className={`no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-primary/60 ${
            isWeb ? "" : "gap-4"
          }`}
        >
          {images.map((image, index) => (
            <li
              key={image.src}
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${images.length}`}
              className={
                isWeb
                  ? "relative aspect-16/10 w-full shrink-0 snap-start"
                  : "shrink-0 snap-start overflow-hidden rounded-[1.25rem] border border-white/10 bg-background-secondary"
              }
            >
              {isWeb ? (
                <Image
                  src={withBasePath(image.src)}
                  alt={image.alt}
                  fill
                  sizes="(min-width: 1280px) 1216px, (min-width: 768px) calc(100vw - 56px), calc(100vw - 40px)"
                  className="object-contain"
                  priority={priority && index === 0}
                  loading={priority && index === 0 ? undefined : "lazy"}
                />
              ) : (
                <Image
                  src={withBasePath(image.src)}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="240px"
                  className="h-[360px] w-auto sm:h-[440px]"
                  loading="lazy"
                />
              )}
            </li>
          ))}
        </ul>

        {hasMany && (
          <>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              disabled={!canPrev}
              aria-label={labels.previous}
              className={`${arrowClass} left-3`}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              disabled={!canNext}
              aria-label={labels.next}
              className={`${arrowClass} right-3`}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {hasMany && (
        <div className={`flex items-center justify-center gap-1.5 ${isWeb ? "py-3" : "pt-5"}`}>
          {stops.map((stop, index) => (
            <button
              key={stop}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`${labels.goTo} ${index + 1}`}
              aria-current={index === active}
              className="group/dot flex h-6 min-w-6 items-center justify-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  index === active ? "w-6 bg-primary" : "w-1.5 bg-white/25 group-hover/dot:bg-white/50"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
