"use client";

import { useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { applyTheme, getServerTheme, getTheme, subscribeTheme } from "@/lib/theme";

interface ThemeToggleProps {
  lightLabel: string;
  darkLabel: string;
  className?: string;
}

/**
 * Switches between the dark (default) and light themes. Where the View
 * Transitions API is available, the new theme expands as a circle from the
 * button; with reduced motion, or without support, it switches instantly.
 */
export function ThemeToggle({ lightLabel, darkLabel, className = "h-10 w-10" }: ThemeToggleProps) {
  const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);
  const next = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? lightLabel : darkLabel;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof document.startViewTransition !== "function") {
      applyTheme(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${radius}px`);

    document.startViewTransition(() => {
      flushSync(() => applyTheme(next));
    });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label}
      title={label}
      className={`relative grid place-items-center rounded-xl border border-ink/10 text-foreground-secondary transition-all duration-200 hover:border-accent/40 hover:text-accent ${className}`.trim()}
    >
      {theme === "dark" ? (
        <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
