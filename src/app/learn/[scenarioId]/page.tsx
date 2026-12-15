import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllCommands,
  getAllScenarios,
  getScenarioById,
} from "@/lib/data-loader";
import { ScenarioRunner } from "@/components/terminal/ScenarioRunner";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildBreadcrumbJsonLd,
  buildCanonical,
  buildRouteMetadata,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ scenarioId: string }>;
}

export function generateStaticParams() {
  return getAllScenarios().map((sc) => ({ scenarioId: sc.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { scenarioId } = await params;
  const scenario = getScenarioById(scenarioId);
  if (!scenario) return { title: "ماموریت پیدا نشد" };
  return buildRouteMetadata({
    title: scenario.titleFa,
    description: scenario.descriptionFa,
    path: `/learn/${scenario.id}`,
    keywords: ["آموزش لینوکس", "تمرین ترمینال", ...scenario.taughtCommands],
    type: "article",
  });
}

export default async function ScenarioPage({ params }: PageProps) {
  const { scenarioId } = await params;
  const scenario = getScenarioById(scenarioId);
  if (!scenario) notFound();

  const commandsDocs = getAllCommands();
  const path = `/learn/${scenario.id}`;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "خانه", path: "/" },
      { name: "شروع یادگیری", path: "/learn" },
      { name: scenario.titleFa, path },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: scenario.titleFa,
      description: scenario.descriptionFa,
      inLanguage: "fa-IR",
      educationalLevel: scenario.difficulty,
      timeRequired: `PT${scenario.estimatedMinutes}M`,
      url: buildCanonical(path),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={jsonLd} />
      <Breadcrumb
        items={[
          { label: "شروع یادگیری", href: "/learn" },
          { label: scenario.titleFa },
        ]}
      />

      <ScenarioRunner scenario={scenario} commandsDocs={commandsDocs} />
    </div>
  );
}
