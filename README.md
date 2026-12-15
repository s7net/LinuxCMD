# LinuCMD — پلتفرم تعاملی و فارسی آموزش دستورات لینوکس

**LinuCMD** یک مرجع و آزمایشگاه تعاملی کاملاً فارسی (`dir="rtl"`) و بدون نیاز به سرور برای یادگیری دستورات لینوکس است که از [Linux Command Library](https://linuxcommandlibrary.com/) و [Explainshell](https://explainshell.com/) الهام گرفته و با یک ترمینال شبیه‌سازی‌شده در مرورگر ترکیب شده است.

## ویژگی‌های کلیدی

- **مرجع کامل موضوعات (`/basics`):** پوشش کامل **۳۰ دسته‌بندی رسمی** (بیش از ۱٬۶۹۰ دستور کاربردی در ۲۶۳ بخش) با جستجوی آنی و فهرست بخش‌های چسبان.
- **فرهنگ جامع دستورات (`/commands`):** **۷۰ دستور کلیدی لینوکس** با توضیح مفهومی فارسی، هشدار ایمنی، جدول فلگ‌ها و مثال‌های کالبدشکافی‌شده.
- **کالبدشکافی بصری دستورات (Visual Command Anatomy):** تفکیک خودکار هر دستور شل (حتی فلگ‌های ترکیبی مثل `-xzvf` یا `-tulnp` و پایپ‌ها) با توضیح فارسی روی هاور یا کلیک.
- **آزمایشگاه ترمینال در مرورگر (`/playground`):** فایل‌سیستم مجازی در حافظه (In-Memory VFS) با پشتیبانی از **۳۰ دستور واقعی** (`ls`, `cd`, `grep`, `find`, `chmod`, `tree`, `sort`, `uniq`, `stat`, `man` فارسی و...)، ۳ محیط آماده، تکمیل خودکار با `Tab` و کالبدشکاف آزاد هر دستور دلخواه.
- **ماموریت‌های یادگیری مرحله‌به‌مرحله (`/learn`):** ۶ سناریوی عملی با داور خودکار، راهنمای پله‌ای و نمایش زنده درخت فایل‌ها.
- **ابزارهای تعاملی (`/tools`):** ماشین‌حساب مجوزهای لینوکس (`chmod`) و سازنده/مفسر فارسی زمان‌بندی `crontab`.
- **پیشرفت و نشان‌شده‌ها (`/progress`):** ذخیره بوکمارک‌ها، دستورات یادگرفته‌شده و XP در `localStorage` همراه با خروجی و بازیابی JSON.
- **جستجوی سراسری فازی (`⌘K` / `Ctrl+K`):** جستجوی دو زبانه روی نام دستورات، کلیدواژه‌های انگلیسی و توضیحات فارسی.
- **۱۰۰٪ استاتیک و آماده PWA:** بدون نیاز به دیتابیس یا بک‌اند؛ شامل `sitemap.xml`، `robots.txt` و `manifest.webmanifest`.

## استک فنی

- **Framework:** Next.js 15 (App Router + Static/SSG)
- **Language:** TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 (تم روشن و تاریک + کلاس‌های منطقی RTL)
- **Fonts:** Vazirmatn + JetBrains Mono (لوکال و بدون نیاز به اتصال خارجی)
- **State & Validation:** Zustand (`localStorage`) + Zod
- **Search:** Fuse.js

## اجرای محلی (Local Development)

```bash
npm install
npm run dev
```

سپس آدرس `http://localhost:3000` را در مرورگر باز کنید.

## اسکریپت‌های کاربردی

```bash
npm run validate:data   # اعتبارسنجی تمام فایل‌های JSON با Zod
npm run typecheck       # بررسی خطاهای TypeScript
npm run lint            # بررسی قوانین ESLint
npm run build           # ساخت بیلد تولیدی و صفحات استاتیک
```

## افزودن دستور یا محتوای جدید

تمام داده‌های آموزشی در پوشه `src/data/` قرار دارند:
- `src/data/categories/*.json` — ۳۰ دسته‌بندی موضوعی
- `src/data/commands/*.json` — مستندات کامل دستورات مرجع
- `src/data/tips/core-tips.json` — نکات و میانبرهای ترمینال
- `src/data/scenarios/*.json` — سناریوهای تعاملی ترمینال

پس از هر تغییر در فایل‌های داده، حتماً دستور `npm run validate:data` را اجرا کنید تا سازگاری با اسکیمای `src/types/schema.ts` تایید شود.

## انتشار (Deployment)

پروژه کاملاً استاتیک است و بدون تنظیمات اضافه روی **Vercel** یا **Cloudflare Pages** دیپلوی می‌شود:
- **Build Command:** `npm run validate:data && npm run build`
- **Environment Variable (اختیاری):** `NEXT_PUBLIC_SITE_URL=https://your-domain.com`
