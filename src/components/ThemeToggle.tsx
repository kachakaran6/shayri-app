"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Monitor, Moon, Sun } from "lucide-react";

const THEME_ORDER = ["light", "dark", "system"] as const;

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="h-11 w-11 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)]/80"
        aria-hidden="true"
      />
    );
  }

  const currentTheme = (theme as (typeof THEME_ORDER)[number]) || "system";

  const cycleTheme = () => {
    const idx = THEME_ORDER.indexOf(currentTheme);
    const next = THEME_ORDER[(idx + 1) % THEME_ORDER.length];
    setTheme(next);
  };

  const labelMap: Record<(typeof THEME_ORDER)[number], string> = {
    light: "Theme: Light (click for Dark)",
    dark: "Theme: Dark (click for System)",
    system: `Theme: System (${resolvedTheme === "dark" ? "Dark" : "Light"}, click for Light)`,
  };

  return (
    <motion.button
      type="button"
      onClick={cycleTheme}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
      whileHover={prefersReducedMotion ? undefined : { y: -1 }}
      aria-label={labelMap[currentTheme]}
      title={labelMap[currentTheme]}
      className="theme-transition relative flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-sm hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
    >
      <AnimatePresence mode="wait" initial={false}>
        {currentTheme === "light" && (
          <motion.span
            key="sun"
            initial={prefersReducedMotion ? false : { rotate: -60, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { rotate: 60, scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex items-center justify-center"
          >
            <Sun className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </motion.span>
        )}
        {currentTheme === "dark" && (
          <motion.span
            key="moon"
            initial={prefersReducedMotion ? false : { rotate: 60, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { rotate: -60, scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="flex items-center justify-center"
          >
            <Moon className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </motion.span>
        )}
        {currentTheme === "system" && (
          <motion.span
            key="system"
            initial={prefersReducedMotion ? false : { scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="flex items-center justify-center"
          >
            <Monitor className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </motion.span>
        )}
      </AnimatePresence>
      <span className="sr-only">{labelMap[currentTheme]}</span>
    </motion.button>
  );
}
