"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { shayariList } from "@/lib/shayari";
import { useShayariPreferences } from "@/hooks/useShayariPreferences";
import { Header } from "@/components/Header";
import {
  ShayariCard,
  ShayariCardSkeleton,
  ShayariEmptyState,
} from "@/components/ShayariCard";
import { ActionBar } from "@/components/ActionBar";
import { AppearancePopover } from "@/components/AppearancePopover";
import { FavouritesDrawer } from "@/components/FavouritesDrawer";
import { FloatingPetals } from "@/components/FloatingPetals";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Toast } from "@/components/Toast";

function shuffleArray(array: number[]) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function HomePage() {
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [overrideShayariIndex, setOverrideShayariIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(1);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [favouritesOpen, setFavouritesOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [justCopied, setJustCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const {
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
  } = useShayariPreferences();

  useEffect(() => {
    const initialIndices = shuffleArray(shayariList.map((_, i) => i));
    setShuffledIndices(initialIndices);
    setCurrentIdx(0);
    setHistory([]);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const activeListIndex =
    overrideShayariIndex !== null
      ? overrideShayariIndex
      : shuffledIndices[currentIdx];

  const currentShayari =
    activeListIndex !== undefined ? shayariList[activeListIndex] : undefined;

  const shuffleShayari = useCallback(() => {
    if (shuffledIndices.length === 0) return;

    if (activeListIndex !== undefined) {
      setHistory((prev) => [...prev.slice(-49), activeListIndex]);
    }
    setOverrideShayariIndex(null);
    setDirection(1);

    if (currentIdx >= shuffledIndices.length - 1) {
      const reshuffled = shuffleArray(shayariList.map((_, i) => i));
      setShuffledIndices(reshuffled);
      setCurrentIdx(0);
    } else {
      setCurrentIdx((prev) => prev + 1);
    }
  }, [activeListIndex, currentIdx, shuffledIndices.length]);

  const handlePrevious = useCallback(() => {
    if (history.length === 0) return;
    const prevIndex = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setDirection(-1);
    setOverrideShayariIndex(prevIndex);
  }, [history]);

  const handleSelectFromFavourites = useCallback(
    (id: number) => {
      const idx = shayariList.findIndex((s) => s.id === id);
      if (idx === -1) return;
      if (activeListIndex !== undefined && activeListIndex !== idx) {
        setHistory((prev) => [...prev.slice(-49), activeListIndex]);
      }
      setDirection(1);
      setOverrideShayariIndex(idx);
    },
    [activeListIndex]
  );

  const copyText = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setJustCopied(true);
        showToast("Copied");
        setTimeout(() => setJustCopied(false), 1800);
      } catch {
        showToast("Unable to copy");
      }
    },
    [showToast]
  );

  const handleCopyCurrent = useCallback(() => {
    if (!currentShayari) return;
    copyText(currentShayari.text);
  }, [copyText, currentShayari]);

  const handleShareCurrent = useCallback(async () => {
    if (!currentShayari) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Shayaris",
          text: `${currentShayari.text}\n\n— Shayaris`,
        });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
    }
    await copyText(currentShayari.text);
  }, [copyText, currentShayari]);

  const handleDownloadImage = useCallback(async () => {
    if (!cardRef.current || !currentShayari || isExporting) return;
    setIsExporting(true);
    try {
      const bgColor = document.documentElement.classList.contains("dark")
        ? "#13161C"
        : "#FAF6EE";
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: bgColor,
      });
      const link = document.createElement("a");
      link.download = `shayari-${currentShayari.id}.png`;
      link.href = dataUrl;
      link.click();
      showToast("Saved card as PNG");
    } catch {
      showToast("Could not export image");
    } finally {
      setIsExporting(false);
    }
  }, [currentShayari, isExporting, showToast]);

  const handleToggleLike = useCallback(() => {
    if (!currentShayari) return;
    const willLike = !favourites.includes(currentShayari.id);
    toggleFavourite(currentShayari.id);
    showToast(willLike ? "Saved to favourites" : "Removed from favourites");
  }, [currentShayari, favourites, showToast, toggleFavourite]);

  // Desktop / tablet keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (settingsOpen || favouritesOpen) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === "ArrowRight") {
        e.preventDefault();
        shuffleShayari();
      } else if (e.key === " ") {
        if (target?.tagName === "BUTTON") return;
        e.preventDefault();
        shuffleShayari();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrevious();
      } else if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        handleToggleLike();
      } else if (e.key === "c" || e.key === "C") {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        handleCopyCurrent();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    favouritesOpen,
    handleCopyCurrent,
    handlePrevious,
    handleToggleLike,
    settingsOpen,
    shuffleShayari,
  ]);

  const favouriteShayaris = useMemo(
    () =>
      favourites
        .map((id) => shayariList.find((s) => s.id === id))
        .filter((s): s is (typeof shayariList)[number] => Boolean(s)),
    [favourites]
  );

  const isLiked = currentShayari ? favourites.includes(currentShayari.id) : false;
  const totalCount = shayariList.length;
  const progressRatio = totalCount > 0 ? ((currentIdx + 1) / totalCount) * 100 : 0;

  return (
    <div className="relative flex min-h-[100dvh] flex-col justify-between bg-[var(--bg-desk)] text-[var(--ink-primary)] theme-transition">
      <FloatingPetals enabled={particlesEnabled} />
      <Toast message={toastMessage} />

      <Header
        favouritesCount={favourites.length}
        onOpenFavourites={() => setFavouritesOpen(true)}
        onToggleSettings={() => setSettingsOpen((prev) => !prev)}
        settingsOpen={settingsOpen}
      />

      <AppearancePopover
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        fontStep={fontStep}
        onUpdateFontStep={updateFontStep}
        fontStyle={fontStyle}
        onSelectFontStyle={setFontStyle}
        paperStyle={paperStyle}
        onSelectPaperStyle={setPaperStyle}
        particlesEnabled={particlesEnabled}
        onToggleParticles={toggleParticles}
      />

      <FavouritesDrawer
        open={favouritesOpen}
        onClose={() => setFavouritesOpen(false)}
        favourites={favouriteShayaris}
        onSelectShayari={handleSelectFromFavourites}
        onRemoveFavourite={toggleFavourite}
        onCopyShayari={copyText}
      />

      {/* Main Reading Canvas */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
        <div className="w-full max-w-[640px]">
          {totalCount === 0 ? (
            <ShayariEmptyState onReset={() => window.location.reload()} />
          ) : shuffledIndices.length === 0 || !currentShayari ? (
            <ShayariCardSkeleton />
          ) : (
            <ShayariCard
              ref={cardRef}
              id={currentShayari.id}
              text={currentShayari.text}
              direction={direction}
              fontStep={fontStep}
              fontStyle={fontStyle}
              paperStyle={paperStyle}
              indexLabel={`${currentIdx + 1} / ${totalCount}`}
              onNext={shuffleShayari}
              onPrev={handlePrevious}
              canGoPrev={history.length > 0}
            />
          )}

          {/* Reading progress hairline */}
          {totalCount > 0 && shuffledIndices.length > 0 && (
            <div
              className="mx-auto mt-5 flex max-w-[640px] items-center gap-3 px-2"
              aria-hidden="true"
            >
              <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-[var(--border-paper)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>
              <span className="text-[11px] font-medium tabular-nums text-[var(--ink-muted)]">
                {currentIdx + 1} of {totalCount}
              </span>
            </div>
          )}

          {/* Desktop Action Bar & Keyboard Hints */}
          <div className="mt-6 hidden sm:block">
            <ActionBar
              canGoPrev={history.length > 0}
              isLiked={isLiked}
              justCopied={justCopied}
              isExporting={isExporting}
              onPrev={handlePrevious}
              onNext={shuffleShayari}
              onToggleLike={handleToggleLike}
              onCopy={handleCopyCurrent}
              onShare={handleShareCurrent}
              onDownloadImage={handleDownloadImage}
            />
            <p className="mt-3 text-center text-[11px] tracking-wide text-[var(--ink-muted)]">
              Shortcuts: <kbd className="rounded border border-[var(--border-paper)] px-1.5 py-0.5 font-sans">←</kbd>{" "}
              <kbd className="rounded border border-[var(--border-paper)] px-1.5 py-0.5 font-sans">→</kbd>{" "}
              or <kbd className="rounded border border-[var(--border-paper)] px-1.5 py-0.5 font-sans">Space</kbd>{" "}
              navigate · <kbd className="rounded border border-[var(--border-paper)] px-1.5 py-0.5 font-sans">L</kbd>{" "}
              like · <kbd className="rounded border border-[var(--border-paper)] px-1.5 py-0.5 font-sans">C</kbd>{" "}
              copy
            </p>
          </div>

          <InstallPrompt />
        </div>
      </main>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="sm:hidden">
        <ActionBar
          canGoPrev={history.length > 0}
          isLiked={isLiked}
          justCopied={justCopied}
          isExporting={isExporting}
          onPrev={handlePrevious}
          onNext={shuffleShayari}
          onToggleLike={handleToggleLike}
          onCopy={handleCopyCurrent}
          onShare={handleShareCurrent}
          onDownloadImage={handleDownloadImage}
        />
      </div>
    </div>
  );
}
