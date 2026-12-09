"use client";

import { forwardRef } from "react";
import { AnimatePresence, motion, PanInfo, useReducedMotion } from "framer-motion";
import { BookOpen } from "lucide-react";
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
  1: "clamp(1rem, 2.4vw, 1.15rem)",
  2: "clamp(1.1rem, 2.8vw, 1.3rem)",
  3: "clamp(1.2rem, 3.2vw, 1.5rem)",
  4: "clamp(1.35rem, 3.6vw, 1.75rem)",
  5: "clamp(1.5rem, 4vw, 2rem)",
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
      const mostlyHorizontal = Math.abs(info.offset.x) > Math.abs(info.offset.y) * 1.35;
      if (!mostlyHorizontal) return;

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
              x: dir >= 0 ? 40 : -40,
              scale: 0.985,
            },
      center: {
        opacity: 1,
        x: 0,
        scale: 1,
      },
      exit: (dir: number) =>
        prefersReducedMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              x: dir >= 0 ? -40 : 40,
              scale: 0.985,
            },
    };

    let runningLineIndex = 0;

    return (
      <div className="relative mx-auto flex h-full w-full max-w-[640px] min-h-0 flex-col sm:max-h-[80dvh]">
        {/* Subtle stacked paper sheets on tablet/desktop */}
        <div
          aria-hidden="true"
          className="paper-stack-back theme-transition pointer-events-none absolute inset-x-3 -bottom-2 top-2 hidden rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] sm:block -rotate-[1deg]"
        />
        <div
          aria-hidden="true"
          className="paper-stack-back theme-transition pointer-events-none absolute inset-x-1.5 -bottom-1 top-1 hidden rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] sm:block rotate-[0.6deg]"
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
              duration: prefersReducedMotion ? 0.15 : 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            drag={prefersReducedMotion ? false : "x"}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            aria-label="Shayari card"
            className="flex h-full min-h-0 w-full flex-col touch-pan-y cursor-grab active:cursor-grabbing"
          >
            <div
              ref={ref}
              className={`paper-sheet theme-transition relative flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-[var(--border-paper)] p-6 sm:p-10 ${paperSurfaceClass}`}
            >
              {/* Subtle SVG paper grain */}
              <div
                aria-hidden="true"
                className="paper-grain pointer-events-none absolute inset-0 z-0"
              />

              {/* Top row: decorative opening quote + single counter */}
              <div className="relative z-10 flex shrink-0 items-center justify-between">
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-playfair)] text-4xl leading-none text-[var(--accent)]/70 select-none sm:text-5xl"
                >
                  &ldquo;
                </span>
                <span className="text-xs font-medium tracking-wider tabular-nums text-[var(--ink-muted)]">
                  {indexLabel}
                </span>
              </div>

              {/* Scrollable Shayari Body with top/bottom fade masks */}
              <div className="shayari-scroll relative z-10 flex flex-1 min-h-0 flex-col px-1 py-4">
                <div
                  style={{ fontSize: FONT_SIZE_CLAMP[fontStep] ?? FONT_SIZE_CLAMP[3] }}
                  className={`my-auto w-full space-y-4 text-center leading-[1.8] text-[var(--ink-primary)] break-words ${fontClass}`}
                >
                  {stanzas.map((stanza, stanzaIdx) => (
                    <p key={stanzaIdx} className="space-y-1">
                      {stanza.map((line, lineIdx) => {
                        const delayIndex = runningLineIndex++;
                        return (
                          <motion.span
                            key={`${id}-${stanzaIdx}-${lineIdx}`}
                            initial={
                              prefersReducedMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: 6 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: prefersReducedMotion ? 0 : 0.32,
                              delay: prefersReducedMotion
                                ? 0
                                : Math.min(delayIndex * 0.08, 0.55),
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
              </div>

              {/* Bottom row: decorative closing quote */}
              <div className="relative z-10 flex shrink-0 justify-end">
                <span
                  aria-hidden="true"
                  className="font-[family-name:var(--font-playfair)] text-4xl leading-none text-[var(--accent)]/70 select-none sm:text-5xl"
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
      className="paper-sheet theme-transition mx-auto flex h-full w-full max-w-[640px] flex-col justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-6 sm:max-h-[80dvh] sm:p-10"
    >
      <div className="mx-auto flex w-full max-w-md flex-col items-center space-y-4 animate-pulse">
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
    <div className="paper-sheet theme-transition mx-auto flex h-full w-full max-w-[640px] flex-col items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-6 text-center sm:max-h-[80dvh] sm:p-10">
      <BookOpen className="mb-3 h-8 w-8 text-[var(--accent)]" strokeWidth={1.8} />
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
