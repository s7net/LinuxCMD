import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  CategorySchema,
  CommandSchema,
  ScenarioSchema,
  TipsFileSchema,
  type CategoryDoc,
  type CommandDoc,
  type ScenarioDoc,
  type TipDoc,
} from "@/types/schema";

const DATA_ROOT = path.join(process.cwd(), "src", "data");

let cachedCategories: CategoryDoc[] | null = null;
let cachedCommands: CommandDoc[] | null = null;
let cachedTips: TipDoc[] | null = null;
let cachedScenarios: ScenarioDoc[] | null = null;

function loadJsonDir<T>(subDir: string, schema: z.ZodType<T, z.ZodTypeDef, unknown>): T[] {
  const dirPath = path.join(DATA_ROOT, subDir);
  if (!fs.existsSync(dirPath)) {
    return [];
  }

  const files = fs
    .readdirSync(dirPath)
    .filter((entry) => entry.endsWith(".json"))
    .sort();

  return files.map((fileName) => {
    const filePath = path.join(dirPath, fileName);
    const raw = fs.readFileSync(filePath, "utf-8");
    const parsed: unknown = JSON.parse(raw);
    return schema.parse(parsed);
  });
}

export function getAllCategories(): CategoryDoc[] {
  if (!cachedCategories) {
    cachedCategories = loadJsonDir("categories", CategorySchema).sort(
      (a, b) => a.order - b.order
    );
  }
  return cachedCategories;
}

export function getCategoryBySlug(slug: string): CategoryDoc | undefined {
  return getAllCategories().find((cat) => cat.slug === slug);
}

export function getAllCommands(): CommandDoc[] {
  if (!cachedCommands) {
    cachedCommands = loadJsonDir("commands", CommandSchema).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }
  return cachedCommands;
}

export function getCommandByName(name: string): CommandDoc | undefined {
  const normalized = name.toLowerCase();
  return getAllCommands().find((cmd) => cmd.name.toLowerCase() === normalized);
}

export function getCommandsByCategory(categorySlug: string): CommandDoc[] {
  return getAllCommands().filter((cmd) =>
    cmd.categorySlugs.includes(categorySlug)
  );
}

export function getAllTips(): TipDoc[] {
  if (!cachedTips) {
    const tipFiles = loadJsonDir("tips", TipsFileSchema);
    cachedTips = tipFiles.flat();
  }
  return cachedTips;
}

export function getAllScenarios(): ScenarioDoc[] {
  if (!cachedScenarios) {
    cachedScenarios = loadJsonDir("scenarios", ScenarioSchema).sort((a, b) =>
      a.id.localeCompare(b.id)
    );
  }
  return cachedScenarios;
}

export function getScenarioById(id: string): ScenarioDoc | undefined {
  return getAllScenarios().find((scenario) => scenario.id === id);
}
