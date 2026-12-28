# چک‌لیست اجرایی و وضعیت پروژه (TASKS.md)

> **دستورالعمل برای مدل هوش مصنوعی فعلی:**
> ۱. پیش از شروع کدنویسی، تسکی که روی آن کار می‌کنی را به `[/]` تغییر بده.
> ۲. پس از اتمام کامل و پاس شدن دستور تست/بیلد آن فاز، آن را به `[x]` تغییر بده.
> ۳. در پایان سشن خود، یک خط گزارش کوتاه (شامل نام فاز، فایل‌های ساخته‌شده و نکات مهم برای مدل بعدی) در انتهای همین فایل زیر بخش **Handoff Log** اضافه کن.

**راهنمای وضعیت‌ها:** `[ ]` انجام‌نشده | `[/]` در حال انجام | `[x]` تکمیل و تست‌شده

---
- [x] بازطراحی انتخاب فصل و درس، تمرین تعاملی و آزمون ترمینال

## فاز ۱: زیرساخت پروژه، RTL، تم و استور پیشرفت (`prompts/phase-01-foundation.md`)
- [x] راه‌اندازی پروژه Next.js (App Router) با TypeScript (`strict: true`) و Tailwind CSS در ریشه ریپو
- [x] نصب پکیج‌های پایه: `zod`, `zustand`, `fuse.js`, `lucide-react`, `clsx`, `tailwind-merge`
- [x] تنظیم `<html lang="fa" dir="rtl">` و پیکربندی فونت فارسی `Vazirmatn` + فونت کد `JetBrains Mono`
- [x] پیاده‌سازی سیستم تم تیره/روشن (پیش‌فرض Dark Terminal Theme) بدون پرش رنگی (Flicker)
- [x] ساخت کامپوننت‌های UI پایه دوزبانه: `InlineCode` (با `dir="ltr"` و `unicode-bidi: isolate`)، `CopyButton`، `Badge`، `DifficultyTag`
- [x] ساخت `Header` (شامل منوی ناوبری، نمایشگر XP کاربر، دکمه جستجو `Cmd+K` و سوییچ تم) و `Footer`
- [x] پیاده‌سازی `src/store/useProgressStore.ts` با Zustand و ذخیره‌سازی در `localStorage` (بوکمارک‌ها، دستورات مطالعه‌شده، مراحل حل‌شده سناریوها، XP و قابلیت Export/Import)
- [x] تست نهایی فاز ۱: اجرای موفق `npm run lint` و `npm run build`

---

## فاز ۲: اسکیمای داده‌ها (`Zod`)، اعتبارسنج و دیتای اولیه (`prompts/phase-02-schemas-and-seed.md`)
- [x] پیاده‌سازی کامل `src/types/schema.ts` مطابق بخش ۳ سند `ARCHITECTURE.md` (شامل `CommandSchema`, `CategorySchema`, `TipSchema`, `ScenarioSchema`)
- [x] ساخت اسکریپت `scripts/validate-data.ts` و افزودن اسکریپت `"validate:data": "tsx scripts/validate-data.ts"` به `package.json`
- [x] ساخت `src/lib/data-loader.ts` برای خواندن تایپ‌سیف تمام فایل‌های `src/data/**`
- [x] تولید دیتای اولیه (Seed) برای ۴ دسته‌بندی پایه: `files-and-folders`, `search-and-find`, `users-and-groups`, `one-liners`
- [x] تولید دیتای اولیه (Seed) برای ۸ دستور پرکاربرد با مثال‌های کالبدشکافی‌شده: `ls`, `cd`, `pwd`, `mkdir`, `cat`, `grep`, `find`, `chmod`
- [x] تولید دیتای اولیه برای ۱۰ نکته طلایی ترمینال در `src/data/tips/core-tips.json`
- [x] تولید ۲ سناریوی تعاملی کامل در `src/data/scenarios/`:
  - `01-navigation-basics.json` (آموزش داستانی `pwd`, `ls`, `cd`)
  - `02-file-detective.json` (ساخت پوشه، خواندن فایل و پیدا کردن سرنخ با `cat`, `grep`, `mkdir`)
- [x] تست نهایی فاز ۲: اجرای موفق `npm run validate:data` و `npm run build`

---

## فاز ۳: موتور کالبدشکاف بصری دستورات (`prompts/phase-03-visual-explainer.md`)
- [x] ساخت پارسر و Tokenizer دستورات شل در `src/lib/parser/tokenize.ts` (تفکیک `sudo`، دستور اصلی، زیر دستور، فلگ‌های کوتاه ترکیبی مثل `-la`، فلگ‌های بلند مثل `--recursive`، رشته‌های داخل کوتیشن، آرگومان‌ها و عملگرهای `|`, `>`, `>>`, `&&`)
- [x] ساخت موتور توضیح‌دهنده پویا در `src/lib/parser/explain.ts` که توکن‌های استخراج‌شده را با دیتای فارسی دستورات و فلگ‌ها در `src/data/commands/` تطبیق دهد و برای فلگ‌های ترکیبی توضیح تجمیعی فارسی بسازد
- [x] ساخت کامپوننت‌های بصری در `src/components/anatomy/`:
  - `CommandAnatomy.tsx` (نمایش چیپ‌های رنگی دستور در `dir="ltr"` با خط/کادر راهنمای فعال هنگام هاور یا کلیک)
  - `TokenBadge.tsx` و `TokenDetailCard.tsx` (نمایش نقش نحوی و توضیح فارسی روان)
  - حالت «نمایش یکجای تمام بخش‌ها» (Expand All) + دکمه کپی + دکمه «ارسال به ترمینال آزمایشی»
- [x] تست نهایی فاز ۳: بررسی صحت نمایش و عدم به‌هم‌ریختگی RTL/LTR روی دستورات پیچیده چندبخشی با پایپ

---

## فاز ۴: فایل‌سیستم مجازی (VFS)، ترمینال شبیه‌ساز و موتور ماموریت‌ها (`prompts/phase-04-interactive-terminal.md`)
- [x] پیاده‌سازی هسته فایل‌سیستم مجازی در `src/lib/vfs/vfs-core.ts` (عملیات خواندن، نوشتن، ساخت، حذف، کپی، جابه‌جایی، تغییر مجوز `chmod`، حل مسیرهای نسبی `..` و `~` و کلون عمیق برای ریست سناریو)
- [x] پیاده‌سازی `src/lib/vfs/shell-state.ts` و `executor.ts` با پشتیبانی از زنجیره پایپ (`|`) و تغییر مسیر خروجی (`>` و `>>`)
- [x] پیاده‌سازی ۱۸ دستور داخلی شبیه‌ساز در `src/lib/vfs/commands/`:
  - ناوبری و فایل: `pwd`, `ls` (`-l`, `-a`, `-la`), `cd`, `mkdir` (`-p`), `touch`, `rm` (`-r`, `-f`), `cp` (`-r`), `mv`
  - متن و جستجو: `cat`, `echo`, `grep` (`-i`, `-n`, `-r`, `-v`), `head` (`-n`), `tail` (`-n`), `wc` (`-l`, `-w`), `find` (`-name`, `-type`)
  - مجوز و راهنما: `chmod` (عددی مثل `755` و نمادین مثل `+x`), `clear`, `help` و `man` (نمایش خلاصه فارسی دستور داخل خود ترمینال!)
- [x] افزودن سیستم «خطای آموزنده فارسی»: وقتی کاربر دستور اشتباه می‌زند، علاوه بر خطای استاندارد شل، یک راهنمایی کوتاه فارسی زیر آن نمایش داده شود
- [x] ساخت `TerminalWindow.tsx` با پشتیبانی از `Tab` Autocomplete (روی نام دستورات و فایل‌های پوشه فعلی) و `ArrowUp`/`ArrowDown` برای تاریخچه دستورات
- [x] ساخت `FileTreePreview.tsx` برای نمایش زنده و انیمیشنی درخت فایل‌ها کنار ترمینال
- [x] ساخت `mission-judge.ts` و `MissionPanel.tsx` برای ارزیابی شروط مراحل سناریو، نمایش Hint پله‌ای و ثبت XP در استور
- [x] تست نهایی فاز ۴: حل کامل هر ۲ سناریوی Seed در مرورگر و تایید بیلد

---

## فاز ۵: ساخت صفحات اصلی و جستجوی آنی دو زبانه (`prompts/phase-05-pages-and-search.md`)
- [x] ساخت ایندکس جستجوی فازی دو زبانه (`src/lib/search-index.ts`) با `Fuse.js` و مودال جستجوی سریع (`GlobalSearchModal.tsx` با میانبر `Cmd+K` / `Ctrl+K`)
- [x] طراحی و ساخت صفحه اصلی (`src/app/page.tsx`): بخش Hero با کالبدشکاف تعاملی زنده، پیش‌نمایش دسته‌بندی‌ها، کارت ماموریت‌های تعاملی و داشبورد کوچک پیشرفت کاربر
- [x] ساخت صفحات دسته‌بندی‌ها: `/basics` (شبکه ۳۰ دسته‌بندی با فیلتر سطح دشواری و جستجو) و `/basics/[slug]` (نمایش چیت‌شیت‌های موضوعی با کالبدشکافی هر دستور)
- [x] ساخت صفحات دستورات: `/commands` (فهرست الفبایی و فیلتر دسته‌بندی) و `/commands/[name]` (توضیح مفهومی، هشدار خطر، فلگ‌های پرکاربرد، مثال‌های کالبدشکافی‌شده، دکمه بوکمارک و «تست کردم / یاد گرفتم»)
- [x] ساخت صفحه نکات و ترفندها (`/tips`): کارت‌های دسته‌بندی‌شده میانبرهای کیبورد، مدیریت پروسس‌ها و ترفندهای حرفه‌ای Bash
- [x] ساخت صفحه آزمایشگاه آزاد (`/playground`): ترکیب ترمینال شبیه‌ساز + درخت فایل زنده + ورودی کالبدشکاف هر دستور دلخواه کاربر
- [x] ساخت صفحات یادگیری تعاملی: `/learn` (لیست ماموریت‌ها با نوار پیشرفت) و `/learn/[scenarioId]` (محیط دوپنلی درس‌نامه و ترمینال)
- [x] تست نهایی فاز ۵: اجرای موفق `npm run validate:data`، `npm run lint` و `npm run build`

---

## فاز ۶: توسعه محتوای آموزشی فارسی — بسته‌های موازی (`prompts/phase-06-content-batch.md`)
> هر یک از بسته‌های زیر را می‌توان به یک مدل سریع/اقتصادی در یک سشن مجزا سپرد. پس از هر بسته، اجرای `npm run validate:data` الزامی است.

### ۶.۱. تکمیل ۳۰ دسته‌بندی Basics (`src/data/categories/`)
- [x] بسته دسته‌بندی A: `text-processing`, `system-information`, `system-control`, `processes-and-jobs`, `input-and-redirection`
- [x] بسته دسته‌بندی B: `network`, `ssh`, `package-managers`, `compression-and-archiving`, `backup-and-imaging`
- [x] بسته دسته‌بندی C: `git`, `shell-scripting`, `regular-expressions`, `json-processing`, `docker-and-containers`
- [x] بسته دسته‌بندی D: `tmux`, `vim-editor`, `nano-editor`, `micro-and-modern-editors`, `emacs-editor`
- [x] بسته دسته‌بندی E: `system-recovery`, `video-and-audio`, `security-and-hashing`, `ai-cli-tools`, `printing-and-formatting`, `terminal-fun-and-games`

### ۶.۲. گسترش بانک دستورات مرجع (`src/data/commands/`)
- [x] بسته دستورات ۱ (فایل و پوشه): `cp`, `mv`, `rm`, `touch`, `ln`, `tree`, `du`, `df`, `stat`, `file`
- [x] بسته دستورات ۲ (متن و فیلتر): `echo`, `head`, `tail`, `wc`, `sort`, `uniq`, `cut`, `tr`, `sed`, `awk`, `less`
- [x] بسته دستورات ۳ (دسترسی و کاربر): `chown`, `sudo`, `su`, `useradd`, `usermod`, `passwd`, `whoami`, `id`, `groups`
- [x] بسته دستورات ۴ (سیستم و پروسس): `ps`, `top`, `htop`, `kill`, `pkill`, `systemctl`, `journalctl`, `uname`, `uptime`, `free`, `lsblk`
- [x] بسته دستورات ۵ (شبکه و انتقال): `ping`, `curl`, `wget`, `ssh`, `scp`, `rsync`, `ss`, `ip`, `dig`, `ufw`
- [x] بسته دستورات ۶ (آرشیو، بسته و ابزارها): `tar`, `zip`, `unzip`, `gzip`, `apt`, `git`, `jq`, `xargs`, `alias`, `history`, `crontab`

### ۶.۳. گسترش سناریوهای تعاملی مرحله‌به‌مرحله (`src/data/scenarios/`)
- [x] سناریو ۰۳ و ۰۴: `03-file-management.json` (مدیریت و سازمان‌دهی پروژه شلوغ با `cp`, `mv`, `rm`) و `04-permissions-rescue.json` (رفع مشکل دسترسی اسکریپت با `ls -l` و `chmod`)
- [x] سناریو ۰۵ و ۰۶: `05-log-hunter.json` (شکار خطای سرور در لاگ‌ها با `grep`, `tail`, `wc` و پایپ `|`) و `06-pipes-and-redirection.json` (ترکیب دستورات و ذخیره گزارش با `|`, `>`, `>>`)
- [x] گسترش بانک نکات ترمینال (`src/data/tips/`): ۱۶ نکته کامل از منبع اصلی `LinuxCommandLibrary` در `core-tips.json`

---

## فاز ۷: قابلیت آفلاین (PWA)، سئو و پولیش نهایی (`prompts/phase-07-polish-and-pwa.md`)
- [x] افزودن `src/app/manifest.ts`، آیکون‌ها و قابلیت نصب PWA برای استفاده سریع در موبایل و دسکتاپ
- [x] تنظیم متادیتای داینامیک فارسی (Title, Description, OpenGraph) برای تمام صفحات دستورات، دسته‌بندی‌ها و سناریوها + تولید `src/app/sitemap.ts` و `src/app/robots.ts`
- [x] بازبینی کامل ریسپانسیو موبایل، RTL/LTR، یکدست‌سازی UI و محدود کردن دکمه تست ترمینال به دستورات پشتیبانی‌شده در VFS
- [x] تست نهایی کل پروژه: `npm run validate:data && npm run typecheck && npm run lint && npm run build`

---

## 📜 گزارش تحویل بین مدل‌ها (Handoff Log)

- **[طراحی معماری اولیه]:** مستندات کامل پروژه (`AGENTS.md`, `ARCHITECTURE.md`, `WORKFLOW.md`, `TASKS.md` و پوشه `prompts/`) ایجاد شد. پروژه آماده شروع از **فاز ۱** است.
- **[فاز ۱ تکمیل شد]:** پروژه Next.js 15 (App Router) + TypeScript (`strict: true`) + Tailwind CSS v4 راه‌اندازی شد. فونت‌های `@fontsource-variable/vazirmatn` و `@fontsource-variable/jetbrains-mono` به‌صورت لوکال (آفلاین‌سازگار) نصب شدند. تم تیره/روشن بدون Flicker (`ThemeProvider` + اسکریپت head)، کامپوننت‌های `InlineCode`, `CopyButton`, `Badge`, `DifficultyTag`, `Header`, `Footer`، استور `useProgressStore` و صفحه تست زیرساخت پیاده‌سازی و با `npm run typecheck && npm run lint && npm run build` بدون خطا تایید شدند. **نکته برای فاز ۵:** دکمه جستجوی هدر رویداد `window.dispatchEvent(new CustomEvent("linucmd:open-search"))` را منتشر می‌کند که `GlobalSearchModal` می‌تواند به آن گوش دهد. پروژه آماده شروع **فاز ۲** است.
- **[فاز ۲ تکمیل شد]:** اسکیماهای کامل Zod بدون `any` در `src/types/schema.ts`، اسکریپت اعتبارسنجی `scripts/validate-data.ts` (`npm run validate:data` با `tsx`) و لودر کش‌شده `src/lib/data-loader.ts` ساخته شدند. دیتای Seed شامل ۴ دسته‌بندی (`files-and-folders`, `search-and-find`, `users-and-groups`, `one-liners`)، ۸ دستور (`ls`, `cd`, `pwd`, `mkdir`, `cat`, `grep`, `find`, `chmod`)، ۱۰ نکته ترمینال (`core-tips.json`) و ۲ سناریوی ۴مرحله‌ای (`01-navigation-basics`, `02-file-detective`) تولید و همگی با `npm run validate:data && npm run typecheck && npm run lint && npm run build` بدون خطا تایید شدند. پروژه آماده شروع **فاز ۳** (و همچنین اجرای موازی **فاز ۴** و **فاز ۶**) است.
- **[فاز ۳ تکمیل شد]:** موتور Tokenizer (`src/lib/parser/tokenize.ts`) و توضیح‌دهنده فارسی کلاینت‌ساید (`src/lib/parser/explain.ts`) با پشتیبانی از `sudo`، زیر دستورات، عملگرهای پایپ/تغییر مسیر و باز کردن خودکار فلگ‌های ترکیبی (مثل `-rn` و `-xzvf`) پیاده‌سازی شد. کامپوننت‌های `CommandAnatomy`, `TokenBadge`, `TokenDetailCard` و `token-styles` ساخته شده و دموی زنده با ۵ دستور ترکیبی به صفحه اصلی متصل شد. تست پارسر + `validate:data` + `typecheck` + `lint` + `build` همگی بدون خطا پاس شدند. پروژه آماده شروع **فاز ۴ (موتور فایل‌سیستم مجازی VFS و ترمینال تعاملی)** است.
- **[فاز ۴ تکمیل شد]:** هسته فایل‌سیستم مجازی (`src/lib/vfs/vfs-core.ts`)، وضعیت شل (`shell-state.ts`)، ۱۹ دستور داخلی شبیه‌ساز (`commands/index.ts`)، موتور اجرای پایپ/تغییر مسیر/تکمیل خودکار Tab (`executor.ts`) و داور سناریوها (`mission-judge.ts`) پیاده‌سازی شدند. کامپوننت‌های `TerminalWindow`, `FileTreePreview`, `MissionPanel` و `ScenarioRunner` (مجهز به خطاهای آموزشی دوزبانه و نوار کلیدهای کمکی موبایل) ساخته شدند. تست خودکار هر ۲ سناریوی Seed (۸ مرحله) + پایپ + `chmod` + `man` فارسی و بیلد کامل بدون خطا پاس شد. **نکته برای فاز ۵:** کامپوننت آماده `ScenarioRunner` را می‌توان مستقیم در `/learn/[scenarioId]` استفاده کرد. پروژه آماده شروع **فاز ۵ (ساخت تمام صفحات و جستجوی آنی `Cmd+K`)** است.
- **[فاز ۵ تکمیل شد]:** جستجوی سراسری دو زبانه با `Fuse.js` (`GlobalSearchModal` + `Cmd+K`) و تمام صفحات اصلی و داینامیک SSG ساخته شدند: `/` (`HomeShowcase`), `/basics`, `/basics/[slug]`, `/commands`, `/commands/[name]`, `/tips`, `/playground` (با پشتیبانی از `?cmd=...`), `/learn` و `/learn/[scenarioId]`. کل ۲۳ صفحه استاتیک/SSG با `npm run validate:data && npm run typecheck && npm run lint && npm run build` بدون خطا تولید شدند. پروژه اکنون **کاملاً قابل اجرا (`npm run dev`)** است و آماده **فاز ۶ (گسترش محتوای فارسی)** و **فاز ۷ (PWA، سئو و پولیش نهایی)** می‌باشد.
- **[فاز ۶ و ۷ تکمیل شد]:** تمام ۳۰ دسته‌بندی Basics (۱٬۶۹۶ دستور)، ۷۰ دستور مرجع فارسی در `src/data/commands/`، ۱۶ نکته رسمی در `core-tips.json` و ۶ سناریوی تعاملی تست‌شده با VFS (`01` تا `06`) تکمیل شدند. دکمه «تست در ترمینال» هوشمندانه به دستورات پشتیبانی‌شده در VFS محدود شد (`isCommandRunnableInVfs`)، صفحات `/commands/[name]`، `/learn/[scenarioId]` و `/tips` با `Breadcrumb` و `renderBidiText` یکدست شدند و فایل‌های `manifest.ts`، `sitemap.ts`، `robots.ts` و متادیتای OpenGraph اضافه شدند.
- **[فاز ۵ تکمیل شد]:** جستجوی سراسری دو زبانه با `Fuse.js` (`GlobalSearchModal` + `Cmd+K`) و تمام صفحات اصلی و داینامیک SSG ساخته شدند: `/` (`HomeShowcase`), `/basics`, `/basics/[slug]`, `/commands`, `/commands/[name]`, `/tips`, `/playground` (با پشتیبانی از `?cmd=...`), `/learn` و `/learn/[scenarioId]`. کل ۲۳ صفحه استاتیک/SSG با `npm run validate:data && npm run typecheck && npm run lint && npm run build` بدون خطا تولید شدند. پروژه اکنون **کاملاً قابل اجرا (`npm run dev`)** است و آماده **فاز ۶ (گسترش محتوای فارسی)** و **فاز ۷ (PWA، سئو و پولیش نهایی)** می‌باشد.
- **[فاز ۶ — بسته‌های اولیه تکمیل شد]:** بسته A دسته‌بندی‌ها (`text-processing`, `system-information`, `system-control`, `processes-and-jobs`, `input-and-redirection`)، بسته ۱ دستورات (`cp`, `mv`, `rm`, `touch`, `ln`, `tree`, `du`, `df`, `stat`, `file`) و سناریوهای تعاملی `03-file-management.json` و `04-permissions-rescue.json` تولید و همگی با تست خودکار VFS + `validate:data` (`9 categories, 18 commands, 10 tips, 4 scenarios`) + بیلد ۴۰ صفحه استاتیک بدون خطا تایید شدند. بقیه بسته‌های فاز ۶ در `TASKS.md` آماده اجرا توسط مدل‌های بعدی هستند، یا می‌توان سراغ **فاز ۷ (PWA، سئو و پولیش نهایی)** رفت.

- بازطراحی آموزش و آزمون در LearnListClient، LearnRoadmap، TerminalQuiz، MissionPanel و ScenarioRunner انجام شد. ترتیب فصل‌ها و مسیر درس بعدی در chapters.ts مشترک است. تست مرورگر، lint، typecheck و build موفق بودند.
