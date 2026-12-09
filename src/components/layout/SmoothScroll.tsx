"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { setLenis } from "@/lib/smooth-scroll";

/**
 * Eased, inertial page scrolling for mouse wheels and trackpads. Touch
 * scrolling stays native, and nothing runs for reduced-motion visitors.
 */
export function SmoothScroll() {
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const instance = new Lenis({ autoRaf: true, lerp: 0.1, anchors: true });
    setLenis(instance);

    return () => {
      setLenis(null);
      instance.destroy();
    };
  }, [prefersReducedMotion]);

  return null;
}
