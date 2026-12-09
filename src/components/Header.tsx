"use client";

import { Heart, MoreHorizontal } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

type HeaderProps = {
  favouritesCount: number;
  onOpenFavourites: () => void;
  onOpenMore: () => void;
  moreOpen: boolean;
};

export function Header({
  favouritesCount,
  onOpenFavourites,
  onOpenMore,
  moreOpen,
}: HeaderProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <header className="theme-transition shrink-0 w-full border-b border-[var(--border-paper)]/60 bg-[var(--bg-desk)]/90 backdrop-blur-md pt-safe z-30">
      <div className="mx-auto flex h-14 max-w-[640px] items-center justify-between px-4 sm:px-0">
        <h1 className="font-[family-name:var(--font-playfair)] text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
          Shayaris
        </h1>

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            onClick={onOpenFavourites}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            aria-label={`Open favourites (${favouritesCount})`}
            title="Favourites"
            className="theme-transition flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-[var(--ink-primary)] shadow-xs hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
          >
            <Heart
              className={`h-5 w-5 ${favouritesCount > 0 ? "fill-[var(--accent)] text-[var(--accent)]" : ""}`}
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
            onClick={onOpenMore}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
            aria-label="More options"
            aria-expanded={moreOpen}
            title="More options"
            className="theme-transition flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] shadow-xs hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
          >
            <MoreHorizontal className="h-5 w-5" strokeWidth={1.8} />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
