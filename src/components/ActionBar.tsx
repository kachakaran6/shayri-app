"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart } from "lucide-react";

type ActionBarProps = {
  canGoPrev: boolean;
  isLiked: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
};

export function ActionBar({
  canGoPrev,
  isLiked,
  onPrev,
  onNext,
  onToggleLike,
}: ActionBarProps) {
  const prefersReducedMotion = useReducedMotion();

  const roundBtnClass =
    "theme-transition flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] shadow-xs hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-35 disabled:pointer-events-none cursor-pointer";

  return (
    <footer className="theme-transition shrink-0 w-full border-t border-[var(--border-paper)]/60 bg-[var(--bg-desk)]/90 backdrop-blur-md pb-safe sm:border-t-0 sm:bg-transparent sm:backdrop-blur-none">
      <div className="mx-auto flex h-[72px] max-w-[640px] items-center justify-between gap-3 px-4 sm:px-0">
        {/* Left: Previous */}
        <motion.button
          type="button"
          onClick={onPrev}
          disabled={!canGoPrev}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          aria-label="Previous shayari"
          title="Previous (←)"
          className={roundBtnClass}
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.8} />
        </motion.button>

        {/* Center: Primary Next */}
        <motion.button
          type="button"
          onClick={onNext}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          aria-label="Next shayari"
          title="Next (→ or Space)"
          className="theme-transition flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
        >
          <span>Next</span>
          <ArrowRight className="h-5 w-5" strokeWidth={1.8} />
        </motion.button>

        {/* Right: Like */}
        <motion.button
          type="button"
          onClick={onToggleLike}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          aria-label={isLiked ? "Remove from favourites" : "Add to favourites"}
          aria-pressed={isLiked}
          title="Favourite (L)"
          className={`${roundBtnClass} ${
            isLiked
              ? "border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent)]"
              : ""
          }`}
        >
          <motion.span
            key={isLiked ? "liked" : "unliked"}
            initial={prefersReducedMotion ? false : { scale: 0.7 }}
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="flex items-center justify-center"
          >
            <Heart
              className={`h-5 w-5 ${isLiked ? "fill-[var(--accent)] text-[var(--accent)]" : ""}`}
              strokeWidth={1.8}
            />
          </motion.span>
        </motion.button>
      </div>
    </footer>
  );
}
