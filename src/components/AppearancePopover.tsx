"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import { Minus, Plus, Sparkles, X } from "lucide-react";
import {
  FONT_OPTIONS,
  FontStyle,
  MAX_FONT_STEP,
  MIN_FONT_STEP,
  PAPER_OPTIONS,
  PaperStyle,
} from "@/hooks/useShayariPreferences";

type AppearancePopoverProps = {
  open: boolean;
  onClose: () => void;
  fontStep: number;
  onUpdateFontStep: (delta: number) => void;
  fontStyle: FontStyle;
  onSelectFontStyle: (style: FontStyle) => void;
  paperStyle: PaperStyle;
  onSelectPaperStyle: (style: PaperStyle) => void;
  particlesEnabled: boolean;
  onToggleParticles: () => void;
};

export function AppearancePopover({
  open,
  onClose,
  fontStep,
  onUpdateFontStep,
  fontStyle,
  onSelectFontStyle,
  paperStyle,
  onSelectPaperStyle,
  particlesEnabled,
  onToggleParticles,
}: AppearancePopoverProps) {
  const { theme, setTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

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
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px]"
            aria-hidden="true"
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-label="Paper and typography settings"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.97 }}
            animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="theme-transition fixed right-4 top-16 z-50 w-[calc(100vw-2rem)] max-w-xs rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-5 shadow-2xl sm:right-6 sm:top-20"
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-paper)] pb-3">
              <h2 className="font-[family-name:var(--font-playfair)] text-base font-semibold text-[var(--ink-primary)]">
                Paper &amp; Ink
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-paper-alt)] hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Font Size */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                    Text Size
                  </span>
                  <span className="text-xs tabular-nums text-[var(--ink-secondary)]">
                    {fontStep} / {MAX_FONT_STEP}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateFontStep(-1)}
                    disabled={fontStep <= MIN_FONT_STEP}
                    aria-label="Decrease font size"
                    className="flex h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="h-3.5 w-3.5" /> A-
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateFontStep(1)}
                    disabled={fontStep >= MAX_FONT_STEP}
                    aria-label="Increase font size"
                    className="flex h-11 flex-1 items-center justify-center gap-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="h-3.5 w-3.5" /> A+
                  </button>
                </div>
              </div>

              {/* Font Style */}
              <div>
                <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Typeface
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {FONT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectFontStyle(opt.id)}
                      className={`h-10 rounded-xl border px-2 text-xs transition cursor-pointer ${opt.className} ${
                        fontStyle === opt.id
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                          : "border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Paper Style */}
              <div>
                <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Stationery
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PAPER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectPaperStyle(opt.id)}
                      className={`h-10 rounded-xl border px-2 text-xs font-medium transition cursor-pointer ${
                        paperStyle === opt.id
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/50"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Selector */}
              <div>
                <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Theme
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["light", "dark", "system"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTheme(mode)}
                      className={`h-10 rounded-xl border px-2 text-xs font-medium capitalize transition cursor-pointer ${
                        theme === mode
                          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                          : "border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--ink-secondary)] hover:border-[var(--accent)]/50"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ambient Petals */}
              {!prefersReducedMotion && (
                <div className="flex items-center justify-between pt-1">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                    Floating Petals
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={particlesEnabled}
                    onClick={onToggleParticles}
                    className={`relative h-7 w-12 rounded-full border transition cursor-pointer ${
                      particlesEnabled
                        ? "border-[var(--accent)] bg-[var(--accent)]"
                        : "border-[var(--border-paper)] bg-[var(--bg-paper-alt)]"
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-[var(--bg-paper)] shadow-xs transition-transform ${
                        particlesEnabled ? "translate-x-6" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
