import type { Metadata } from "next";
import { HTTP_STATUS_SPECS } from "@/lib/http-statuses";
import { StatusErrorPage } from "@/components/layout/StatusErrorPage";

export const metadata: Metadata = {
  title: "404 — صفحه پیدا نشد",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return <StatusErrorPage spec={HTTP_STATUS_SPECS["404"]!} />;
}
