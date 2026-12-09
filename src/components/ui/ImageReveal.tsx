"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface ImageRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

const ease = [0.2, 0.8, 0.2, 1] as const;

/**
 * Wipes its content up into view (clip-path from the bottom) with a slight
 * zoom-out, once, when it scrolls into the viewport. Fills its positioned parent.
 */
export function ImageReveal({ children, delay = 0, className = "" }: ImageRevealProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const classes = `absolute inset-0 ${className}`.trim();

  if (prefersReducedMotion) {
    return <div className={classes}>{children}</div>;
  }

  return (
    <motion.div
      className={`${classes} overflow-hidden`}
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, ease, delay }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.08 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 1.3, ease, delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
