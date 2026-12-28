"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, RotateCcw, X } from "lucide-react";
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
type SessionSize = 5 | 10 | 20 | 0;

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

  const [started, setStarted] = useState(false);
  const [mistakes, setMistakes] = useState<QuizQuestion[]>([]);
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

    setStarted(true);
    setMistakes([]);
    setActiveQuestions(sliced);
    setIndex(0);
    setScore(0);
    setTyped("");
    setSubmitted(null);
    setFinished(false);
  }

  const current = activeQuestions[index];
  const prompt = useRef<HTMLHeadingElement>(null);
  const advance = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!started || finished) return;
    const target = submitted ? advance.current : prompt.current;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest" });
  }, [started, finished, index, submitted]);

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
    } else {
      setMistakes(list => [...list, current]);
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

  const available = QUIZ_QUESTIONS.filter(q => category === "all" || q.category === category).length;
  if (!started) return (
    <section className="space-y-7 rounded-2xl border border-hairline bg-surface p-5 sm:p-8">
      <div className="space-y-2">
        <h2 className="text-xl font-bold">برای تمرین آماده‌ای؟</h2>
        <p className="text-sm leading-7 text-fg-secondary">بدون محدودیت زمان، دستور را تایپ کن یا یکی از گزینه‌ها را انتخاب کن. بعد از هر پاسخ، دلیلش را می‌بینی.</p>
      </div>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">موضوع آزمون</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {QUIZ_CATEGORIES.map(cat => (
            <button key={cat.id} aria-pressed={category === cat.id} onClick={() => setCategory(cat.id)}
              className="focus-ring-geist cursor-pointer rounded-xl border border-hairline p-3 text-sm hover:bg-raised aria-pressed:border-emerald-500 aria-pressed:bg-emerald-500/10">
              {cat.labelFa}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">تعداد سؤال</legend>
        <div className="flex flex-wrap gap-2">
          {([5,10,20,0] as const).filter(n => n < available).map(n => (
            <button key={n} onClick={() => setSessionSize(n)} aria-pressed={n === sessionSize || (n === 0 && sessionSize >= available)}
              className="focus-ring-geist min-h-11 cursor-pointer rounded-xl border border-hairline px-5 text-sm hover:bg-raised aria-pressed:border-emerald-500 aria-pressed:bg-emerald-500/10">
              {n ? toFarsiDigits(n) : "همه (" + toFarsiDigits(available) + ")"}
            </button>
          ))}
        </div>
      </fieldset>
      <button onClick={() => startSession(category, sessionSize, true)}
        className="focus-ring-geist flex min-h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-emerald-400 font-bold text-zinc-950 hover:bg-emerald-300">
        شروع آزمون <ArrowLeft size={18}/>
      </button>
    </section>
  );

  return (
    <div className="space-y-5 rounded-2xl border border-hairline bg-surface p-5 sm:p-8">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span>{QUIZ_CATEGORIES.find(c => c.id === category)?.labelFa}</span>
        <button className="focus-ring-geist cursor-pointer text-xs text-fg-secondary hover:text-fg" onClick={() => {
          if (finished || (!index && !submitted && !typed) || window.confirm("از آزمون خارج می‌شوی؟ پاسخ‌های این دور از دست می‌روند.")) setStarted(false);
        }}>{finished ? "انتخاب آزمون" : "خروج از آزمون"}</button>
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
          <p className="text-sm">دقت پاسخ‌ها {toFarsiDigits(Math.round(100 * score / activeQuestions.length))}٪</p>
          {mistakes.length > 0 && <div className="space-y-3 text-start">
            <h3 className="font-semibold">مرور پاسخ‌های اشتباه</h3>
            {mistakes.map(q => <details key={q.id} className="rounded-xl border border-hairline p-4 text-sm leading-7">
              <summary className="cursor-pointer">{renderBidiText(q.promptFa)}</summary>
              <p className="my-2 font-bold">{renderBidiText(q.correctAnswer)}</p>
              <p className="text-fg-secondary">{renderBidiText(q.explanationFa)}</p>
            </details>)}
          </div>}
          <GitHubSyncNudge
            compact
            messageFa="برای ذخیره امتیاز کوییز و همگام‌سازی بین دستگاه‌ها، با گیتهاب متصل شوید."
          />
          <div className="pt-2">
            <button
              type="button"
              onClick={() => startSession(category, sessionSize, true)}
              className="focus-ring-geist inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-fg px-5 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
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
              <span>{toFarsiDigits(score)} پاسخ درست</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-hairline">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
              />
            </div>
          </div>

          {/* Clean Question Prompt */}
          <h2 ref={prompt} tabIndex={-1} className="scroll-mt-32 outline-none text-base font-bold leading-[1.8] text-fg sm:text-lg">
            {renderBidiText(current.promptFa)}
          </h2>

          {/* Minimalist Terminal Input Line */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              evaluate(typed);
            }}
            dir="ltr"
            className="flex items-center gap-2.5 rounded-xl border border-hairline bg-canvas px-4 py-3 focus-within:border-emerald-500"
          >
            <span className="select-none font-mono text-sm text-fg-muted">
              $
            </span>
            <input
              type="text"
              dir="ltr"
              value={typed}
              aria-label="پاسخ شما"
              autoComplete="off"
              disabled={Boolean(submitted)}
              onChange={(e) => setTyped(e.target.value)}
              placeholder="پاسخت را اینجا بنویس…"
              spellCheck={false}
              className="min-w-0 flex-1 bg-transparent font-mono text-sm text-fg placeholder:font-sans placeholder:text-xs placeholder:text-fg-muted focus:outline-none"
            />
            {!submitted && typed.trim().length > 0 && (
              <button
                type="submit"
                dir="rtl"
                className="focus-ring-geist shrink-0 cursor-pointer rounded-xl bg-fg px-3 py-1 text-xs font-semibold text-canvas"
              >
                بررسی
              </button>
            )}
          </form>

          {/* Clean Flat Option List */}
          <div className="grid gap-3 sm:grid-cols-2">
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
                    "focus-ring-geist flex w-full cursor-pointer items-center justify-between gap-3 min-h-12 min-w-0 rounded-xl border px-4 py-3 text-start text-sm [overflow-wrap:anywhere] transition-colors duration-150",
                    isPersianOption ? "font-sans leading-relaxed" : "font-mono",
                    !submitted &&
                      "border-hairline bg-surface text-fg-secondary hover:border-line-strong hover:text-fg",
                    submitted &&
                      isCorrectOption &&
                      "border-emerald-500 bg-emerald-500/10 font-semibold text-fg",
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
            <div role="status" className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-5">
              <div className="space-y-1 text-sm leading-[1.85]">
                <p className="font-bold text-fg">
                  {submitted.correct
                    ? "درست بود"
                    : <>پاسخ درست {renderBidiText(current.correctAnswer)}</>}
                </p>
                <p className="text-fg-secondary">
                  {renderBidiText(current.explanationFa)}
                </p>
              </div>

              <button
                type="button"
                ref={advance}
                onClick={handleNext}
                className="focus-ring-geist inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-fg px-4 text-xs font-bold text-canvas transition-opacity duration-150 hover:opacity-90"
              >
                <span>
                  {index + 1 >= activeQuestions.length
                    ? "مشاهده نتیجه"
                    : "سؤال بعدی"}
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
