import Fuse from "fuse.js";
import type {
  CategoryDoc,
  CommandDoc,
  ScenarioDoc,
  TipDoc,
} from "@/types/schema";

export type SearchItemKind = "command" | "category" | "scenario" | "tip";

export interface SearchItem {
  id: string;
  kind: SearchItemKind;
  title: string;
  subtitle: string;
  href: string;
  keywords: string[];
  code?: string;
}

export function buildSearchItems(data: {
  commands: CommandDoc[];
  categories: CategoryDoc[];
  scenarios: ScenarioDoc[];
  tips: TipDoc[];
}): SearchItem[] {
  const items: SearchItem[] = [];

  for (const cmd of data.commands) {
    items.push({
      id: `cmd:${cmd.name}`,
      kind: "command",
      title: cmd.name,
      subtitle: cmd.tldrFa,
      href: `/commands/${cmd.name}`,
      keywords: [cmd.name, ...cmd.keywords, ...cmd.categorySlugs],
      code: cmd.syntax,
    });
  }

  for (const cat of data.categories) {
    items.push({
      id: `cat:${cat.slug}`,
      kind: "category",
      title: cat.titleFa,
      subtitle: cat.summaryFa,
      href: `/basics/${cat.slug}`,
      keywords: [cat.titleFa, cat.titleEn, cat.slug],
    });
  }

  for (const sc of data.scenarios) {
    items.push({
      id: `sc:${sc.id}`,
      kind: "scenario",
      title: sc.titleFa,
      subtitle: sc.descriptionFa,
      href: `/learn/${sc.id}`,
      keywords: [sc.titleFa, ...sc.taughtCommands, "ماموریت", "تمرین", "ترمینال"],
    });
  }

  for (const tip of data.tips) {
    items.push({
      id: `tip:${tip.id}`,
      kind: "tip",
      title: tip.titleFa,
      subtitle: tip.descriptionFa,
      href: `/tips#${tip.id}`,
      keywords: [
        tip.titleFa,
        tip.categoryFa,
        ...(tip.keyboardShortcut ? [tip.keyboardShortcut] : []),
        ...(tip.codeSnippet ? [tip.codeSnippet] : []),
      ],
      code: tip.keyboardShortcut ?? tip.codeSnippet,
    });
  }

  return items;
}

export function createSearchIndex(items: SearchItem[]): Fuse<SearchItem> {
  return new Fuse(items, {
    keys: [
      { name: "title", weight: 0.45 },
      { name: "keywords", weight: 0.35 },
      { name: "subtitle", weight: 0.2 },
    ],
    threshold: 0.38,
    ignoreLocation: true,
    minMatchCharLength: 1,
  });
}
