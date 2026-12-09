"use client";

import { forwardRef } from "react";
import { AnimatePresence, motion, PanInfo, useReducedMotion } from "framer-motion";
import { BookOpen, Feather } from "lucide-react";
import { FONT_OPTIONS, FontStyle, PaperStyle } from "@/hooks/useShayariPreferences";

type ShayariCardProps = {
  id: number;
  text: string;
  direction: number;
  fontStep: number;
  fontStyle: FontStyle;
  paperStyle: PaperStyle;
  indexLabel: string;
  onNext: () => void;
  onPrev: () => void;
  canGoPrev: boolean;
};

const FONT_SIZE_CLAMP: Record<number, string> = {
  1: "clamp(1rem, 2.5vw, 1.2rem)",
  2: "clamp(1.125rem, 3vw, 1.375rem)",
  3: "clamp(1.25rem, 3.4vw, 1.625rem)",
  4: "clamp(1.4rem, 3.8vw, 1.875rem)",
  5: "clamp(1.55rem, 4.2vw, 2.15rem)",
};

function parseShayariStanzas(text: string): string[][] {
  return text
    .split(/\n+/)
    .map((stanza) =>
      stanza
        .split(",")
        .map((line) => line.trim())
        .filter(Boolean)
    )
    .filter((stanza) => stanza.length > 0);
}

export const ShayariCard = forwardRef<HTMLDivElement, ShayariCardProps>(
  function ShayariCard(
    {
      id,
      text,
      direction,
      fontStep,
      fontStyle,
      paperStyle,
      indexLabel,
      onNext,
      onPrev,
      canGoPrev,
    },
    ref
  ) {
    const prefersReducedMotion = useReducedMotion();
    const fontClass =
      FONT_OPTIONS.find((f) => f.id === fontStyle)?.className ??
      FONT_OPTIONS[0].className;

    const stanzas = parseShayariStanzas(text);

    const handleDragEnd = (
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
    ) => {
      if (info.offset.x < -55 || info.velocity.x < -400) {
        onNext();
      } else if ((info.offset.x > 55 || info.velocity.x > 400) && canGoPrev) {
        onPrev();
      }
    };

    const paperSurfaceClass =
      paperStyle === "ruled"
        ? "bg-[var(--bg-paper)] paper-ruled"
        : paperStyle === "parchment"
          ? "paper-parchment"
          : "bg-[var(--bg-paper)]";

    const cardVariants = {
      enter: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              x: dir >= 0 ? 48 : -48,
              rotateY: dir >= 0 ? 4 : -4,
              scale: 0.98,
            },
      center: {
        opacity: 1,
        x: 0,
        rotateY: 0,
        scale: 1,
      },
      exit: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              x: dir >= 0 ? -48 : 48,
              rotateY: dir >= 0 ? -4 : 4,
              scale: 0.98,
            },
    };

    let runningLineIndex = 0;

    return (
      <div className="relative mx-auto w-full max-w-[640px] perspective-[1200px]">
        {/* Subtle stacked paper sheets on tablet/desktop */}
        <div
          aria-hidden="true"
          className="paper-stack-back theme-transition pointer-events-none absolute inset-x-3 -bottom-2.5 top-2.5 hidden rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] sm:block -rotate-[1.2deg]"
        />
        <div
          aria-hidden="true"
          className="paper-stack-back theme-transition pointer-events-none absolute inset-x-1.5 -bottom-1.5 top-1.5 hidden rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] sm:block rotate-[0.8deg]"
        />

        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.article
            key={id}
            custom={direction}
            variants={cardVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            drag={prefersReducedMotion ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.22}
            onDragEnd={handleDragEnd}
            aria-label="Shayari card"
            className="touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <div
              ref={ref}
              className={`paper-sheet theme-transition relative overflow-hidden rounded-2xl border border-[var(--border-paper)] px-6 py-10 sm:px-12 sm:py-14 ${paperSurfaceClass}`}
            >
              {/* Subtle SVG paper grain */}
              <div
                aria-hidden="true"
                className="paper-grain pointer-events-none absolute inset-0 z-0"
              />

              {/* Faint stationery left margin line */}
              {paperStyle === "ruled" && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-7 z-0 w-px bg-[var(--margin-line)] sm:left-11"
                />
              )}

              {/* Top metadata row: quote mark + feather */}
              <div className="relative z-10 mb-4 flex items-center justify-between">
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-playfair)] text-5xl leading-none text-[var(--accent)]/65 select-none"
                >
                  &ldquo;
                </span>
                <div className="flex items-center gap-2 text-[var(--ink-muted)]">
                  <span className="text-xs font-medium tracking-widest uppercase tabular-nums">
                    {indexLabel}
                  </span>
                  <Feather
                    className="h-4 w-4 text-[var(--accent)]/70"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* Shayari Body */}
              <div
                style={{ fontSize: FONT_SIZE_CLAMP[fontStep] ?? FONT_SIZE_CLAMP[3] }}
                className={`relative z-10 my-2 space-y-5 text-center leading-[1.85] text-[var(--ink-primary)] break-words ${fontClass}`}
              >
                {stanzas.map((stanza, stanzaIdx) => (
                  <p key={stanzaIdx} className="space-y-1.5">
                    {stanza.map((line, lineIdx) => {
                      const delayIndex = runningLineIndex++;
                      return (
                        <motion.span
                          key={`${id}-${stanzaIdx}-${lineIdx}`}
                          initial={
                            prefersReducedMotion
                              ? { opacity: 1 }
                              : { opacity: 0, y: 8 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: prefersReducedMotion ? 0 : 0.38,
                            delay: prefersReducedMotion ? 0 : Math.min(delayIndex * 0.09, 0.7),
                            ease: "easeOut",
                          }}
                          className="block"
                        >
                          {line}
                          {lineIdx < stanza.length - 1 ? "," : ""}
                        </motion.span>
                      );
                    })}
                  </p>
                ))}
              </div>

              {/* Bottom flourish & closing quote */}
              <div className="relative z-10 mt-6 flex items-center justify-between">
                <span className="text-[11px] tracking-[0.2em] uppercase text-[var(--ink-muted)]/80">
                  Shayaris
                </span>
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-playfair)] text-5xl leading-none text-[var(--accent)]/65 select-none"
                >
                  &rdquo;
                </span>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    );
  }
);

export function ShayariCardSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading shayari"
      className="paper-sheet theme-transition mx-auto w-full max-w-[640px] rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-6 py-12 sm:px-12 sm:py-16"
    >
      <div className="mx-auto flex max-w-md flex-col items-center space-y-4 animate-pulse">
        <div className="h-4 w-3/4 rounded-full bg-[var(--border-paper)]/70" />
        <div className="h-4 w-5/6 rounded-full bg-[var(--border-paper)]/70" />
        <div className="h-4 w-2/3 rounded-full bg-[var(--border-paper)]/70" />
        <div className="h-4 w-1/2 rounded-full bg-[var(--border-paper)]/50" />
      </div>
    </div>
  );
}

export function ShayariEmptyState({ onReset }: { onReset?: () => void }) {
  return (
    <div className="paper-sheet theme-transition mx-auto flex w-full max-w-[640px] flex-col items-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-6 py-14 text-center">
      <BookOpen className="mb-3 h-8 w-8 text-[var(--accent)]" strokeWidth={1.6} />
      <h2 className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-[var(--ink-primary)]">
        Blank Page
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--ink-secondary)]">
        No shayaris are available right now. Try refreshing the page.
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          Reload
        </button>
      )}
    </div>
  );
}
