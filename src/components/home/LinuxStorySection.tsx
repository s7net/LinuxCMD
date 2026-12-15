import { renderBidiText } from "@/components/ui/Latin";

const MILESTONES = [
  {
    year: "1991",
    titleFa: "یک سرگرمی دانشجویی در فنلاند",
    bodyFa:
      "لینوس توروالدز، دانشجوی ۲۱ ساله دانشگاه هلسینکی، در گروه خبری comp.os.minix اعلام کرد که صرفاً برای سرگرمی در حال ساخت یک کرنل رایگان برای پردازنده‌های 386 است.",
  },
  {
    year: "1992",
    titleFa: "پیوند با پروژه GNU و مجوز آزاد",
    bodyFa:
      "با انتشار کرنل تحت مجوز GPL و ترکیب آن با ابزارهای خط فرمان GNU (مثل bash، grep و gcc)، اولین سیستم‌عامل کاملاً آزاد و متن‌باز شکل گرفت.",
  },
  {
    year: "1996",
    titleFa: "تولد پنگوئن تاکس و توزیع‌ها",
    bodyFa:
      "نماد دوست‌داشتنی Tux معرفی شد و توزیع‌های بزرگ مثل Debian، Slackware و Red Hat به کاربران اجازه دادند لینوکس را به‌راحتی روی سیستم‌های خود نصب کنند.",
  },
  {
    year: "NOW",
    titleFa: "موتور تپنده اینترنت و کلود",
    bodyFa:
      "امروز بیش از ۹۵٪ سرورهای وب، ابرکامپیوترها، کانتینرهای Docker، گوشی‌های Android و حتی سیستم‌های فضایی روی همان هسته لینوکس اجرا می‌شوند.",
  },
] as const;

export function LinuxStorySection() {
  return (
    <section className="space-y-8">
      <div className="space-y-1.5">
        <span
          dir="ltr"
          className="block font-mono text-[11px] font-medium text-fg-muted"
        >
          04 // ORIGIN STORY
        </span>
        <h2 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
          داستان لینوکس؛ از یک ایمیل تا تسخیر دنیای فناوری
        </h2>
        <p className="max-w-2xl text-sm leading-[1.85] text-fg-secondary">
          چطور پروژه‌ای که قرار بود فقط یک تمرین دانشجویی باشد، تبدیل به پایه
          اصلی سرورها، برنامه‌نویسی و اینترنت امروز شد؟
        </p>
      </div>

      {/* Original 1991 Quote Callout */}
      <blockquote
        dir="ltr"
        className="rounded-md border border-hairline bg-canvas-alt px-5 py-4 font-mono text-xs leading-6 text-fg-secondary sm:text-[13px]"
      >
        <p className="text-fg">
          &ldquo;I&apos;m doing a (free) operating system (just a hobby,
          won&apos;t be big and professional like gnu) for 386(486) AT
          clones.&rdquo;
        </p>
        <footer className="mt-2 text-[11px] text-fg-muted">
          — Linus Torvalds, August 25, 1991 · Helsinki, Finland
        </footer>
      </blockquote>

      {/* 4-Column Architectural Timeline */}
      <div className="grid grid-cols-1 border-t border-s border-hairline bg-surface sm:grid-cols-2 lg:grid-cols-4">
        {MILESTONES.map((item) => (
          <article
            key={item.year}
            className="flex flex-col gap-3 border-e border-b border-hairline p-6"
          >
            <span
              dir="ltr"
              className="w-fit rounded-[2px] bg-fg px-2 py-0.5 font-mono text-xs font-bold text-canvas"
            >
              {item.year}
            </span>
            <h3 className="text-base font-bold leading-[1.5] text-fg">
              {item.titleFa}
            </h3>
            <p className="text-xs leading-[1.9] text-fg-secondary">
              {renderBidiText(item.bodyFa)}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
