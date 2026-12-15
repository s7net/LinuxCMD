"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const TICK_COUNT = 25; // 0 to 100 in clean intervals

export function ScrollRuler() {
  const pathname = usePathname();
  const [displayProgress, setDisplayProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);
  const [isMoving, setIsMoving] = useState(false);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let idleTimer = 0;

    function readTarget() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 80) {
        setScrollable(false);
        targetRef.current = 0;
        currentRef.current = 0;
        setDisplayProgress(0);
        return;
      }
      setScrollable(true);
      targetRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    }

    function animate() {
      const diff = targetRef.current - currentRef.current;
      if (prefersReduced || Math.abs(diff) < 0.0005) {
        currentRef.current = targetRef.current;
        setDisplayProgress(currentRef.current);
        rafId = 0;
        return;
      }
      currentRef.current += diff * 0.2;
      setDisplayProgress(currentRef.current);
      rafId = requestAnimationFrame(animate);
    }

    function onScroll() {
      readTarget();
      setIsMoving(true);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setIsMoving(false), 240);
      if (!rafId) {
        rafId = requestAnimationFrame(animate);
      }
    }

    readTarget();
    currentRef.current = targetRef.current;
    setDisplayProgress(targetRef.current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(idleTimer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  function handleRailClick(e: React.MouseEvent<HTMLDivElement>) {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    const ratio = Math.min(
      1,
      Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height))
    );
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: ratio * maxScroll, behavior: "smooth" });
  }

  if (!scrollable) return null;

  const pctFloat = displayProgress * 100;
  const pctInt = Math.round(pctFloat);
  const pctLabel = `${String(pctInt).padStart(3, "0")}%`;

  return (
    <aside
      aria-hidden="true"
      dir="ltr"
      className="fixed top-14 bottom-0 end-0 z-30 hidden w-14 select-none py-6 lg:block"
    >
      <div
        ref={railRef}
        onClick={handleRailClick}
        title="کلیک برای پرش به این بخش صفحه"
        className="relative h-full w-full cursor-pointer"
      >
        {/* Subtle Filled Progress Spine on Outer Edge */}
        <div className="pointer-events-none absolute top-0 bottom-0 end-0 w-[1.5px] bg-hairline/50" />
        <div
          style={{ height: `${pctFloat}%` }}
          className="pointer-events-none absolute top-0 end-0 w-[1.5px] bg-fg/70"
        />

        {/* Magnetic Proximity-Wave Ticks */}
        {Array.from({ length: TICK_COUNT }).map((_, i) => {
          const pos = (i / (TICK_COUNT - 1)) * 100;
          const isMajor = i % 6 === 0; // 0, 25, 50, 75, 100
          const tickVal = Math.round(pos);

          // Gaussian proximity wave relative to current scroll position
          const dist = Math.abs(pos - pctFloat);
          const wave = Math.exp(-(dist * dist) / 55); // 0..1 peak right at cursor
          const widthPx = (isMajor ? 14 : 7) + wave * 12;
          const opacity = (isMajor ? 0.45 : 0.25) + wave * 0.55;

          return (
            <div
              key={i}
              style={{ top: `${pos}%` }}
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-end gap-1.5 pe-0.5"
            >
              {isMajor && (
                <span
                  style={{ opacity: Math.min(1, 0.35 + wave * 0.65) }}
                  className="font-mono text-[9px] tabular-nums text-fg-muted"
                >
                  {tickVal}
                </span>
              )}
              <span
                style={{
                  width: `${widthPx}px`,
                  opacity,
                }}
                className="h-[1.5px] bg-fg transition-opacity duration-75"
              />
            </div>
          );
        })}

        {/* Live Spring-Lerped Laser Indicator + Percentage Readout */}
        <div
          style={{ top: `${pctFloat}%` }}
          className="pointer-events-none absolute inset-x-0 -translate-y-1/2"
        >
          <div
            className={
              isMoving
                ? "h-[2px] w-full bg-fg shadow-[0_0_12px_2px_color-mix(in_srgb,var(--text-primary)_50%,transparent)] transition-shadow duration-150"
                : "h-[1.5px] w-full bg-fg shadow-[0_0_6px_color-mix(in_srgb,var(--text-primary)_25%,transparent)] transition-shadow duration-300"
            }
          />
          <div className="mt-1 pe-1.5 text-end font-mono text-[10px] font-semibold tabular-nums text-fg">
            {pctLabel}
          </div>
        </div>
      </div>
    </aside>
  );
}
