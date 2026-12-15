import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* 1. Visual Command Anatomy (Explainshell) Tokens                            */
/* -------------------------------------------------------------------------- */

export const TokenRoleSchema = z.enum([
  "command",
  "subcommand",
  "flag",
  "argument",
  "operator",
  "sudo",
]);

export type TokenRole = z.infer<typeof TokenRoleSchema>;

export const CommandTokenSchema = z.object({
  part: z.string().min(1),
  role: TokenRoleSchema,
  titleFa: z.string().min(1),
  explanationFa: z.string().min(1),
});

export type CommandToken = z.infer<typeof CommandTokenSchema>;

/* -------------------------------------------------------------------------- */
/* 2. Command Reference Schema                                                */
/* -------------------------------------------------------------------------- */

export const CommandFlagSchema = z.object({
  flag: z.string().min(1),
  argHint: z.string().min(1).optional(),
  descriptionFa: z.string().min(1),
  isCommon: z.boolean().default(false),
});

export type CommandFlag = z.infer<typeof CommandFlagSchema>;

export const CommandExampleSchema = z.object({
  id: z.string().min(1),
  titleFa: z.string().min(1),
  scenarioFa: z.string().min(1),
  code: z.string().min(1),
  outputSample: z.string().optional(),
  tokens: z.array(CommandTokenSchema).min(1),
  tryInPlaygroundCmd: z.string().min(1).optional(),
});

export type CommandExample = z.infer<typeof CommandExampleSchema>;

export const DangerLevelSchema = z.enum(["safe", "caution", "dangerous"]);
export type DangerLevel = z.infer<typeof DangerLevelSchema>;

export const CommandSchema = z.object({
  name: z.string().min(1),
  categorySlugs: z.array(z.string().min(1)).min(1),
  tldrFa: z.string().min(1),
  descriptionFa: z.string().min(1),
  syntax: z.string().min(1),
  dangerLevel: DangerLevelSchema,
  dangerNoteFa: z.string().min(1).optional(),
  keywords: z.array(z.string().min(1)).min(1),
  flags: z.array(CommandFlagSchema),
  examples: z.array(CommandExampleSchema).min(2),
  relatedCommands: z.array(z.string().min(1)),
});

export type CommandDoc = z.infer<typeof CommandSchema>;

/* -------------------------------------------------------------------------- */
/* 3. Basics Categories Schema                                                */
/* -------------------------------------------------------------------------- */

export const DifficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
export type Difficulty = z.infer<typeof DifficultySchema>;

export const CategorySectionItemSchema = z.object({
  titleFa: z.string().min(1),
  command: z.string().min(1),
  explanationFa: z.string().min(1),
  tokens: z.array(CommandTokenSchema).min(1).optional(),
});

export type CategorySectionItem = z.infer<typeof CategorySectionItemSchema>;

export const CategorySectionSchema = z.object({
  headingFa: z.string().min(1),
  tipFa: z.string().min(1).optional(),
  items: z.array(CategorySectionItemSchema).min(1),
});

export type CategorySection = z.infer<typeof CategorySectionSchema>;

export const CategorySchema = z.object({
  slug: z.string().min(1),
  titleFa: z.string().min(1),
  titleEn: z.string().min(1),
  icon: z.string().min(1),
  order: z.number().int().positive(),
  summaryFa: z.string().min(1),
  difficulty: DifficultySchema,
  sections: z.array(CategorySectionSchema).min(1),
});

export type CategoryDoc = z.infer<typeof CategorySchema>;

/* -------------------------------------------------------------------------- */
/* 4. Terminal Tips Schema                                                    */
/* -------------------------------------------------------------------------- */

export const TipSchema = z.object({
  id: z.string().min(1),
  titleFa: z.string().min(1),
  categoryFa: z.string().min(1),
  descriptionFa: z.string().min(1),
  codeSnippet: z.string().min(1).optional(),
  keyboardShortcut: z.string().min(1).optional(),
  tokens: z.array(CommandTokenSchema).min(1).optional(),
});

export type TipDoc = z.infer<typeof TipSchema>;

export const TipsFileSchema = z.array(TipSchema).min(1);

/* -------------------------------------------------------------------------- */
/* 5. Interactive Terminal Scenarios & VFS Schema                             */
/* -------------------------------------------------------------------------- */

export interface VfsNode {
  type: "file" | "dir";
  content?: string;
  permissions?: string;
  children?: Record<string, VfsNode>;
}

export const VfsNodeSchema: z.ZodType<VfsNode> = z.lazy(() =>
  z.object({
    type: z.enum(["file", "dir"]),
    content: z.string().optional(),
    permissions: z.string().min(9).max(9).optional(),
    children: z.record(z.string(), VfsNodeSchema).optional(),
  })
);

export const MissionCheckTypeSchema = z.enum([
  "cwd_equals",
  "path_exists",
  "path_not_exists",
  "file_contains",
  "permission_equals",
  "command_matches",
  "stdout_contains",
]);

export type MissionCheckType = z.infer<typeof MissionCheckTypeSchema>;

export const MissionCheckSchema = z.object({
  type: MissionCheckTypeSchema,
  target: z.string().min(1),
  expectedValue: z.string().optional(),
});

export type MissionCheck = z.infer<typeof MissionCheckSchema>;

export const ScenarioStepSchema = z.object({
  stepNumber: z.number().int().positive(),
  titleFa: z.string().min(1),
  lessonFa: z.string().min(1),
  taskFa: z.string().min(1),
  hintsFa: z.array(z.string().min(1)).min(1),
  solutionCommand: z.string().min(1),
  checks: z.array(MissionCheckSchema).min(1),
  successMessageFa: z.string().min(1),
});

export type ScenarioStep = z.infer<typeof ScenarioStepSchema>;

export const ScenarioSchema = z.object({
  id: z.string().min(1),
  titleFa: z.string().min(1),
  descriptionFa: z.string().min(1),
  difficulty: DifficultySchema,
  estimatedMinutes: z.number().int().positive(),
  xpReward: z.number().int().positive(),
  taughtCommands: z.array(z.string().min(1)).min(1),
  initialCwd: z.string().min(1).default("/home/student"),
  initialVfs: VfsNodeSchema,
  steps: z.array(ScenarioStepSchema).min(3),
});

export type ScenarioDoc = z.infer<typeof ScenarioSchema>;
