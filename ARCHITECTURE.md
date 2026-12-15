# معماری سیستم و قرارداد داده‌ها (ARCHITECTURE.md)

این سند نقشه فنی کامل پروژه **LinuCMD** است. تمام مدل‌های کدنویسی و تولید محتوا موظف‌اند دقیقاً طبق ساختار پوشه‌ها و اسکیماهای زیر عمل کنند تا بخش‌های مختلف بدون تداخل به هم متصل شوند.

---

## ۱. نمای کلی معماری (High-Level Architecture)

```
┌─────────────────────────────────────────────────────────────────────┐
│                     Next.js App Router (Static/SSG)                 │
├───────────────────┬─────────────────────────┬───────────────────────┤
│   بخش مرجع فارسی  │  کالبدشکاف بصری دستورات │  آزمایشگاه و ترمینال  │
│ (Basics/Cmd/Tips) │ (Command Anatomy UI)    │ (VFS + Mission Engine)│
└─────────┬─────────┴────────────┬────────────┴───────────┬───────────┘
          │                      │                        │
          ▼                      ▼                        ▼
┌─────────────────────────────────┐  ┌────────────────────────────────┐
│  لایه داده‌های استاتیک (JSON)    │  │ موتور شبیه‌ساز کلاینت‌ساید      │
│  + اعتبارسنجی Zod در زمان بیلد  │  │ - درخت فایل مجازی (VFS)        │
│  + ایندکس جستجوی Fuse.js        │  │ - پارسر خط لوله و دستور        │
└─────────────────────────────────┘  │ - ارزیاب مراحل سناریو (Judge)  │
                                     │ - ذخیره پیشرفت در LocalStorage │
                                     └────────────────────────────────┘
```

---

## ۲. ساختار پوشه‌های پروژه (Directory Structure)

```text
LinuCMD/
├── AGENTS.md                     # قوانین ثابت برای تمام مدل‌ها
├── ARCHITECTURE.md               # معماری، اسکیماها و مشخصات فنی (همین فایل)
├── WORKFLOW.md                   # راهنمای فازبندی اجرا و تقسیم کار بین مدل‌ها
├── TASKS.md                      # چک‌لیست زنده پیشرفت پروژه و گزارش تحویل
├── prompts/                      # پرامپت‌های آماده کپی‌پیست برای هر فاز
├── public/
│   └── fonts/                    # فونت‌های Vazirmatn و JetBrains Mono (در صورت لوکال بودن)
├── scripts/
│   └── validate-data.ts          # اسکریپت اعتبارسنجی تمام JSONها با Zod
└── src/
    ├── app/
    │   ├── layout.tsx            # لایه اصلی با dir="rtl" و بارگذاری فونت‌ها و Navbar
    │   ├── page.tsx              # صفحه اصلی: جستجوی سریع، ۳۰ دسته‌بندی، آزمایشگاه زنده
    │   ├── basics/
    │   │   ├── page.tsx          # لیست ۳۰ دسته‌بندی موضوعی (Basics)
    │   │   └── [slug]/page.tsx   # صفحه هر دسته‌بندی با کارت‌های تعاملی و کالبدشکاف
    │   ├── commands/
    │   │   ├── page.tsx          # فهرست الفبایی و جستجوی سریع تمام دستورات
    │   │   └── [name]/page.tsx   # صفحه اختصاصی هر دستور + فلگ‌ها + مثال‌های کالبدشکافی‌شده + تمرین
    │   ├── tips/
    │   │   └── page.tsx          # نکات طلایی، میانبرهای کیبورد و ترفندهای ترمینال
    │   ├── playground/
    │   │   └── page.tsx          # ترمینال آزاد + ابزار کالبدشکافی زنده هر دستور دلخواه کاربر
    │   └── learn/
    │       ├── page.tsx          # لیست سناریوها و ماموریت‌های آموزشی مرحله‌به‌مرحله
    │       └── [scenarioId]/page.tsx # محیط دوپنلی: پنل آموزش فارسی (راست) + ترمینال تعاملی (چپ)
    ├── components/
    │   ├── layout/               # Header, Footer, ThemeToggle, GlobalSearchModal (Cmd+K)
    │   ├── ui/                   # InlineCode, CopyButton, Badge, DifficultyTag, ProgressBar
    │   ├── anatomy/              # کامپوننت‌های کالبدشکافی بصری دستور (Explainshell فارسی)
    │   │   ├── CommandAnatomy.tsx
    │   │   ├── TokenBadge.tsx
    │   │   └── TokenDetailCard.tsx
    │   ├── terminal/             # کامپوننت‌های ترمینال شبیه‌سازی‌شده
    │   │   ├── TerminalWindow.tsx
    │   │   ├── TerminalOutput.tsx
    │   │   ├── FileTreePreview.tsx  # نمایش زنده درخت فایل مجازی کنار ترمینال برای درک بصری!
    │   │   └── MissionPanel.tsx
    │   └── cards/                # CategoryCard, CommandCard, TipCard
    ├── lib/
    │   ├── data-loader.ts        # توابع خواندن و کش کردن فایل‌های JSON در زمان بیلد
    │   ├── search-index.ts       # پیکربندی Fuse.js برای جستجوی دو زبانه (فارسی + انگلیسی)
    │   ├── parser/               # موتور Tokenizer و کالبدشکاف دستور در زمان اجرا
    │   │   ├── tokenize.ts       # تفکیک رشته دستور به command, flag, option, arg, pipe, redirect
    │   │   └── explain.ts        # تطبیق توکن‌ها با دیتابیس دستورات برای صفحه Playground
    │   └── vfs/                  # موتور فایل‌سیستم مجازی و اجرای دستورات شبیه‌سازی‌شده
    │       ├── vfs-core.ts       # ساختار درختی دایرکتوری‌ها، فایل‌ها، مجوزها (permissions) و مالکیت
    │       ├── shell-state.ts    # وضعیت شل: cwd، متغیرهای محیطی (env)، تاریخچه (history)، کاربر فعلی
    │       ├── executor.ts       # اجرای دستورات پایه و پشتیبانی از | (pipe)، > و >>
    │       ├── commands/         # پیاده‌سازی دستورات داخل شبیه‌ساز (ls, cd, pwd, mkdir, touch, rm, cp, mv, cat, grep, echo, chmod, head, tail, wc, find, clear, help, man)
    │       └── mission-judge.ts  # بررسی شرط موفقیت هر مرحله (بررسی خروجی، دستور یا وضعیت VFS)
    ├── store/
    │   └── useProgressStore.ts   # ذخیره بوکمارک‌ها، دستورات یادگرفته‌شده و مراحل تکمیل‌شده در localStorage
    ├── types/
    │   └── schema.ts             # منبع حقیقت (Single Source of Truth) تایپ‌ها و اسکیمای Zod
    └── data/
        ├── categories/           # ۳۰ فایل JSON برای دسته‌بندی‌های Basics (یا گروه‌بندی‌شده)
        ├── commands/             # فایل‌های JSON دستورات لینوکس (مثلاً ls.json, grep.json, chmod.json ...)
        ├── tips/                 # فایل‌های JSON نکات و میانبرهای ترمینال
        └── scenarios/            # فایل‌های JSON ماموریت‌های تعاملی مرحله‌به‌مرحله
```

---

## ۳. اسکیمای دقیق داده‌ها (`src/types/schema.ts`)

تمام مدل‌ها باید دقیقاً از ساختار زیر پیروی کنند:

### ۳.۱. اسکیمای توکن کالبدشکافی دستور (`CommandTokenSchema`)
برای اینکه هر مثال دستور «قشنگ و بصری» آموزش داده شود، هر مثال دارای لیست توکن‌های معنی‌دار است:

```typescript
import { z } from "zod";

export const TokenRoleSchema = z.enum([
  "command",     // دستور اصلی مثل tar, grep, find (رنگ آبی/فیروزه‌ای)
  "subcommand",  // زیر دستور مثل git commit یا apt install (رنگ نیلی)
  "flag",        // سوییچ و فلگ مثل -la یا --recursive (رنگ کهربایی/نارنجی)
  "argument",    // ورودی/مسیر/الگو مثل /var/log یا "*.txt" (رنگ سبز زمردی)
  "operator",    // عملگرها مثل | ، > ، >> ، && (رنگ بنفش/سرخابی)
  "sudo"         // دسترسی ریشه sudo (رنگ قرمز هشدار)
]);

export const CommandTokenSchema = z.object({
  part: z.string(),              // متن دقیق توکن، مثلاً "-xzvf" یا "/etc/nginx"
  role: TokenRoleSchema,         // نقش نحوی برای رنگ‌آمیزی بصری
  titleFa: z.string(),           // عنوان کوتاه فارسی، مثلاً "استخراج فایل فشرده با جزئیات"
  explanationFa: z.string(),     // توضیح آموزشی روان به فارسی (اگر چند فلگ ترکیب شده‌اند مثل -la، تک‌تک حروف را باز کند)
});
```

### ۳.۲. اسکیمای مرجع دستور (`CommandSchema`)
هر دستور در `src/data/commands/<name>.json` ذخیره می‌شود:

```typescript
export const CommandFlagSchema = z.object({
  flag: z.string(),              // مثلاً "-r, --recursive"
  argHint: z.string().optional(),// مثلاً "<PATH>" یا "<PATTERN>"
  descriptionFa: z.string(),     // توضیح فارسی کاربرد فلگ
  isCommon: z.boolean().default(false), // نمایش در لیست «پرکاربردترین فلگ‌ها»
});

export const CommandExampleSchema = z.object({
  id: z.string(),
  titleFa: z.string(),           // مثلاً "جستجوی یک عبارت در تمام فایل‌های متنی پوشه"
  scenarioFa: z.string(),        // توضیح موقعیت واقعی: "وقتی می‌خواهید ببینید کدام فایل تنظیمات شامل کلمه port است..."
  code: z.string(),              // دستور کامل، مثلاً: grep -rn "port" /etc/nginx
  outputSample: z.string().optional(), // نمونه خروجی ترمینال برای درک بهتر نتیجه
  tokens: z.array(CommandTokenSchema), // کالبدشکافی جزءبه‌جزء همین دستور!
  tryInPlaygroundCmd: z.string().optional(), // دستوری که با کلیک روی «تست در ترمینال» مستقیماً در شبیه‌ساز اجرا می‌شود
});

export const DangerLevelSchema = z.enum(["safe", "caution", "dangerous"]);

export const CommandSchema = z.object({
  name: z.string(),              // مثلاً "grep"
  categorySlugs: z.array(z.string()), // مثلاً ["search-and-find", "text-processing"]
  tldrFa: z.string(),            // خلاصه یک‌خطی بسیار جذاب و واضح
  descriptionFa: z.string(),     // توضیح مفهومی به زبان ساده (استعاره یا مثال دنیای واقعی)
  syntax: z.string(),            // مثلاً "grep [OPTIONS] PATTERN [FILE...]"
  dangerLevel: DangerLevelSchema,
  dangerNoteFa: z.string().optional(), // هشدار فارسی برای دستوراتی مثل rm -rf یا chmod 777
  keywords: z.array(z.string()), // کلمات کلیدی فارسی و انگلیسی برای جستجو (مثلاً ["جستجو", "متن", "فیلتر", "search", "regex"])
  flags: z.array(CommandFlagSchema),
  examples: z.array(CommandExampleSchema).min(2),
  relatedCommands: z.array(z.string()), // دستورات مکمل یا مشابه، مثلاً ["find", "awk", "sed"]
});
```

### ۳.۳. اسکیمای ۳۰ دسته‌بندی موضوعی (`CategorySchema`)
الهام‌گرفته از ۳۰ دسته‌بندی اصلی `linuxcommandlibrary.com`:

```typescript
export const CategorySectionItemSchema = z.object({
  titleFa: z.string(),
  command: z.string(),
  explanationFa: z.string(),
  tokens: z.array(CommandTokenSchema).optional(),
});

export const CategorySchema = z.object({
  slug: z.string(),              // مثلاً "files-and-folders"
  titleFa: z.string(),           // مثلاً "فایل‌ها و پوشه‌ها"
  titleEn: z.string(),           // مثلاً "Files & Folders"
  icon: z.string(),              // نام آیکون از lucide-react، مثلاً "FolderTree"
  order: z.number(),
  summaryFa: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  sections: z.array(
    z.object({
      headingFa: z.string(),     // مثلاً "پیمایش در پوشه‌ها"
      tipFa: z.string().optional(), // نکته آموزشی کوتاه بالای بخش
      items: z.array(CategorySectionItemSchema),
    })
  ),
});
```

### ۳.۴. اسکیمای سناریوهای تعاملی ترمینال (`ScenarioSchema`)
قلب بخش یادگیری تعاملی در `/learn/[scenarioId]`:

```typescript
export const VfsNodeSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    type: z.enum(["file", "dir"]),
    content: z.string().optional(),       // برای فایل‌ها
    permissions: z.string().default("rw-r--r--"),
    children: z.record(z.string(), VfsNodeSchema).optional(), // برای پوشه‌ها
  })
);

export const MissionCheckSchema = z.object({
  type: z.enum([
    "cwd_equals",          // مسیر فعلی کاربر برابر مقدار مشخص باشد (مثلاً "/home/amin/projects")
    "path_exists",         // فایل یا پوشه‌ای ساخته شده باشد
    "path_not_exists",     // فایل یا پوشه‌ای حذف شده باشد
    "file_contains",       // محتوای فایل شامل متن مشخص باشد
    "permission_equals",   // مجوز فایل تغییر کرده باشد (برای آموزش chmod)
    "command_matches",     // دستور واردشده با الگوی Regex مطابقت داشته باشد
    "stdout_contains"      // خروجی آخرین دستور شامل مقدار هدف باشد (مثلاً پیدا کردن خط خطا با grep)
  ]),
  target: z.string(),      // مسیر فایل یا الگوی هدف
  expectedValue: z.string().optional(),
});

export const ScenarioStepSchema = z.object({
  stepNumber: z.number(),
  titleFa: z.string(),           // مثلاً "قدم اول: کجا هستیم؟"
  lessonFa: z.string(),          // درس‌نامه کوتاه و داستانی (۲ تا ۴ خط)
  taskFa: z.string(),            // خواسته دقیق از کاربر: "مسیر پوشه فعلی را نمایش بده و سپس وارد پوشه logs شو."
  hintsFa: z.array(z.string()),  // راهنمایی‌های پله‌ای (راهنمایی ۱ بدون لو دادن جواب، راهنمایی ۲ دستور کامل)
  solutionCommand: z.string(),   // دستور نمونه صحیح
  checks: z.array(MissionCheckSchema).min(1), // شروط پاس شدن مرحله
  successMessageFa: z.string(),  // پیام تبریک و نکته تکمیلی پس از حل مرحله
});

export const ScenarioSchema = z.object({
  id: z.string(),                // مثلاً "01-navigation-basics"
  titleFa: z.string(),           // مثلاً "ماموریت ۱: گشت‌وگذار در هزارتوی لینوکس"
  descriptionFa: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimatedMinutes: z.number(),
  xpReward: z.number(),
  taughtCommands: z.array(z.string()), // مثلاً ["pwd", "ls", "cd"]
  initialCwd: z.string().default("/home/student"),
  initialVfs: VfsNodeSchema,     // درخت فایل اولیه مخصوص این سناریو
  steps: z.array(ScenarioStepSchema).min(3),
});
```

---

## ۴. طراحی تجربه کاربری و آموزش بصری (UI/UX Specs)

1. **کامپوننت `CommandAnatomy` (کالبدشکاف بصری):**
   - هر دستور به شکل چیپ‌های رنگی کنار هم (`dir="ltr"`) نمایش داده می‌شود.
   - هاور روی هر توکن یا کلیک روی آن در موبایل، کارت توضیح فارسی آن توکن را هایلایت می‌کند و خط راهنما/کادر هم‌رنگ دور آن می‌کشد.
   - دکمه **«باز کردن کل توضیحات»** برای مطالعه یکجای تمام بخش‌های دستور وجود دارد.
   - دکمه **«اجرا در ترمینال آزمایشی ⚡»** کاربر را با همان دستور ازپیش‌پرشده به محیط ترمینال می‌برد یا در Drawer پایین صفحه اجرا می‌کند.

2. **کامپوننت `FileTreePreview` کنار ترمینال:**
   - یکی از بهترین راه‌ها برای اینکه تازه‌کارها لینوکس را «قشنگ یاد بگیرند» این است که وقتی در ترمینال `mkdir test` یا `rm old.log` می‌زنند، **درخت پوشه‌های گرافیکی کنار ترمینال با انیمیشن تغییر کند!**
   - کاربر به چشم می‌بیند که دستور متنی چه تغییری در فایل‌سیستم ایجاد کرد.

3. **جستجوی سراسری آنی (`Cmd+K` / `Ctrl+K`):**
   - کاربر بتواند هم به فارسی بنویسد (مثلاً «پیدا کردن فایل»، «تغییر دسترسی»، «فشرده سازی») و هم به انگلیسی (`chmod`, `tar`, `grep`) و بلافاصله دستور و مثال مرتبط را ببیند.

4. **سیستم انگیزشی سبک (Client-Side Gamification):**
   - امتیاز `XP`، نوار پیشرفت یادگیری دستورات، نشان‌گذاری دستورات موردعلاقه (Bookmark) و تیک سبز کنار سناریوهای حل‌شده (همگی در `localStorage` با قابلیت Export/Import فایل JSON پشتیبان).

---

## ۵. لیست ۳۰ دسته‌بندی استاندارد پروژه (معادل فارسی Linux Command Library)

برای حفظ جامعیت مرجع، دسته‌بندی‌های زیر در بخش `Basics` پوشش داده می‌شوند:
1. `one-liners` — تک‌خطی‌های جادویی (One-liners)
2. `files-and-folders` — فایل‌ها و پوشه‌ها (Files & Folders)
3. `search-and-find` — جستجو و یافتن (Search & Find)
4. `text-processing` — پردازش متن (Text Processing)
5. `users-and-groups` — کاربران، گروه‌ها و مجوزها (Users & Groups)
6. `system-information` — اطلاعات سیستم و سخت‌افزار (System Information)
7. `system-control` — مدیریت سیستم و سرویس‌ها (System Control)
8. `network` — شبکه و پورت‌ها (Network)
9. `ssh` — اتصال امن راه دور (SSH)
10. `package-managers` — مدیریت بسته‌ها (APT, DNF, Pacman)
11. `compression-and-archiving` — فشرده‌سازی و آرشیو (Compression & Archiving)
12. `processes-and-jobs` — پردازش‌ها و کارهای پس‌زمینه (Processes & Jobs)
13. `git` — کنترل نسخه گیت (Git)
14. `shell-scripting` — اسکریپت‌نویسی Bash (Shell Scripting)
15. `regular-expressions` — عبارات باقاعده (Regex)
16. `tmux` — مالتی‌پلکسر ترمینال (Tmux)
17. `vim-editor` — ویرایشگر متن Vim
18. `nano-editor` — ویرایشگر متن Nano
19. `json-processing` — کار با JSON در ترمینال (`jq`)
20. `backup-and-imaging` — بکاپ، دیسک و ایمیج (`rsync`, `dd`)
21. `system-recovery` — عیب‌یابی و بازیابی سیستم (System Recovery)
22. `input-and-redirection` — ورودی، خروجی و پایپ‌ها (I/O & Redirection)
23. `video-and-audio` — پردازش ویدیو و صدا (`ffmpeg`)
24. `security-and-hashing` — امنیت، هش و رمزنگاری
25. `docker-and-containers` — دستورات پایه داکر و کانتینر
26. `ai-cli-tools` — ابزارهای هوش مصنوعی در ترمینال
27. `printing-and-formatting` — چاپ و قالب‌بندی خروجی
28. `micro-and-modern-editors` — ویرایشگرهای مدرن ترمینال (Micro/Helix)
29. `emacs-editor` — ویرایشگر متن Emacs
30. `terminal-fun-and-games` — سرگرمی و ابزارهای جذاب ترمینال
