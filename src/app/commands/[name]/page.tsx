import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllCommands, getCommandByName } from "@/lib/data-loader";
import { CommandDetailClient } from "@/components/commands/CommandDetailClient";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildCanonical,
  buildRouteMetadata,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ name: string }>;
}

export function generateStaticParams() {
  return getAllCommands().map((cmd) => ({ name: cmd.name }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  const command = getCommandByName(name);
  if (!command) return { title: "دستور پیدا نشد" };
  return buildRouteMetadata({
    title: `دستور ${command.name}`,
    description: `${command.tldrFa} — آموزش فارسی دستور ${command.name} با فلگ‌ها و مثال‌های کالبدشکافی‌شده.`,
    path: `/commands/${command.name}`,
    keywords: [command.name, `دستور ${command.name}`, ...command.keywords],
    type: "article",
  });
}

export default async function CommandDetailPage({ params }: PageProps) {
  const { name } = await params;
  const command = getCommandByName(name);
  if (!command) notFound();

  const allCommands = getAllCommands();
  const path = `/commands/${command.name}`;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "خانه", path: "/" },
      { name: "دستورات", path: "/commands" },
      { name: `دستور ${command.name}`, path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: `آموزش دستور ${command.name} در لینوکس`,
      description: command.tldrFa,
      inLanguage: "fa-IR",
      keywords: command.keywords.join(", "),
      url: buildCanonical(path),
    },
  ];

  return (
    <div className="mx-auto max-w-[1100px] space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd data={jsonLd} />
      <Breadcrumb
        items={[
          { label: "دستورات", href: "/commands" },
          { label: command.name },
        ]}
      />

      <CommandDetailClient command={command} allCommands={allCommands} />
    </div>
  );
}
