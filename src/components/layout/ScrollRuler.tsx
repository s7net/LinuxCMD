"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const TICK_COUNT = 25; // 0 to 100

export function ScrollRuler() {
  const pathname = usePathname();
  const [scrollable, setScrollable] = useState(false);

  const railRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    let rafId = 0;

    function paint() {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 80) {
        setScrollable(false);
        return;
      }
      setScrollable(true);

      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const pctFloat = progress * 100;
      const rail = railRef.current;

      if (spineRef.current) {
        spineRef.current.style.transform = `scaleY(${progress})`;
      }

      if (indicatorRef.current && rail) {
        const y = progress * rail.clientHeight;
        indicatorRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      }

      if (labelRef.current) {
        labelRef.current.textContent = `${String(Math.round(pctFloat)).padStart(3, "0")}%`;
      }

      // Pure GPU scaleX + opacity magnetic wave — ZERO React re-renders!
      for (let i = 0; i < TICK_COUNT; i++) {
        const el = tickRefs.current[i];
        if (!el) continue;
        const pos = (i / (TICK_COUNT - 1)) * 100;
        const dist = Math.abs(pos - pctFloat);
        const wave = Math.exp(-(dist * dist) / 50);
        const isMajor = i % 6 === 0;
        const scale = 1 + wave * (isMajor ? 0.85 : 1.7);
        const opacity = (isMajor ? 0.45 : 0.25) + wave * 0.55;
        el.style.transform = `scaleX(${scale})`;
        el.style.opacity = String(opacity);
      }
    }

    function onScroll() {
      if (!rafId) {
        rafId = requestAnimationFrame(paint);
      }
    }

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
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

  return (
    <aside
      aria-hidden="true"
      dir="ltr"
      className={
        scrollable
          ? "fixed top-14 bottom-0 end-0 z-30 hidden w-14 select-none py-6 lg:block print:hidden"
          : "hidden"
      }
    >
      <div
        ref={railRef}
        onClick={handleRailClick}
        title="کلیک برای پرش به این بخش صفحه"
        className="relative h-full w-full cursor-pointer"
      >
        {/* GPU-Composited Filled Progress Spine */}
        <div className="pointer-events-none absolute top-0 bottom-0 end-0 w-[1.5px] bg-hairline/50" />
        <div
          ref={spineRef}
          style={{ transform: "scaleY(0)" }}
          className="pointer-events-none absolute inset-y-0 end-0 w-[1.5px] origin-top bg-fg/75 will-change-transform"
        />

        {/* GPU-Composited Magnetic Proximity Ticks */}
        {Array.from({ length: TICK_COUNT }).map((_, i) => {
          const pos = (i / (TICK_COUNT - 1)) * 100;
          const isMajor = i % 6 === 0;
          const tickVal = Math.round(pos);

          return (
            <div
              key={i}
              style={{ top: `${pos}%` }}
              className="pointer-events-none absolute inset-x-0 flex -translate-y-1/2 items-center justify-end gap-1.5 pe-0.5"
            >
              {isMajor && (
                <span className="font-mono text-[9px] tabular-nums text-fg-muted/50">
                  {tickVal}
                </span>
              )}
              <span
                ref={(el) => {
                  tickRefs.current[i] = el;
                }}
                className={
                  isMajor
                    ? "h-[1.5px] w-3.5 origin-right bg-fg opacity-45 will-change-transform"
                    : "h-[1.5px] w-2 origin-right bg-fg opacity-25 will-change-transform"
                }
              />
            </div>
          );
        })}

        {/* GPU-Composited Laser Indicator + Live Percentage */}
        <div
          ref={indicatorRef}
          style={{ transform: "translate3d(0, 0, 0)" }}
          className="pointer-events-none absolute top-0 inset-x-0 will-change-transform"
        >
          <div className="-mt-px h-[2px] w-full bg-fg shadow-[0_0_10px_color-mix(in_srgb,var(--text-primary)_40%,transparent)]" />
          <div
            ref={labelRef}
            className="mt-1 pe-1.5 text-end font-mono text-[10px] font-semibold tabular-nums text-fg"
          >
            000%
          </div>
        </div>
      </div>
    </aside>
  );
}
