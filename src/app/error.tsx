"use client";

import { useEffect } from "react";
import { HTTP_STATUS_SPECS } from "@/lib/http-statuses";
import { StatusErrorPage } from "@/components/layout/StatusErrorPage";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusErrorPage
      spec={HTTP_STATUS_SPECS["500"]!}
      onRetry={reset}
    />
  );
}
