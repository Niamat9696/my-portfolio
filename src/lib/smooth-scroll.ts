import type Lenis from "lenis";

/**
 * The active Lenis instance, if smooth scrolling is running. It stays `null`
 * under reduced motion, and every helper falls back to native scrolling.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Scroll to an element, honouring its `scroll-margin-top` for the fixed header. */
export function scrollToElement(target: HTMLElement) {
  if (lenis) {
    // A paused Lenis ignores scroll requests, and resuming it later resets it
    // (cancelling this scroll), so make sure it is running first.
    lenis.start();
    lenis.scrollTo(target);
    return;
  }
  target.scrollIntoView();
}

export function scrollToTop() {
  if (lenis) {
    lenis.scrollTo(0);
    return;
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/** Pause smooth scrolling while an overlay (e.g. the mobile menu) is open. */
export function setScrollLocked(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
}
