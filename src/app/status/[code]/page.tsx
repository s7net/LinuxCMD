import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  HTTP_STATUS_SPECS,
  SUPPORTED_STATUS_CODES,
} from "@/lib/http-statuses";
import { StatusErrorPage } from "@/components/layout/StatusErrorPage";

interface PageProps {
  params: Promise<{ code: string }>;
}

export function generateStaticParams() {
  return SUPPORTED_STATUS_CODES.map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { code } = await params;
  const spec = HTTP_STATUS_SPECS[code];
  if (!spec) return { title: "404 — صفحه پیدا نشد" };
  return {
    title: `${spec.code} — ${spec.titleFa}`,
    description: spec.descriptionFa,
    robots: { index: false, follow: false },
  };
}

export default async function StatusCodePage({ params }: PageProps) {
  const { code } = await params;
  const spec = HTTP_STATUS_SPECS[code];
  if (!spec) notFound();

  return <StatusErrorPage spec={spec} showStatusSwitcher />;
}
