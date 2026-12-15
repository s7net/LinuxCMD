import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  CategorySchema,
  CommandSchema,
  ScenarioSchema,
  TipsFileSchema,
} from "../src/types/schema";

const DATA_ROOT = path.join(process.cwd(), "src", "data");

interface ValidationFailure {
  file: string;
  message: string;
}

function readJsonFiles(subDir: string): string[] {
  const dirPath = path.join(DATA_ROOT, subDir);
  if (!fs.existsSync(dirPath)) {
    return [];
  }
  return fs
    .readdirSync(dirPath)
    .filter((entry) => entry.endsWith(".json"))
    .sort()
    .map((entry) => path.join(dirPath, entry));
}

function formatZodError(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const fieldPath = issue.path.length > 0 ? issue.path.join(".") : "(root)";
      return `  - [${fieldPath}]: ${issue.message}`;
    })
    .join("\n");
}

function validateCollection<T>(
  label: string,
  subDir: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>,
  getUniqueKey: (parsed: T) => string,
  failures: ValidationFailure[]
): number {
  const files = readJsonFiles(subDir);
  const seenKeys = new Map<string, string>();
  let validCount = 0;

  for (const filePath of files) {
    const relativePath = path.relative(process.cwd(), filePath);
    let parsedJson: unknown;
    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      parsedJson = JSON.parse(raw);
    } catch (err) {
      failures.push({
        file: relativePath,
        message: `Invalid JSON syntax: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    const result = schema.safeParse(parsedJson);
    if (!result.success) {
      failures.push({
        file: relativePath,
        message: `Schema validation failed (${label}):\n${formatZodError(result.error)}`,
      });
      continue;
    }

    const uniqueKey = getUniqueKey(result.data);
    const previousFile = seenKeys.get(uniqueKey);
    if (previousFile) {
      failures.push({
        file: relativePath,
        message: `Duplicate ${label} key "${uniqueKey}" (already defined in ${previousFile})`,
      });
      continue;
    }
    seenKeys.set(uniqueKey, relativePath);
    validCount += 1;
  }

  return validCount;
}

function validateTips(failures: ValidationFailure[]): number {
  const files = readJsonFiles("tips");
  const seenIds = new Map<string, string>();
  let tipCount = 0;

  for (const filePath of files) {
    const relativePath = path.relative(process.cwd(), filePath);
    let parsedJson: unknown;
    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      parsedJson = JSON.parse(raw);
    } catch (err) {
      failures.push({
        file: relativePath,
        message: `Invalid JSON syntax: ${err instanceof Error ? err.message : String(err)}`,
      });
      continue;
    }

    const result = TipsFileSchema.safeParse(parsedJson);
    if (!result.success) {
      failures.push({
        file: relativePath,
        message: `Schema validation failed (tips):\n${formatZodError(result.error)}`,
      });
      continue;
    }

    for (const tip of result.data) {
      const previousFile = seenIds.get(tip.id);
      if (previousFile) {
        failures.push({
          file: relativePath,
          message: `Duplicate tip id "${tip.id}" (already defined in ${previousFile})`,
        });
      } else {
        seenIds.set(tip.id, relativePath);
        tipCount += 1;
      }
    }
  }

  return tipCount;
}

function main() {
  const failures: ValidationFailure[] = [];

  const categoryCount = validateCollection(
    "category",
    "categories",
    CategorySchema,
    (item) => item.slug,
    failures
  );

  const commandCount = validateCollection(
    "command",
    "commands",
    CommandSchema,
    (item) => item.name,
    failures
  );

  const scenarioCount = validateCollection(
    "scenario",
    "scenarios",
    ScenarioSchema,
    (item) => item.id,
    failures
  );

  const tipCount = validateTips(failures);

  if (failures.length > 0) {
    console.error(`\n❌ Data validation failed with ${failures.length} error(s):\n`);
    for (const failure of failures) {
      console.error(`File: ${failure.file}\n${failure.message}\n`);
    }
    process.exit(1);
  }

  console.log(
    `✅ All data files are valid! (${categoryCount} categories, ${commandCount} commands, ${tipCount} tips, ${scenarioCount} scenarios)`
  );
}

main();
