import type { MetadataRoute } from "next";
import {
  getAllCategories,
  getAllCommands,
  getAllScenarios,
} from "@/lib/data-loader";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", priority: 1, freq: "weekly" as const },
    { path: "/basics", priority: 0.9, freq: "weekly" as const },
    { path: "/commands", priority: 0.9, freq: "weekly" as const },
    { path: "/learn", priority: 0.9, freq: "weekly" as const },
    { path: "/playground", priority: 0.85, freq: "weekly" as const },
    { path: "/tools", priority: 0.85, freq: "monthly" as const },
    { path: "/tips", priority: 0.8, freq: "monthly" as const },
  ].map(({ path, priority, freq }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency: freq,
    priority,
  }));

  const categoryRoutes: MetadataRoute.Sitemap = getAllCategories().map(
    (cat) => ({
      url: `${SITE_URL}/basics/${cat.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    })
  );

  const commandRoutes: MetadataRoute.Sitemap = getAllCommands().map((cmd) => ({
    url: `${SITE_URL}/commands/${cmd.name}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const scenarioRoutes: MetadataRoute.Sitemap = getAllScenarios().map((sc) => ({
    url: `${SITE_URL}/learn/${sc.id}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...commandRoutes,
    ...scenarioRoutes,
  ];
}
