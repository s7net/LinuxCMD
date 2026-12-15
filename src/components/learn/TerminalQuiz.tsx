"use client";

import { useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

interface QuizQuestion {
  id: string;
  promptFa: string;
  options: string[];
  correctAnswer: string;
  acceptedPattern: RegExp;
  explanationFa: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    promptFa: "برای دیدن تمام فایل‌ها (حتی فایل‌های مخفی مثل .env) همراه با جزئیات و مجوزها چه دستوری می‌زنید؟",
    options: ["ls -la", "ls -h", "dir -a", "cat -a"],
    correctAnswer: "ls -la",
    acceptedPattern: /^ls\s+(-la|-al|-a\s+-l|-l\s+-a)$/,
    explanationFa: "فلگ -l جزئیات و مجوزها و فلگ -a فایل‌های مخفی (نقطه‌دار) را نمایش می‌دهد.",
  },
  {
    id: "q2",
    promptFa: "چطور فقط ۱۰ خط آخر فایل لاگ app.log را مشاهده می‌کنید؟",
    options: ["head -n 10 app.log", "tail -n 10 app.log", "cat -10 app.log", "wc -l app.log"],
    correctAnswer: "tail -n 10 app.log",
    acceptedPattern: /^tail(\s+-n\s*10)?\s+app\.log$/,
    explanationFa: "دستور tail انتهای فایل را می‌خواند و با -n تعداد خطوط را مشخص می‌کنیم.",
  },
  {
    id: "q3",
    promptFa: "برای اینکه فایل deploy.sh قابل اجرا شود چه دستوری می‌زنید؟",
    options: ["chmod +x deploy.sh", "chown +x deploy.sh", "run deploy.sh", "chmod 600 deploy.sh"],
    correctAnswer: "chmod +x deploy.sh",
    acceptedPattern: /^chmod\s+(\+x|755|u\+x)\s+deploy\.sh$/,
    explanationFa: "دستور chmod +x مجوز اجرا (Execute) را به فایل اضافه می‌کند.",
  },
  {
    id: "q4",
    promptFa: "چطور تعداد خطوط شامل کلمه ERROR را در فایل server.log می‌شمارید؟",
    options: [
      `grep "ERROR" server.log | wc -l`,
      `find server.log -name ERROR`,
      `cat server.log > wc -l`,
      `ls -l server.log | grep ERROR`,
    ],
    correctAnswer: `grep "ERROR" server.log | wc -l`,
    acceptedPattern: /^grep\s+["']?ERROR["']?\s+server\.log\s*\|\s*wc\s+-l$/,
    explanationFa: "پایپ (|) خروجی فیلترشده grep را مستقیم به wc -l می‌فرستد تا تعداد خطوط را بشمارد.",
  },
  {
    id: "q5",
    promptFa: "کدام دستور تمام پورت‌های باز TCP/UDP سرور و برنامه مرتبط با هر پورت را نشان می‌دهد؟",
    options: ["sudo ss -tulnp", "ip route show", "ping -c 4", "df -h"],
    correctAnswer: "sudo ss -tulnp",
    acceptedPattern: /^(sudo\s+)?ss\s+-[tulnp]+$/,
    explanationFa: "دستور ss -tulnp جایگزین مدرن netstat است و پورت‌های در حال شنود را با PID نمایش می‌دهد.",
  },
  {
    id: "q6",
    promptFa: "برای استخراج فایل فشرده backup.tar.gz از کدام دستور استفاده می‌شود؟",
    options: ["tar -xzvf backup.tar.gz", "tar -czvf backup.tar.gz", "zip -x backup.tar.gz", "gzip -c backup.tar.gz"],
    correctAnswer: "tar -xzvf backup.tar.gz",
    acceptedPattern: /^tar\s+-[xzvf]+f\s+backup\.tar\.gz$/,
    explanationFa: "فلگ -x برای استخراج (Extract)، -z برای gzip، -v نمایش جزئیات و -f نام فایل است.",
  },
];

function getRank(score: number, total: number): string {
  const ratio = score / total;
  if (ratio >= 0.85) return "مهندس ارشد خط فرمان";
  if (ratio >= 0.6) return "کاربر مسلط لینوکس";
  return "در مسیر یادگیری — یک دور دیگر تمرین کن!";
}

export function TerminalQuiz() {
  const addXp = useProgressStore((s) => s.addXp);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [typed, setTyped] = useState("");
  const [submitted, setSubmitted] = useState<{
    correct: boolean;
    chosen: string;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  const current = QUESTIONS[index]!;

  function evaluate(answer: string) {
    if (submitted) return;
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
    if (index + 1 >= QUESTIONS.length) {
      setFinished(true);
      return;
    }
    setIndex((i) => i + 1);
    setTyped("");
    setSubmitted(null);
  }

  function handleRestart() {
    setIndex(0);
    setScore(0);
    setTyped("");
    setSubmitted(null);
    setFinished(false);
  }

  if (finished) {
    return (
      <div className="space-y-6 rounded-xl border border-hairline bg-surface p-8 text-center">
        <div className="font-mono text-xs text-fg-muted">QUIZ COMPLETE</div>
        <div className="text-4xl font-black tabular-nums text-fg">
          {toFarsiDigits(score)} / {toFarsiDigits(QUESTIONS.length)}
        </div>
        <p className="text-base font-semibold text-fg">
          {getRank(score, QUESTIONS.length)}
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
            <span>شروع مجدد کوییز</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-xl border border-hairline bg-surface p-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between border-b border-hairline pb-4 text-xs text-fg-muted tabular-nums">
        <span>
          سوال {toFarsiDigits(index + 1)} از {toFarsiDigits(QUESTIONS.length)}
        </span>
        <span>امتیاز فعلی: {toFarsiDigits(score)}</span>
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
        <span className="select-none font-mono text-sm text-fg-muted">$</span>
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
      <div dir="ltr" className="grid gap-2.5 sm:grid-cols-2">
        {current.options.map((option) => {
          const isCorrectOption = option === current.correctAnswer;
          const isChosen = submitted?.chosen === option;
          return (
            <button
              key={option}
              type="button"
              disabled={Boolean(submitted)}
              onClick={() => evaluate(option)}
              className={cn(
                "focus-ring-geist flex cursor-pointer items-center justify-between rounded-md border px-3.5 py-2.5 text-start font-mono text-xs transition-colors duration-150",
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
              <span>$ {option}</span>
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
              {index + 1 >= QUESTIONS.length ? "مشاهده نتیجه" : "سوال بعدی"}
            </span>
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}
    </div>
  );
}
