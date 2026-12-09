"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Heart,
  ImageDown,
  Share2,
} from "lucide-react";

type ActionBarProps = {
  canGoPrev: boolean;
  isLiked: boolean;
  justCopied: boolean;
  isExporting: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToggleLike: () => void;
  onCopy: () => void;
  onShare: () => void;
  onDownloadImage: () => void;
};

export function ActionBar({
  canGoPrev,
  isLiked,
  justCopied,
  isExporting,
  onPrev,
  onNext,
  onToggleLike,
  onCopy,
  onShare,
  onDownloadImage,
}: ActionBarProps) {
  const prefersReducedMotion = useReducedMotion();

  const iconBtnClass =
    "theme-transition flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] shadow-xs hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-35 disabled:pointer-events-none cursor-pointer";

  return (
    <div className="theme-transition sticky bottom-0 z-30 w-full border-t border-[var(--border-paper)]/70 bg-[var(--bg-desk)]/90 backdrop-blur-md pb-safe sm:static sm:border-t-0 sm:bg-transparent sm:backdrop-blur-none sm:pb-0">
      <div className="mx-auto flex max-w-[640px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-0 sm:py-0">
        {/* Left group: Secondary actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <motion.button
            type="button"
            onClick={onPrev}
            disabled={!canGoPrev}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label="Previous shayari (Left Arrow)"
            title="Previous (←)"
            className={iconBtnClass}
          >
            <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </motion.button>

          <motion.button
            type="button"
            onClick={onToggleLike}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.85 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label={isLiked ? "Remove from favourites (L)" : "Add to favourites (L)"}
            aria-pressed={isLiked}
            title="Favourite (L)"
            className={`${iconBtnClass} ${
              isLiked ? "border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--accent)]" : ""
            }`}
          >
            <motion.span
              key={isLiked ? "liked" : "unliked"}
              initial={prefersReducedMotion ? false : { scale: 0.6 }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="flex items-center justify-center"
            >
              <Heart
                className={`h-[18px] w-[18px] ${isLiked ? "fill-[var(--accent)] text-[var(--accent)]" : ""}`}
                strokeWidth={1.8}
              />
            </motion.span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onCopy}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label="Copy shayari (C)"
            title="Copy (C)"
            className={iconBtnClass}
          >
            {justCopied ? (
              <Check className="h-[18px] w-[18px] text-[var(--accent)]" strokeWidth={2} />
            ) : (
              <Copy className="h-[18px] w-[18px]" strokeWidth={1.8} />
            )}
          </motion.button>

          <motion.button
            type="button"
            onClick={onShare}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label="Share shayari"
            title="Share"
            className={iconBtnClass}
          >
            <Share2 className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </motion.button>

          <motion.button
            type="button"
            onClick={onDownloadImage}
            disabled={isExporting}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.92 }}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            aria-label="Download shayari as image"
            title="Save as PNG"
            className={iconBtnClass}
          >
            <ImageDown
              className={`h-[18px] w-[18px] ${isExporting ? "animate-pulse text-[var(--accent)]" : ""}`}
              strokeWidth={1.8}
            />
          </motion.button>
        </div>

        {/* Right: Primary Next Button */}
        <motion.button
          type="button"
          onClick={onNext}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
          whileHover={prefersReducedMotion ? undefined : { y: -1 }}
          aria-label="Next shayari (Right Arrow or Space)"
          title="Next (→ or Space)"
          className="theme-transition flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 text-sm font-semibold text-white shadow-sm hover:bg-[var(--accent-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:flex-initial cursor-pointer"
        >
          <span>Next</span>
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </motion.button>
      </div>
    </div>
  );
}
