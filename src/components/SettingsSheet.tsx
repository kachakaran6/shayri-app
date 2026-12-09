"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, PanInfo, useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import { Download, Minus, Plus, Share, Sparkles } from "lucide-react";
import {
  FONT_OPTIONS,
  FontStyle,
  MAX_FONT_STEP,
  MIN_FONT_STEP,
  PAPER_OPTIONS,
  PaperStyle,
} from "@/hooks/useShayariPreferences";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type SettingsSheetProps = {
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

export function SettingsSheet({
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
}: SettingsSheetProps) {
  const { theme, setTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    const ua = window.navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) &&
      !(window as Window & { MSStream?: unknown }).MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) {
      setShowIosHint(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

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

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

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
            aria-label="Settings"
            initial={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
            animate={prefersReducedMotion ? { opacity: 1 } : { y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { y: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            drag={prefersReducedMotion ? false : "y"}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDragEnd={handleDragEnd}
            className="theme-transition fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] max-w-[640px] flex-col rounded-t-3xl border border-b-0 border-[var(--border-paper)] bg-[var(--bg-paper)] shadow-2xl"
          >
            <div className="px-5 pt-3 pb-2">
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[var(--border-paper)]"
              />
              <h2 className="font-[family-name:var(--font-playfair)] text-lg font-semibold text-[var(--ink-primary)]">
                Settings
              </h2>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-3">
              {/* Theme */}
              <div>
                <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Theme
                </span>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg-paper-alt)] p-1 border border-[var(--border-paper)]">
                  {(["light", "dark", "system"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setTheme(mode)}
                      className={`h-10 rounded-lg text-xs font-medium capitalize transition cursor-pointer ${
                        theme === mode
                          ? "bg-[var(--bg-paper)] text-[var(--accent)] shadow-xs border border-[var(--border-paper)]"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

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
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateFontStep(-1)}
                    disabled={fontStep <= MIN_FONT_STEP}
                    aria-label="Decrease font size"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.8} /> A-
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateFontStep(1)}
                    disabled={fontStep >= MAX_FONT_STEP}
                    aria-label="Increase font size"
                    className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-sm font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.8} /> A+
                  </button>
                </div>
              </div>

              {/* Font Style */}
              <div>
                <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">
                  Typeface
                </span>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg-paper-alt)] p-1 border border-[var(--border-paper)]">
                  {FONT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectFontStyle(opt.id)}
                      className={`h-10 rounded-lg px-2 text-xs transition cursor-pointer ${opt.className} ${
                        fontStyle === opt.id
                          ? "bg-[var(--bg-paper)] font-semibold text-[var(--accent)] shadow-xs border border-[var(--border-paper)]"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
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
                  Paper Style
                </span>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg-paper-alt)] p-1 border border-[var(--border-paper)]">
                  {PAPER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectPaperStyle(opt.id)}
                      className={`h-10 rounded-lg px-2 text-xs font-medium transition cursor-pointer ${
                        paperStyle === opt.id
                          ? "bg-[var(--bg-paper)] text-[var(--accent)] shadow-xs border border-[var(--border-paper)]"
                          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ambient Petals */}
              {!prefersReducedMotion && (
                <div className="flex items-center justify-between rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] px-4 py-3">
                  <span className="flex items-center gap-2.5 text-sm font-medium text-[var(--ink-primary)]">
                    <Sparkles className="h-5 w-5 text-[var(--accent)]" strokeWidth={1.8} />
                    Floating Petals
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={particlesEnabled}
                    aria-label="Toggle floating petals"
                    onClick={onToggleParticles}
                    className={`relative h-7 w-12 rounded-full border transition cursor-pointer ${
                      particlesEnabled
                        ? "border-[var(--accent)] bg-[var(--accent)]"
                        : "border-[var(--border-paper)] bg-[var(--bg-paper)]"
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                        particlesEnabled ? "translate-x-6" : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>
              )}

              {/* Install App */}
              {(deferredPrompt || showIosHint) && (
                <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] p-3.5">
                  {deferredPrompt ? (
                    <button
                      type="button"
                      onClick={handleInstall}
                      className="flex w-full items-center justify-between text-sm font-medium text-[var(--ink-primary)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5">
                        <Download className="h-5 w-5 text-[var(--accent)]" strokeWidth={1.8} />
                        Install Shayaris App
                      </span>
                      <span className="rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-semibold text-white">
                        Install
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
                      <Share className="h-5 w-5 shrink-0 text-[var(--accent)]" strokeWidth={1.8} />
                      <span>
                        To install on iOS: tap <strong>Share</strong> then{" "}
                        <strong>Add to Home Screen</strong>.
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sticky Done Button */}
            <div className="border-t border-[var(--border-paper)] bg-[var(--bg-paper)] px-5 py-3 pb-safe">
              <button
                type="button"
                onClick={onClose}
                className="h-12 w-full rounded-full bg-[var(--accent)] text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] cursor-pointer"
              >
                Done
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
