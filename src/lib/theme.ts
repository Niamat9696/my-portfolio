export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "theme";

/**
 * Runs inline in <head> before first paint so a saved light preference never
 * flashes dark. Dark is the default: only an explicit "light" choice applies.
 */
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem("${THEME_STORAGE_KEY}")==="light")document.documentElement.classList.add("light")}catch(e){}`;

const listeners = new Set<() => void>();

export function subscribeTheme(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function getTheme(): Theme {
  return document.documentElement.classList.contains("light") ? "light" : "dark";
}

/** The server always renders the default (dark) theme. */
export function getServerTheme(): Theme {
  return "dark";
}

export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("light", theme === "light");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the switch still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}
