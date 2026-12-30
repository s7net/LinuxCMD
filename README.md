<div dir="rtl">

# LinuxCMD

مرجع تعاملی و فارسی آموزش دستورات لینوکس با کالبدشکافی بصری و ترمینال شبیه‌سازی‌شده در مرورگر — ۱۰۰٪ استاتیک و بدون نیاز به سرور.

---

## امکانات اصلی

| بخش | مسیر | توضیح کوتاه |
| --- | --- | --- |
| **موضوعات** | `/basics` | ۳۰ دسته‌بندی کامل (بیش از ۱٬۶۹۰ دستور) با جستجو و کالبدشکافی |
| **فرهنگ دستورات** | `/commands` | ۷۰ دستور کلیدی با فلگ‌ها، مثال‌ها و هشدار ایمنی |
| **شروع یادگیری** | `/learn` | ۶ ماموریت عملی مرحله‌به‌مرحله با ارزیابی خودکار |
| **آزمایشگاه** | `/playground` | ترمینال ۳۰ دستوره در مرورگر با ۳ محیط آماده و کالبدشکاف آزاد |
| **ابزارها** | `/tools` | ماشین‌حساب `chmod` و سازنده/مفسر فارسی `crontab` |
| **نشان‌شده‌ها** | `/progress` | ذخیره پیشرفت در مرورگر با قابلیت خروجی و بازیابی JSON |

---

## اجرای محلی

</div>

```bash
npm install
npm run dev
```

<div dir="rtl">

پس از اجرا، آدرس `http://localhost:3000` را در مرورگر باز کنید.

---

## اسکریپت‌ها

</div>

```bash
npm run validate:data   # اعتبارسنجی فایل‌های JSON با Zod
npm run typecheck       # بررسی تایپ‌های TypeScript
npm run lint            # بررسی ESLint
npm run build           # خروجی استاتیک در پوشه out/
```

<div dir="rtl">

---

## استقرار در Cloudflare Pages

| تنظیم | مقدار |
| --- | --- |
| **Build command** | `npm run build` |
| **Build output directory** | `out` |
| **Environment variables** | `NODE_VERSION=20` و `NEXT_PUBLIC_SITE_URL` |

---

## استک فنی

Next.js 15 (App Router / Static Export) · TypeScript · Tailwind CSS v4 · Zustand · Zod · Fuse.js

ساخته‌ی [امیرحسین سلیمانی (s7net)](https://s7net.ir/fa/).

</div>
