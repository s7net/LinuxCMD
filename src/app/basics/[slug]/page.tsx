import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllCategories,
  getAllCommands,
  getCategoryBySlug,
} from "@/lib/data-loader";
import { PageHeader } from "@/components/basics/PageHeader";
import { CategoryDetailClient } from "@/components/basics/CategoryDetailClient";
import { PrintCheatsheetView } from "@/components/basics/PrintCheatsheetView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildCanonical,
  buildRouteMetadata,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllCategories().map((cat) => ({ slug: cat.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: "دسته‌بندی پیدا نشد" };
  return buildRouteMetadata({
    title: category.titleFa,
    description: category.summaryFa,
    path: `/basics/${category.slug}`,
    keywords: [category.titleFa, category.titleEn, "لینوکس", "دستورات لینوکس"],
    type: "article",
  });
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const commands = getAllCommands();
  const path = `/basics/${category.slug}`;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "خانه", path: "/" },
      { name: "موضوعات", path: "/basics" },
      { name: category.titleFa, path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: category.titleFa,
      alternateName: category.titleEn,
      description: category.summaryFa,
      inLanguage: "fa-IR",
      url: buildCanonical(path),
    },
  ];

  return (
    <div className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:p-0">
      <JsonLd data={jsonLd} />
      <div className="space-y-10 print:hidden">
        <PageHeader category={category} />
        <CategoryDetailClient category={category} commands={commands} />
      </div>
      <PrintCheatsheetView category={category} />
    </div>
  );
}
