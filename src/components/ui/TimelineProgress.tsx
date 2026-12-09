"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface TimelineProgressProps {
  children: ReactNode;
  className?: string;
}

/**
 * Vertical timeline whose line fills as the visitor scrolls through it.
 * A faint track stays visible underneath; the gradient fill follows scroll.
 */
export function TimelineProgress({ children, className = "" }: TimelineProgressProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 70%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });

  return (
    <div ref={ref} className={`relative ${className}`.trim()}>
      <span
        aria-hidden="true"
        className="absolute bottom-6 left-[11px] top-6 w-px bg-white/8"
      />
      <motion.span
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { scaleY }}
        className="absolute bottom-6 left-[11px] top-6 w-px origin-top bg-linear-to-b from-violet via-primary to-accent shadow-[0_0_10px_rgba(59,130,246,0.6)]"
      />
      {children}
    </div>
  );
}

interface TimelineDotProps {
  pulse?: boolean;
}

/** Entry marker that lights up once the progress line reaches it. */
const dotIdle = { borderColor: "rgba(255,255,255,0.15)", boxShadow: "0 0 0 0 rgba(59,130,246,0)" };
const dotLit = { borderColor: "rgba(96,165,250,0.7)", boxShadow: "0 0 14px 0 rgba(59,130,246,0.45)" };
const coreIdle = { scale: 0.5, opacity: 0.4 };
const coreLit = { scale: 1, opacity: 1 };
/** Lit while the dot sits in the top 70% of the viewport, i.e. once the line has passed it. */
const litViewport = { margin: "0px 0px -30% 0px" };
const litTransition = { duration: 0.35, ease: "easeOut" } as const;

export function TimelineDot({ pulse = false }: TimelineDotProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const coreClasses = "h-2.5 w-2.5";
  // The pulse animates `transform` in CSS, so it lives on an inner element
  // instead of fighting the scale Motion sets on the core.
  const core = <span className={`block h-full w-full rounded-full bg-gradient-logo-dot ${pulse ? "animate-signal" : ""}`} />;
  const ringClasses = "absolute left-0 top-6 z-10 grid h-6 w-6 place-items-center rounded-full border bg-background";

  if (prefersReducedMotion) {
    return (
      <span aria-hidden="true" className={ringClasses} style={dotLit}>
        <span className={coreClasses}>{core}</span>
      </span>
    );
  }

  return (
    <motion.span
      aria-hidden="true"
      className={ringClasses}
      initial={dotIdle}
      whileInView={dotLit}
      viewport={litViewport}
      transition={litTransition}
    >
      <motion.span
        className={coreClasses}
        initial={coreIdle}
        whileInView={coreLit}
        viewport={litViewport}
        transition={litTransition}
      >
        {core}
      </motion.span>
    </motion.span>
  );
}
