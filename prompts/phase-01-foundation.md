# پرامپت اجرایی فاز ۱ — زیرساخت، RTL، تایپوگرافی و استور پیشرفت

> **نحوه استفاده:** متن داخل بلوک زیر را کپی کنید و در یک چت جدید به مدل کدنویسی بدهید.

```markdown
تو مسئول اجرای **فاز ۱ (زیرساخت، RTL، سیستم طراحی و استور پیشرفت)** پروژه **LinuCMD** هستی.

### قدم اول (اجباری): مطالعه مستندات مرجع
پیش از نوشتن هر کدی، فایل‌های زیر را در ریشه پروژه با دقت بخوان:
1. `AGENTS.md` (قوانین سراسری، به‌ویژه قوانین حیاتی RTL/LTR برای ترکیب متن فارسی و دستورات لینوکس)
2. `ARCHITECTURE.md` (ساختار پوشه‌ها و طراحی کلی)
3. `TASKS.md` (بخش فاز ۱ را بررسی کن و آیتم‌های در حال انجام را علامت بزن)

### شرح دقیق وظایف تو در این فاز:
1. **راه‌اندازی Next.js + TypeScript + Tailwind CSS:**
   - یک اپلیکیشن Next.js (App Router) با TypeScript (`strict: true`) و Tailwind CSS در همین دایرکتوری ریشه راه‌اندازی کن (مواظب باش فایل‌های مستندات `.md` و پوشه `prompts/` پاک نشوند!).
   - پکیج‌های `zod`, `zustand`, `fuse.js`, `lucide-react`, `clsx`, `tailwind-merge` را نصب کن.
2. **تایپوگرافی و RTL بی‌نقص:**
   - در `src/app/layout.tsx`، تگ `<html lang="fa" dir="rtl">` را تنظیم کن.
   - فونت فارسی `Vazirmatn` را برای کل رابط کاربری و فونت `JetBrains Mono` را برای کلاس‌های کد و ترمینال پیکربندی کن.
3. **سیستم تم (Dark Terminal Aesthetic):**
   - تم پیش‌فرض را تیره و مدرن (الهام‌گرفته از ترمینال‌های مدرن با پس‌زمینه `#0a0e17` / `slate-950` و رنگ‌های تاکیدی سبز زمردی و فیروزه‌ای) قرار بده و امکان تغییر به تم روشن را فراهم کن.
4. **کامپوننت‌های پایه (`src/components/ui/` و `src/components/layout/`):**
   - `InlineCode.tsx`: اجباری با `dir="ltr"` و `style={{ unicodeBidi: 'isolate' }}` و فونت Monospace تا فلگ‌هایی مثل `-la` یا `--help` وسط جمله فارسی هرگز برعکس نشوند.
   - `CopyButton.tsx`: دکمه کپی با بازخورد بصری «کپی شد ✓».
   - `Badge.tsx` و `DifficultyTag.tsx` (مبتدی / متوسط / پیشرفته).
   - `Header.tsx`: شامل لوگوی LinuCMD، لینک‌های ناوبری (`/basics`, `/commands`, `/learn`, `/playground`, `/tips`)، نمایشگر امتیاز `XP` کاربر، دکمه جستجو (`Ctrl+K`) و سوییچ تم.
   - `Footer.tsx`: فوتر تمیز فارسی.
5. **استور پیشرفت کاربر (`src/store/useProgressStore.ts`):**
   - با `zustand` و `persist` middleware در `localStorage` بساز:
     - `xp: number`
     - `bookmarkedCommands: string[]`
     - `learnedCommands: string[]`
     - `completedSteps: Record<string, number[]>` (نگهداری مراحل حل‌شده هر سناریو)
     - `completedScenarios: string[]`
     - اکشن‌های تغییر وضعیت + تابع `exportProgress()` و `importProgress(json)` برای پشتیبان‌گیری کاربر.
6. **صفحه موقت تست زیرساخت (`src/app/page.tsx`):**
   - یک صفحه تمیز بساز که فونت فارسی، کامپوننت `InlineCode` با مثال‌های چالش‌برانگیز مثل `grep -rn "error" /var/log | head -n 5`، دکمه کپی و افزایش تستی XP را نمایش دهد تا صحت RTL/LTR کاملاً اثبات شود.

### محدودیت محدوده (Scope Guard):
وارد پیاده‌سازی موتور VFS یا صفحات کامل فاز ۵ نشو؛ تمرکز صددرصدی روی زیرساخت تمیز، تایپ‌سیف و استایل بی‌نقص فارسی/انگلیسی باشد.

### شروط اتمام کار (Definition of Done):
1. اجرای بدون خطای `npx tsc --noEmit`، `npm run lint` و `npm run build`.
2. تیک زدن `[x]` تمام تسک‌های فاز ۱ در `TASKS.md` و ثبت گزارش کوتاه در بخش `Handoff Log` انتهای `TASKS.md`.
```
