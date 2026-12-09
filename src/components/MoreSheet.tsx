"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, PanInfo, useReducedMotion } from "framer-motion";
import { Check, Copy, ImageDown, Share2, SlidersHorizontal } from "lucide-react";

type MoreSheetProps = {
  open: boolean;
  onClose: () => void;
  justCopied: boolean;
  isExporting: boolean;
  onCopy: () => void;
  onShare: () => void;
  onDownloadImage: () => void;
  onOpenSettings: () => void;
};

export function MoreSheet({
  open,
  onClose,
  justCopied,
  isExporting,
  onCopy,
  onShare,
  onDownloadImage,
  onOpenSettings,
}: MoreSheetProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 80 || info.velocity.y > 400) {
      onClose();
    }
  };

  const rowClass =
    "theme-transition flex h-[52px] w-full items-center gap-3.5 rounded-xl px-4 text-left text-sm font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-paper-alt)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[var(--accent)] cursor-pointer disabled:opacity-50";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="More actions"
            initial={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            drag={prefersReducedMotion ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={handleDragEnd}
            className="theme-transition fixed inset-x-0 bottom-0 z-50 mx-auto max-w-[640px] rounded-t-3xl border border-b-0 border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 pt-3 pb-safe shadow-2xl"
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[var(--border-paper)]"
            />

            <div className="space-y-1 pb-3">
              <button
                type="button"
                onClick={() => {
                  onCopy();
                  onClose();
                }}
                className={rowClass}
              >
                {justCopied ? (
                  <Check className="h-5 w-5 text-[var(--accent)]" strokeWidth={1.8} />
                ) : (
                  <Copy className="h-5 w-5 text-[var(--ink-secondary)]" strokeWidth={1.8} />
                )}
                <span>{justCopied ? "Copied" : "Copy"}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onShare();
                }}
                className={rowClass}
              >
                <Share2 className="h-5 w-5 text-[var(--ink-secondary)]" strokeWidth={1.8} />
                <span>Share</span>
              </button>

              <button
                type="button"
                disabled={isExporting}
                onClick={() => {
                  onClose();
                  onDownloadImage();
                }}
                className={rowClass}
              >
                <ImageDown className="h-5 w-5 text-[var(--ink-secondary)]" strokeWidth={1.8} />
                <span>{isExporting ? "Saving image…" : "Save as image"}</span>
              </button>

              <div className="my-1.5 border-t border-[var(--border-paper)]/70" />

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className={rowClass}
              >
                <SlidersHorizontal
                  className="h-5 w-5 text-[var(--ink-secondary)]"
                  strokeWidth={1.8}
                />
                <span>Settings</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
