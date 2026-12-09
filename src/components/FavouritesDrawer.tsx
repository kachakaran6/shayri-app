"use client";

import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookHeart, Copy, Heart, Trash2, X } from "lucide-react";
import { Shayari } from "@/lib/shayari";

type FavouritesDrawerProps = {
  open: boolean;
  onClose: () => void;
  favourites: Shayari[];
  onSelectShayari: (id: number) => void;
  onRemoveFavourite: (id: number) => void;
  onCopyShayari: (text: string) => void;
};

export function FavouritesDrawer({
  open,
  onClose,
  favourites,
  onSelectShayari,
  onRemoveFavourite,
  onCopyShayari,
}: FavouritesDrawerProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[2px]"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Favourite Shayaris"
            initial={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { x: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="theme-transition fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[var(--border-paper)] bg-[var(--bg-paper)] shadow-2xl pt-safe pb-safe"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-paper)] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <Heart className="h-5 w-5 fill-[var(--accent)] text-[var(--accent)]" />
                <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold text-[var(--ink-primary)]">
                  Favourites ({favourites.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close favourites"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-paper-alt)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {favourites.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                  <BookHeart
                    className="mb-3 h-10 w-10 text-[var(--accent)]/60"
                    strokeWidth={1.5}
                  />
                  <p className="font-[family-name:var(--font-playfair)] text-base font-medium text-[var(--ink-primary)]">
                    No favourites yet
                  </p>
                  <p className="mt-1 text-sm text-[var(--ink-muted)]">
                    Tap the heart icon on any shayari to keep it in your personal collection.
                  </p>
                </div>
              ) : (
                <ul className="space-y-3">
                  {favourites.map((item) => (
                    <li
                      key={item.id}
                      className="theme-transition rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-4"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectShayari(item.id);
                          onClose();
                        }}
                        className="w-full text-left font-[family-name:var(--font-playfair)] text-sm leading-relaxed text-[var(--ink-primary)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        {item.text}
                      </button>
                      <div className="mt-3 flex items-center justify-end gap-2 border-t border-[var(--border-paper)]/60 pt-2">
                        <button
                          type="button"
                          onClick={() => onCopyShayari(item.text)}
                          aria-label="Copy favourite shayari"
                          className="flex h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-paper)] hover:text-[var(--accent)] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveFavourite(item.id)}
                          aria-label="Remove from favourites"
                          className="flex h-9 items-center gap-1 rounded-full px-3 text-xs font-medium text-[var(--ink-muted)] hover:bg-[var(--bg-paper)] hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
