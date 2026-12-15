"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const TICK_COUNT = 21; // 0, 5, 10, ..., 100

export function ScrollRuler() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  useEffect(() => {
    let rafId = 0;

    function update() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 80) {
        setScrollable(false);
        setProgress(0);
        return;
      }
      setScrollable(true);
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(pct);
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  if (!scrollable) return null;

  const pctInt = Math.round(progress * 100);
  const pctLabel = `${String(pctInt).padStart(3, "0")}%`;

  return (
    <aside
      aria-hidden="true"
      dir="ltr"
      className="pointer-events-none fixed top-14 bottom-0 end-0 z-30 hidden w-14 select-none py-6 xl:block"
    >
      <div className="relative h-full w-full">
        {/* Precision Ruler Ticks along the outer viewport edge */}
        {Array.from({ length: TICK_COUNT }).map((_, i) => {
          const pos = (i / (TICK_COUNT - 1)) * 100;
          const isMajor = i % 4 === 0; // 0, 20, 40, 60, 80, 100
          const tickVal = i * 5;
          return (
            <div
              key={i}
              style={{ top: `${pos}%` }}
              className="absolute inset-x-0 flex -translate-y-1/2 items-center justify-start gap-1.5"
            >
              <span
                className={
                  isMajor
                    ? "h-px w-3.5 bg-fg-muted/50"
                    : "h-px w-2 bg-hairline-strong/60"
                }
              />
              {isMajor && (
                <span className="font-mono text-[9px] tabular-nums text-fg-muted/60">
                  {tickVal}
                </span>
              )}
            </div>
          );
        })}

        {/* Live Scroll Tracking Line & Monospace Percentage Readout */}
        <div
          style={{ top: `${progress * 100}%` }}
          className="absolute inset-x-0 -translate-y-1/2 transition-[top] duration-75 ease-out"
        >
          <div className="h-[1.5px] w-full bg-fg shadow-[0_0_8px_rgba(255,255,255,0.25)]" />
          <div className="mt-1 ps-1 font-mono text-[10px] font-medium tabular-nums text-fg">
            {pctLabel}
          </div>
        </div>
      </div>
    </aside>
  );
}
