"use client";

import { useCallback, useEffect, useState } from "react";

export type FontStyle = "playfair" | "cormorant" | "lora";
export type PaperStyle = "plain" | "ruled" | "parchment";

export const FONT_OPTIONS: { id: FontStyle; label: string; className: string }[] = [
  { id: "playfair", label: "Playfair", className: "font-[family-name:var(--font-playfair)]" },
  { id: "cormorant", label: "Cormorant", className: "font-[family-name:var(--font-cormorant)]" },
  { id: "lora", label: "Lora", className: "font-[family-name:var(--font-lora)]" },
];

export const PAPER_OPTIONS: { id: PaperStyle; label: string }[] = [
  { id: "plain", label: "Plain" },
  { id: "ruled", label: "Ruled" },
  { id: "parchment", label: "Parchment" },
];

const STORAGE_KEYS = {
  favourites: "shayaris:favourites",
  fontSize: "shayaris:fontSize",
  fontStyle: "shayaris:fontStyle",
  paperStyle: "shayaris:paperStyle",
  particles: "shayaris:particles",
};

export const MIN_FONT_STEP = 1;
export const MAX_FONT_STEP = 5;
export const DEFAULT_FONT_STEP = 3;

export function useShayariPreferences() {
  const [hydrated, setHydrated] = useState(false);
  const [favourites, setFavourites] = useState<number[]>([]);
  const [fontStep, setFontStep] = useState<number>(DEFAULT_FONT_STEP);
  const [fontStyle, setFontStyleState] = useState<FontStyle>("playfair");
  const [paperStyle, setPaperStyleState] = useState<PaperStyle>("plain");
  const [particlesEnabled, setParticlesEnabledState] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem(STORAGE_KEYS.favourites);
      if (savedFavs) {
        const parsed = JSON.parse(savedFavs);
        if (Array.isArray(parsed)) setFavourites(parsed.filter((n) => typeof n === "number"));
      }

      const savedSize = localStorage.getItem(STORAGE_KEYS.fontSize);
      if (savedSize) {
        const num = Number(savedSize);
        if (num >= MIN_FONT_STEP && num <= MAX_FONT_STEP) setFontStep(num);
      }

      const savedFont = localStorage.getItem(STORAGE_KEYS.fontStyle) as FontStyle | null;
      if (savedFont && FONT_OPTIONS.some((f) => f.id === savedFont)) {
        setFontStyleState(savedFont);
      }

      const savedPaper = localStorage.getItem(STORAGE_KEYS.paperStyle) as PaperStyle | null;
      if (savedPaper && PAPER_OPTIONS.some((p) => p.id === savedPaper)) {
        setPaperStyleState(savedPaper);
      }

      const savedParticles = localStorage.getItem(STORAGE_KEYS.particles);
      if (savedParticles !== null) {
        setParticlesEnabledState(savedParticles === "true");
      }
    } catch {
      // Ignore storage access errors
    }
    setHydrated(true);
  }, []);

  const toggleFavourite = useCallback((id: number) => {
    setFavourites((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [id, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.favourites, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const updateFontStep = useCallback((delta: number) => {
    setFontStep((prev) => {
      const next = Math.min(MAX_FONT_STEP, Math.max(MIN_FONT_STEP, prev + delta));
      try {
        localStorage.setItem(STORAGE_KEYS.fontSize, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const setFontStyle = useCallback((style: FontStyle) => {
    setFontStyleState(style);
    try {
      localStorage.setItem(STORAGE_KEYS.fontStyle, style);
    } catch {
      // Ignore
    }
  }, []);

  const setPaperStyle = useCallback((style: PaperStyle) => {
    setPaperStyleState(style);
    try {
      localStorage.setItem(STORAGE_KEYS.paperStyle, style);
    } catch {
      // Ignore
    }
  }, []);

  const toggleParticles = useCallback(() => {
    setParticlesEnabledState((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_KEYS.particles, String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  return {
    hydrated,
    favourites,
    toggleFavourite,
    fontStep,
    updateFontStep,
    fontStyle,
    setFontStyle,
    paperStyle,
    setPaperStyle,
    particlesEnabled,
    toggleParticles,
  };
}
