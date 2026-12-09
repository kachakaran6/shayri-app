"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const DISMISS_KEY = "shayaris:install-dismissed";

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "true") {
        return;
      }
    } catch {
      // Ignore
    }

    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    setDismissed(false);

    const ua = window.navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream;
    const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
    if (isIos && isSafari) {
      setShowIosHint(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setDismissed(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // Ignore
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setDismissed(true);
    }
  };

  const visible = !dismissed && (Boolean(deferredPrompt) || showIosHint);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.25 }}
          className="theme-transition mx-auto mt-3 flex w-full max-w-[640px] items-center justify-between gap-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2.5 text-xs shadow-sm"
        >
          {deferredPrompt ? (
            <>
              <div className="flex items-center gap-2.5 text-[var(--ink-secondary)]">
                <Download className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>Install Shayaris for offline reading</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleInstall}
                  className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                >
                  Install
                </button>
                <button
                  type="button"
                  onClick={handleDismiss}
                  aria-label="Dismiss install banner"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-paper-alt)] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
                <Share className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>
                  Install: tap <strong>Share</strong> then{" "}
                  <strong>Add to Home Screen</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss iOS install hint"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--ink-muted)] hover:bg-[var(--bg-paper-alt)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
