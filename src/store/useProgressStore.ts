"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { z } from "zod";
import { scheduleBackgroundGistSync } from "@/lib/github-gist-sync";

const ProgressSnapshotSchema = z.object({
  version: z.literal(1),
  xp: z.number().int().min(0),
  bookmarkedCommands: z.array(z.string()),
  bookmarkedCategories: z.array(z.string()).default([]),
  learnedCommands: z.array(z.string()),
  completedSteps: z.record(z.string(), z.array(z.number().int().positive())),
  completedScenarios: z.array(z.string()),
  lastVisitedScenarioId: z.string().nullable().optional(),
});

export type ProgressSnapshot = z.infer<typeof ProgressSnapshotSchema>;

export interface ProgressState {
  xp: number;
  bookmarkedCommands: string[];
  bookmarkedCategories: string[];
  learnedCommands: string[];
  completedSteps: Record<string, number[]>;
  completedScenarios: string[];
  lastVisitedScenarioId: string | null;

  addXp: (amount: number) => void;
  toggleBookmark: (commandName: string) => void;
  toggleBookmarkedCategory: (slug: string) => void;
  toggleLearnedCommand: (commandName: string, xpReward?: number) => void;
  markStepCompleted: (scenarioId: string, stepNumber: number, xpReward?: number) => void;
  markScenarioCompleted: (scenarioId: string, xpReward?: number) => void;
  setLastVisitedScenario: (scenarioId: string) => void;
  resetProgress: () => void;
  exportProgress: () => string;
  importProgress: (rawJson: string) => { ok: true } | { ok: false; error: string };
}

const INITIAL_PROGRESS = {
  xp: 0,
  bookmarkedCommands: [] as string[],
  bookmarkedCategories: [] as string[],
  learnedCommands: [] as string[],
  completedSteps: {} as Record<string, number[]>,
  completedScenarios: [] as string[],
  lastVisitedScenarioId: null as string | null,
};

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      ...INITIAL_PROGRESS,

      addXp: (amount) => {
        if (amount <= 0) return;
        set((state) => ({ xp: state.xp + Math.round(amount) }));
      },

      toggleBookmark: (commandName) => {
        set((state) => {
          const exists = state.bookmarkedCommands.includes(commandName);
          return {
            bookmarkedCommands: exists
              ? state.bookmarkedCommands.filter((item) => item !== commandName)
              : [...state.bookmarkedCommands, commandName],
          };
        });
        scheduleBackgroundGistSync(() => get().exportProgress());
      },

      toggleBookmarkedCategory: (slug) => {
        set((state) => {
          const current = state.bookmarkedCategories ?? [];
          const exists = current.includes(slug);
          return {
            bookmarkedCategories: exists
              ? current.filter((item) => item !== slug)
              : [...current, slug],
          };
        });
        scheduleBackgroundGistSync(() => get().exportProgress());
      },

      toggleLearnedCommand: (commandName, xpReward = 15) => {
        set((state) => {
          const exists = state.learnedCommands.includes(commandName);
          if (exists) {
            return {
              learnedCommands: state.learnedCommands.filter((item) => item !== commandName),
            };
          }
          return {
            learnedCommands: [...state.learnedCommands, commandName],
            xp: state.xp + xpReward,
          };
        });
        scheduleBackgroundGistSync(() => get().exportProgress());
      },

      markStepCompleted: (scenarioId, stepNumber, xpReward = 20) => {
        set((state) => {
          const existingSteps = state.completedSteps[scenarioId] ?? [];
          if (existingSteps.includes(stepNumber)) {
            return state;
          }
          return {
            completedSteps: {
              ...state.completedSteps,
              [scenarioId]: [...existingSteps, stepNumber].sort((a, b) => a - b),
            },
            xp: state.xp + xpReward,
          };
        });
        scheduleBackgroundGistSync(() => get().exportProgress());
      },

      markScenarioCompleted: (scenarioId, xpReward = 50) => {
        set((state) => {
          if (state.completedScenarios.includes(scenarioId)) {
            return { lastVisitedScenarioId: scenarioId };
          }
          return {
            completedScenarios: [...state.completedScenarios, scenarioId],
            lastVisitedScenarioId: scenarioId,
            xp: state.xp + xpReward,
          };
        });
        scheduleBackgroundGistSync(() => get().exportProgress());
      },

      setLastVisitedScenario: (scenarioId) => {
        set((state) =>
          state.lastVisitedScenarioId === scenarioId
            ? state
            : { lastVisitedScenarioId: scenarioId }
        );
      },

      resetProgress: () => {
        set({ ...INITIAL_PROGRESS });
      },

      exportProgress: () => {
        const state = get();
        const snapshot: ProgressSnapshot = {
          version: 1,
          xp: state.xp,
          bookmarkedCommands: state.bookmarkedCommands,
          bookmarkedCategories: state.bookmarkedCategories ?? [],
          learnedCommands: state.learnedCommands,
          completedSteps: state.completedSteps,
          completedScenarios: state.completedScenarios,
          lastVisitedScenarioId: state.lastVisitedScenarioId,
        };
        return JSON.stringify(snapshot, null, 2);
      },

      importProgress: (rawJson) => {
        try {
          const parsedUnknown: unknown = JSON.parse(rawJson);
          const result = ProgressSnapshotSchema.safeParse(parsedUnknown);
          if (!result.success) {
            return {
              ok: false,
              error: "ساختار فایل پشتیبان معتبر نیست.",
            };
          }
          const data = result.data;
          set({
            xp: data.xp,
            bookmarkedCommands: data.bookmarkedCommands,
            bookmarkedCategories: data.bookmarkedCategories ?? [],
            learnedCommands: data.learnedCommands,
            completedSteps: data.completedSteps,
            completedScenarios: data.completedScenarios,
            lastVisitedScenarioId: data.lastVisitedScenarioId ?? null,
          });
          return { ok: true };
        } catch {
          return {
            ok: false,
            error: "فایل واردشده یک JSON معتبر نیست.",
          };
        }
      },
    }),
    {
      name: "linucmd-progress-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
