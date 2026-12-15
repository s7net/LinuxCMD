# پرامپت اجرایی فاز ۲ — اسکیمای Zod، اعتبارسنج داده‌ها و دیتای اولیه (Seed)

> **نحوه استفاده:** پس از تکمیل فاز ۱، متن زیر را در یک سشن جدید به مدل کدنویسی بدهید.

```markdown
تو مسئول اجرای **فاز ۲ (قرارداد داده‌ها با Zod، اسکریپت اعتبارسنجی و دیتای اولیه غنی)** پروژه **LinuCMD** هستی.

### قدم اول (اجباری): مطالعه مستندات
پیش از شروع، این فایل‌ها را بخوان:
1. `AGENTS.md`
2. `ARCHITECTURE.md` (به‌خصوص بخش ۳: اسکیمای دقیق داده‌ها و بخش ۵: ۳۰ دسته‌بندی)
3. `TASKS.md` (وضعیت فاز ۱ و تسک‌های فاز ۲ را چک کن)

### شرح دقیق وظایف تو در این فاز:
1. **پیاده‌سازی کامل `src/types/schema.ts`:**
   - تمام اسکیماهای Zod ذکرشده در `ARCHITECTURE.md` را با دقت و به همراه استخراج تایپ‌های TypeScript (`z.infer`) پیاده‌سازی کن:
     - `CommandTokenSchema`, `CommandFlagSchema`, `CommandExampleSchema`, `CommandSchema`
     - `CategorySchema`
     - `TipSchema` (شامل `id`, `titleFa`, `categoryFa`, `descriptionFa`, `codeSnippet?`, `keyboardShortcut?`, `tokens?`)
     - `VfsNodeSchema`, `MissionCheckSchema`, `ScenarioStepSchema`, `ScenarioSchema`
2. **ساخت ابزار اعتبارسنجی خودکار (`scripts/validate-data.ts`):**
   - پکیج `tsx` را در `devDependencies` نصب کن و اسکریپت `"validate:data": "tsx scripts/validate-data.ts"` را به `package.json` اضافه کن.
   - این اسکریپت باید تمام فایل‌های `.json` داخل `src/data/categories/`، `src/data/commands/`، `src/data/tips/` و `src/data/scenarios/` را بخواند، با اسکیمای مربوطه اعتبارسنجی کند، یکتا بودن `slug`ها و `id`ها را چک کند و در صورت خطا، مسیر دقیق فایل و فیلد خطادار را چاپ کرده و با کد `1` خارج شود.
3. **ساخت لودر داده‌ها (`src/lib/data-loader.ts`):**
   - توابع تایپ‌سیف برای دریافت لیست و آیتم تکی دسته‌بندی‌ها، دستورات، نکات و سناریوها بنویس تا در صفحات SSG از آن‌ها استفاده شود.
4. **تولید دیتای نمونه باکیفیت و آموزشی (Seed Data):**
   - لحن فارسی باید بسیار روان، جذاب، مفهومی و بدون ترجمه ماشینی باشد.
   - **۴ دسته‌بندی کامل** در `src/data/categories/`:
     - `files-and-folders.json`، `search-and-find.json`، `users-and-groups.json`، `one-liners.json` (هر کدام حداقل ۳ بخش و ۱۰ دستور کاربردی همراه با توکن‌های کالبدشکافی).
   - **۸ دستور کلیدی کامل** در `src/data/commands/`:
     - `ls.json`, `cd.json`, `pwd.json`, `mkdir.json`, `cat.json`, `grep.json`, `find.json`, `chmod.json` (هر کدام با توضیح مفهومی، پرکاربردترین فلگ‌ها، سطح خطر و حداقل ۳ مثال واقعی با کالبدشکافی کامل `tokens`).
   - **۱۰ نکته طلایی ترمینال** در `src/data/tips/core-tips.json` (مثل `Ctrl+R`، `Ctrl+C` vs `Ctrl+Z`، `!!`، Tab Completion و...).
   - **۲ سناریوی تعاملی کامل** در `src/data/scenarios/`:
     - `01-navigation-basics.json` (۴ مرحله داستانی برای یادگیری `pwd`, `ls`, `ls -la`, `cd` با درخت فایل مجازی جذاب).
     - `02-file-detective.json` (۴ مرحله کارآگاهی برای پیدا کردن رمز مخفی در فایل‌های لاگ با `cat`, `grep`, `mkdir`).

### شروط اتمام کار (Definition of Done):
1. اجرای `npm run validate:data` با موفقیت ۱۰۰٪ روی تمام فایل‌های ساخته‌شده.
2. اجرای موفق `npx tsc --noEmit` و `npm run build`.
3. آپدیت `TASKS.md` (تیک زدن تمام موارد فاز ۲ و نوشتن گزارش در `Handoff Log`).
```
