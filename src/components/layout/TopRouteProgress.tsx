"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function TopRouteProgress() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const [barKey, setBarKey] = useState(0);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setBarKey((k) => k + 1);
  }, [pathname]);

  if (barKey === 0) return null;

  return (
    <div
      key={barKey}
      aria-hidden="true"
      className="animate-route-bar pointer-events-none fixed top-14 inset-x-0 z-50 h-[2px] origin-right bg-fg"
    />
  );
}
