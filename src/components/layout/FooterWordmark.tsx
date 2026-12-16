"use client";

import { useRef } from "react";

export function FooterWordmark() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLSpanElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const box = containerRef.current;
    const sheen = sheenRef.current;
    if (!box || !sheen) return;
    const rect = box.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    sheen.style.setProperty("--mx", `${x}px`);
    sheen.style.setProperty("--my", `${y}px`);
    sheen.style.opacity = "1";
  }

  function handlePointerLeave() {
    if (sheenRef.current) {
      sheenRef.current.style.opacity = "0";
    }
  }

  const wordmarkClasses =
    "block translate-y-[14%] whitespace-nowrap font-mono text-[clamp(3.75rem,16vw,13.5rem)] font-black leading-[1.02] tracking-[-0.06em]";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      dir="ltr"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.4) 72%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, rgba(0,0,0,0.94) 0%, rgba(0,0,0,0.4) 72%, transparent 100%)",
      }}
      className="relative flex w-full cursor-default select-none justify-center overflow-hidden pt-1"
    >
      {/* Subtle architectural base wordmark */}
      <span className={`${wordmarkClasses} text-fg/[0.08]`}>LinuxCMD</span>

      {/* Precision cursor-following metallic sheen overlay (0 React re-renders) */}
      <span
        ref={sheenRef}
        style={{
          opacity: 0,
          WebkitMaskImage:
            "radial-gradient(240px circle at var(--mx, -999px) var(--my, -999px), rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 78%)",
          maskImage:
            "radial-gradient(240px circle at var(--mx, -999px) var(--my, -999px), rgba(0,0,0,1) 0%, rgba(0,0,0,0.45) 45%, transparent 78%)",
        }}
        className={`${wordmarkClasses} pointer-events-none absolute inset-x-0 top-1 text-center text-fg/55 transition-opacity duration-300 ease-out`}
      >
        LinuxCMD
      </span>
    </div>
  );
}
