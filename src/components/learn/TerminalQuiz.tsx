"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Shuffle,
  XCircle,
} from "lucide-react";
import {
  QUIZ_CATEGORIES,
  QUIZ_QUESTIONS,
  type QuizCategoryId,
  type QuizQuestion,
} from "@/data/quiz-questions";
import type { Difficulty } from "@/types/schema";
import { useProgressStore } from "@/store/useProgressStore";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

type CategoryFilter = "all" | QuizCategoryId;
type DifficultyFilter = "all" | Difficulty;
type SessionSize = 10 | 20 | 0; // 0 = all matching

const DIFFICULTY_OPTIONS: { id: DifficultyFilter; labelFa: string }[] = [
  { id: "all", labelFa: "همه سطوح" },
  { id: "beginner", labelFa: "مبتدی" },
  { id: "intermediate", labelFa: "متوسط" },
  { id: "advanced", labelFa: "پیشرفته" },
];

const DIFFICULTY_BADGE: Record<Difficulty, string> = {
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
  if (total === 0) return "آماده شروع";
  const ratio = score / total;
  if (ratio >= 0.85) return "مهندس ارشد خط فرمان";
  if (ratio >= 0.65) return "کاربر مسلط لینوکس";
  if (ratio >= 0.4) return "در حال پیشرفت — ادامه بده!";
  return "شروع خوب — یک دور دیگر تمرین کن!";
}

export function TerminalQuiz() {
  const addXp = useProgressStore((s) => s.addXp);

  const [category, setCategory] = useState<CategoryFilter>("all");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");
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

  const matchingPool = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (category !== "all" && q.category !== category) return false;
      if (difficulty !== "all" && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [category, difficulty]);

  function startNewSession(
    nextCat: CategoryFilter,
    nextDiff: DifficultyFilter,
    nextSize: SessionSize,
    shouldShuffle: boolean
  ) {
    const pool = QUIZ_QUESTIONS.filter((q) => {
      if (nextCat !== "all" && q.category !== nextCat) return false;
      if (nextDiff !== "all" && q.difficulty !== nextDiff) return false;
      return true;
    });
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
    startNewSession(nextCat, difficulty, sessionSize, true);
  }

  function handleDifficultyChange(nextDiff: DifficultyFilter) {
    setDifficulty(nextDiff);
    startNewSession(category, nextDiff, sessionSize, true);
  }

  function handleSessionSizeChange(nextSize: SessionSize) {
    setSessionSize(nextSize);
    startNewSession(category, difficulty, nextSize, true);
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

  function handleRestart() {
    startNewSession(category, difficulty, sessionSize, true);
  }

  const progressPercent =
    activeQuestions.length > 0
      ? Math.round(((index + (submitted ? 1 : 0)) / activeQuestions.length) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Compact Quiz Configuration Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {QUIZ_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryChange(cat.id)}
                  className={cn(
                    "focus-ring-geist h-7 cursor-pointer rounded-[2px] border px-2.5 text-[11px] transition-colors duration-150",
                    active
                      ? "border-fg bg-fg font-semibold text-canvas"
                      : "border-hairline bg-canvas-alt text-fg-secondary hover:border-line-strong hover:text-fg"
                  )}
                >
                  {cat.labelFa}
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-fg-muted tabular-nums">
            بانک سوال: {toFarsiDigits(QUIZ_QUESTIONS.length)} سوال
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
          <div className="flex flex-wrap items-center gap-1">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleDifficultyChange(opt.id)}
                className={cn(
                  "focus-ring-geist h-7 cursor-pointer rounded-[2px] px-2.5 text-[11px] transition-colors duration-150",
                  difficulty === opt.id
                    ? "bg-canvas-alt font-semibold text-fg ring-1 ring-line-strong"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {opt.labelFa}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-[11px]">
            <span className="text-fg-muted">تعداد:</span>
            {([10, 20, 0] as SessionSize[]).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => handleSessionSizeChange(size)}
                className={cn(
                  "focus-ring-geist h-7 cursor-pointer rounded-[2px] border px-2 text-[11px] tabular-nums transition-colors duration-150",
                  sessionSize === size
                    ? "border-fg bg-fg font-semibold text-canvas"
                    : "border-hairline bg-canvas-alt text-fg-secondary hover:text-fg"
                )}
              >
                {size === 0
                  ? `همه (${toFarsiDigits(matchingPool.length)})`
                  : `${toFarsiDigits(size)} سوال`}
              </button>
            ))}
            <button
              type="button"
              onClick={handleRestart}
              title="ترکیب تصادفی جدید"
              aria-label="ترکیب تصادفی جدید"
              className="focus-ring-geist inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[2px] border border-hairline bg-canvas-alt text-fg-secondary hover:border-fg hover:text-fg"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>

      {activeQuestions.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-surface p-8 text-center">
          <p className="text-sm font-semibold text-fg">
            سوالی با این ترکیب موضوع و سطح وجود ندارد.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setDifficulty("all");
              startNewSession("all", "all", 10, true);
            }}
            className="focus-ring-geist mt-4 inline-flex h-8 cursor-pointer items-center rounded-[2px] bg-fg px-4 text-xs font-semibold text-canvas"
          >
            نمایش همه سوالات
          </button>
        </div>
      ) : finished ? (
        <div className="space-y-6 rounded-xl border border-hairline bg-surface p-8 text-center">
          <div className="font-mono text-xs text-fg-muted">QUIZ COMPLETE</div>
          <div className="text-4xl font-black tabular-nums text-fg">
            {toFarsiDigits(score)} / {toFarsiDigits(activeQuestions.length)}
          </div>
          <p className="text-base font-semibold text-fg">
            {getRank(score, activeQuestions.length)}
          </p>
          <p className="text-xs text-fg-secondary">
            +{toFarsiDigits(score * 25)} امتیاز XP به پیشرفت شما اضافه شد.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="focus-ring-geist inline-flex h-10 cursor-pointer items-center gap-2 rounded-[2px] bg-fg px-5 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>دور جدید (سوالات تصادفی)</span>
            </button>
          </div>
        </div>
      ) : current ? (
        <div className="space-y-6 rounded-xl border border-hairline bg-surface p-6">
          {/* Progress Header */}
          <div className="space-y-2.5 border-b border-hairline pb-4">
            <div className="flex items-center justify-between text-xs text-fg-muted tabular-nums">
              <div className="flex items-center gap-2">
                <span>
                  سوال {toFarsiDigits(index + 1)} از{" "}
                  {toFarsiDigits(activeQuestions.length)}
                </span>
                <span className="rounded-[2px] border border-hairline bg-canvas-alt px-2 py-0.5 text-[10px] text-fg-secondary">
                  {DIFFICULTY_BADGE[current.difficulty]}
                </span>
              </div>
              <span>امتیاز فعلی: {toFarsiDigits(score)}</span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-raised">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-fg transition-[width] duration-200"
              />
            </div>
          </div>

          {/* Question Prompt */}
          <h2 className="text-base font-bold leading-[1.7] text-fg sm:text-lg">
            {renderBidiText(current.promptFa)}
          </h2>

          {/* Direct Terminal Input Option */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              evaluate(typed);
            }}
            dir="ltr"
            className="flex items-center gap-2 rounded-md border border-hairline bg-canvas-alt px-3.5 py-2.5 focus-within:border-fg"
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
              placeholder="دستور را تایپ کنید یا از گزینه‌های زیر انتخاب کنید..."
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-sm text-fg placeholder:font-sans placeholder:text-xs placeholder:text-fg-muted focus:outline-none"
            />
            {!submitted && (
              <button
                type="submit"
                dir="rtl"
                className="focus-ring-geist shrink-0 cursor-pointer rounded-[2px] bg-fg px-3 py-1 text-xs font-semibold text-canvas"
              >
                بررسی
              </button>
            )}
          </form>

          {/* Multiple Choice Options */}
          <div className="grid gap-2.5 sm:grid-cols-2">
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
                    "focus-ring-geist flex cursor-pointer items-center justify-between rounded-md border px-3.5 py-2.5 text-start text-xs transition-colors duration-150",
                    isPersianOption ? "font-sans leading-relaxed" : "font-mono",
                    !submitted &&
                      "border-hairline bg-canvas text-fg-secondary hover:border-hairline-strong hover:bg-canvas-alt hover:text-fg",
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
                      "border-hairline bg-canvas opacity-50"
                  )}
                >
                  <span>
                    {isPersianOption ? renderBidiText(option) : `$ ${option}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Instant Feedback */}
          {submitted && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-hairline bg-canvas-alt p-4">
              <div className="flex items-start gap-2.5">
                {submitted.correct ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fg" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                )}
                <div className="space-y-1 text-xs leading-[1.8]">
                  <p className="font-semibold text-fg">
                    {submitted.correct
                      ? "درست بود! (+۲۵ XP)"
                      : `پاسخ صحیح: ${current.correctAnswer}`}
                  </p>
                  <p className="text-fg-secondary">
                    {renderBidiText(current.explanationFa)}
                  </p>
                </div>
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
