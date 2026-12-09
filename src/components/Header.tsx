"use client";

import { Feather, Heart, SlidersHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { ThemeToggle } from "./ThemeToggle";

type HeaderProps = {
  favouritesCount: number;
  onOpenFavourites: () => void;
  onToggleSettings: () => void;
  settingsOpen: boolean;
};

export function Header({
  favouritesCount,
  onOpenFavourites,
  onToggleSettings,
  settingsOpen,
}: HeaderProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <header className="theme-transition sticky top-0 z-30 w-full border-b border-[var(--border-paper)]/70 bg-[var(--bg-desk)]/85 backdrop-blur-md pt-safe">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:h-16 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--accent)] shadow-xs">
            <Feather className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <div className="flex flex-col">
            <h1 className="font-[family-name:var(--font-playfair)] text-lg font-semibold tracking-tight text-[var(--ink-primary)] sm:text-xl leading-none">
              Shayaris
            </h1>
            <span className="text-[11px] tracking-widest uppercase text-[var(--ink-muted)] mt-0.5">
              Paper &amp; Ink
            </span>
          </div>
        </div>

        <nav aria-label="Primary actions" className="flex items-center gap-2">
          <motion.button
            type="button"
            onClick={onOpenFavourites}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label={`Open favourites (${favouritesCount})`}
            title="Favourites"
            className="theme-transition relative flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-[var(--ink-primary)] shadow-xs hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
          >
            <Heart
              className={`h-[17px] w-[17px] ${favouritesCount > 0 ? "fill-[var(--accent)] text-[var(--accent)]" : ""}`}
              strokeWidth={1.8}
            />
            {favouritesCount > 0 && (
              <span className="text-xs font-medium tabular-nums">
                {favouritesCount}
              </span>
            )}
          </motion.button>

          <motion.button
            type="button"
            onClick={onToggleSettings}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label="Typography and paper settings"
            aria-expanded={settingsOpen}
            title="Paper & Typography"
            className={`theme-transition flex h-11 w-11 items-center justify-center rounded-full border shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer ${
              settingsOpen
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                : "border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            }`}
          >
            <SlidersHorizontal className="h-[17px] w-[17px]" strokeWidth={1.8} />
          </motion.button>

          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
