import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  "https://linuxcmd.runs7.ir";

export const SITE_NAME = "LinuxCMD";
export const SITE_DEFAULT_TITLE = "LinuxCMD | آموزش لینوکس";
export const SITE_DESCRIPTION =
  "مرجع تعاملی و فارسی آموزش دستورات لینوکس با کالبدشکافی بصری، ۳۰ دسته‌بندی کامل، ۷۰ مرجع دستور و ترمینال شبیه‌سازی‌شده در مرورگر.";

export function buildCanonical(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}

export function buildRouteMetadata(options: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: "website" | "article";
}): Metadata {
  const canonical = buildCanonical(options.path);
  const fullTitle = `${options.title} | ${SITE_NAME}`;

  return {
    title: options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: {
      canonical,
    },
    openGraph: {
      title: fullTitle,
      description: options.description,
      url: canonical,
      siteName: SITE_NAME,
      locale: "fa_IR",
      type: options.type ?? "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: buildCanonical(item.path),
    })),
  };
}
