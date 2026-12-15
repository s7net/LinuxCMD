"use client";

import { useState } from "react";
import { ArrowLeft, Check, RotateCcw, Shuffle, X } from "lucide-react";
import {
  QUIZ_CATEGORIES,
  QUIZ_QUESTIONS,
  type QuizCategoryId,
  type QuizQuestion,
} from "@/data/quiz-questions";
import type { Difficulty } from "@/types/schema";
import { useProgressStore } from "@/store/useProgressStore";
import { GitHubSyncNudge } from "@/components/layout/GitHubSyncNudge";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

type CategoryFilter = "all" | QuizCategoryId;
type SessionSize = 10 | 20 | 0;

const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  beginner: "مبتدی",
  intermediate: "متوسط",
  advanced: "پیشرفته",
};

function shuffleQuestions(items: QuizQuestion[]): QuizQuestion[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

function getRank(score: number, total: number): string {
  if (total === 0) return "";
  const ratio = score / total;
  if (ratio >= 0.85) return "تسلط عالی بر خط فرمان";
  if (ratio >= 0.65) return "عملکرد خوب و قابل اتکا";
  return "شروع خوب — یک دور دیگر تمرین کن";
}

export function TerminalQuiz() {
  const addXp = useProgressStore((s) => s.addXp);

  const [category, setCategory] = useState<CategoryFilter>("all");
  const [sessionSize, setSessionSize] = useState<SessionSize>(10);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>(() =>
    QUIZ_QUESTIONS.slice(0, 10)
  );

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [typed, setTyped] = useState("");
  const [submitted, setSubmitted] = useState<{
    correct: boolean;
    chosen: string;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  function startSession(
    nextCat: CategoryFilter,
    nextSize: SessionSize,
    shouldShuffle: boolean
  ) {
    const pool =
      nextCat === "all"
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.category === nextCat);
    const ordered = shouldShuffle ? shuffleQuestions(pool) : pool;
    const sliced = nextSize === 0 ? ordered : ordered.slice(0, nextSize);

    setActiveQuestions(sliced);
    setIndex(0);
    setScore(0);
    setTyped("");
    setSubmitted(null);
    setFinished(false);
  }

  function handleCategoryChange(nextCat: CategoryFilter) {
    setCategory(nextCat);
    startSession(nextCat, sessionSize, true);
  }

  function cycleSessionSize() {
    const next: SessionSize =
      sessionSize === 10 ? 20 : sessionSize === 20 ? 0 : 10;
    setSessionSize(next);
    startSession(category, next, true);
  }

  const current = activeQuestions[index];

  function evaluate(answer: string) {
    if (submitted || !current) return;
    const clean = answer.trim();
    if (!clean) return;
    const isCorrect =
      clean === current.correctAnswer || current.acceptedPattern.test(clean);
    setSubmitted({ correct: isCorrect, chosen: clean });
    if (isCorrect) {
      setScore((s) => s + 1);
      addXp(25);
    }
  }

  function handleNext() {
    if (index + 1 >= activeQuestions.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setTyped("");
    setSubmitted(null);
  }

  const progressPercent =
    activeQuestions.length > 0
      ? Math.round(
          ((index + (submitted ? 1 : 0)) / activeQuestions.length) * 100
        )
      : 0;

  return (
    <div className="space-y-8">
      {/* Single Quiet Topic Strip (Zero boxed panels) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {QUIZ_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={cn(
                  "focus-ring-geist cursor-pointer text-xs transition-colors duration-150",
                  active
                    ? "font-bold text-fg underline decoration-fg decoration-2 underline-offset-8"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {cat.labelFa}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 text-xs text-fg-muted">
          <button
            type="button"
            onClick={cycleSessionSize}
            className="focus-ring-geist cursor-pointer tabular-nums hover:text-fg"
            title="تغییر تعداد سوالات هر دور"
          >
            {sessionSize === 0
              ? `همه (${toFarsiDigits(activeQuestions.length)})`
              : `${toFarsiDigits(sessionSize)} سوال`}
          </button>
          <button
            type="button"
            onClick={() => startSession(category, sessionSize, true)}
            aria-label="سوالات تصادفی جدید"
            title="سوالات تصادفی جدید"
            className="focus-ring-geist cursor-pointer text-fg-muted hover:text-fg"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Main Quiz Canvas */}
      {finished ? (
        <div className="space-y-6 border-t border-hairline pt-10 text-center">
          <div className="text-4xl font-black tabular-nums text-fg">
            {toFarsiDigits(score)} / {toFarsiDigits(activeQuestions.length)}
          </div>
          <div className="space-y-1">
            <p className="text-base font-bold text-fg">
              {getRank(score, activeQuestions.length)}
            </p>
            <p className="text-xs text-fg-muted">
              +{toFarsiDigits(score * 25)} امتیاز XP ثبت شد
            </p>
          </div>
          <GitHubSyncNudge
            compact
            messageFa="برای ذخیره امتیاز کوییز و همگام‌سازی بین دستگاه‌ها، با گیتهاب متصل شوید."
          />
          <div className="pt-2">
            <button
              type="button"
              onClick={() => startSession(category, sessionSize, true)}
              className="focus-ring-geist inline-flex h-9 cursor-pointer items-center gap-2 rounded-[2px] bg-fg px-5 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>دور جدید</span>
            </button>
          </div>
        </div>
      ) : current ? (
        <div className="space-y-6">
          {/* Thin hairline progress + counter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-fg-muted tabular-nums">
              <span>
                {toFarsiDigits(index + 1)} /{" "}
                {toFarsiDigits(activeQuestions.length)} ·{" "}
                {DIFFICULTY_LABEL[current.difficulty]}
              </span>
              <span>امتیاز: {toFarsiDigits(score)}</span>
            </div>
            <div className="h-px w-full bg-hairline">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-fg transition-[width] duration-200"
              />
            </div>
          </div>

          {/* Clean Question Prompt */}
          <h2 className="text-base font-bold leading-[1.8] text-fg sm:text-lg">
            {renderBidiText(current.promptFa)}
          </h2>

          {/* Minimalist Terminal Input Line */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              evaluate(typed);
            }}
            dir="ltr"
            className="flex items-center gap-2.5 border-b border-hairline pb-2.5 focus-within:border-fg"
          >
            <span className="select-none font-mono text-sm text-fg-muted">
              $
            </span>
            <input
              type="text"
              dir="ltr"
              value={typed}
              disabled={Boolean(submitted)}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="دستور را تایپ کنید یا از زیر انتخاب کنید..."
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-sm text-fg placeholder:font-sans placeholder:text-xs placeholder:text-fg-muted focus:outline-none"
            />
            {!submitted && typed.trim().length > 0 && (
              <button
                type="submit"
                dir="rtl"
                className="focus-ring-geist shrink-0 cursor-pointer rounded-[2px] bg-fg px-3 py-1 text-xs font-semibold text-canvas"
              >
                بررسی
              </button>
            )}
          </form>

          {/* Clean Flat Option List */}
          <div className="space-y-2">
            {current.options.map((option) => {
              const isCorrectOption = option === current.correctAnswer;
              const isChosen = submitted?.chosen === option;
              const isPersianOption = /[\u0600-\u06FF]/.test(option);

              return (
                <button
                  key={option}
                  type="button"
                  dir={isPersianOption ? "rtl" : "ltr"}
                  disabled={Boolean(submitted)}
                  onClick={() => evaluate(option)}
                  className={cn(
                    "focus-ring-geist flex w-full cursor-pointer items-center justify-between gap-3 rounded-[4px] border px-4 py-3 text-start text-xs transition-colors duration-150",
                    isPersianOption ? "font-sans leading-relaxed" : "font-mono",
                    !submitted &&
                      "border-hairline bg-surface text-fg-secondary hover:border-line-strong hover:text-fg",
                    submitted &&
                      isCorrectOption &&
                      "border-fg bg-fg font-semibold text-canvas",
                    submitted &&
                      isChosen &&
                      !isCorrectOption &&
                      "border-rose-500/60 bg-rose-500/10 text-rose-400",
                    submitted &&
                      !isCorrectOption &&
                      !isChosen &&
                      "border-hairline bg-transparent opacity-40"
                  )}
                >
                  <span>
                    {isPersianOption ? renderBidiText(option) : `$ ${option}`}
                  </span>
                  {submitted && isCorrectOption && (
                    <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  )}
                  {submitted && isChosen && !isCorrectOption && (
                    <X className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Calm Inline Feedback (No nested box) */}
          {submitted && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
              <div className="space-y-1 text-xs leading-[1.85]">
                <p className="font-bold text-fg">
                  {submitted.correct
                    ? "درست بود"
                    : `پاسخ صحیح: ${current.correctAnswer}`}
                </p>
                <p className="text-fg-secondary">
                  {renderBidiText(current.explanationFa)}
                </p>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="focus-ring-geist inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[2px] bg-fg px-4 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
              >
                <span>
                  {index + 1 >= activeQuestions.length
                    ? "مشاهده نتیجه"
                    : "سوال بعدی"}
                </span>
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
