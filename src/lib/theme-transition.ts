import gsap from "gsap";

// Must match --background in globals.css for each theme.
const BG = { light: "#FFFFFF", dark: "#0A1C33" };

/**
 * Grow a circle of the target theme's background from (x, y), swap the theme
 * underneath it, then fade the circle away. Falls back to an instant switch
 * when nothing visibly changes or the user prefers reduced motion.
 */
export function switchThemeAnimated(
  setTheme: (theme: string) => void,
  next: string,
  origin?: { x: number; y: number }
) {
  const isDark = document.documentElement.classList.contains("dark");
  const target =
    next === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : next;

  if ((target === "dark") === isDark || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTheme(next);
    return;
  }

  // Keyboard-triggered clicks report (0, 0); grow from the centre instead.
  const x = origin?.x || window.innerWidth / 2;
  const y = origin?.y || window.innerHeight / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483647",
    pointerEvents: "none",
    background: BG[target as "light" | "dark"],
    clipPath: `circle(0px at ${x}px ${y}px)`,
  });
  document.body.appendChild(overlay);

  gsap
    .timeline({ onComplete: () => overlay.remove() })
    .to(overlay, { clipPath: `circle(${radius}px at ${x}px ${y}px)`, duration: 0.5, ease: "power2.inOut" })
    .call(() => setTheme(next))
    .to(overlay, { opacity: 0, duration: 0.35, ease: "power1.out" }, "+=0.05");
}
