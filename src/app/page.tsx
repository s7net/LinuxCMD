import { HomeShowcase } from "@/components/home/HomeShowcase";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  getAllCategories,
  getAllCommands,
  getAllScenarios,
  getAllTips,
} from "@/lib/data-loader";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";

const HOME_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "fa-IR",
    description: SITE_DESCRIPTION,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/commands?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "آیا برای تمرین دستورات باید لینوکس روی سیستمم نصب باشد؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "خیر. آزمایشگاه و ماموریت‌های LinuxCMD به‌صورت کامل داخل مرورگر شما و روی یک فایل‌سیستم مجازی (VFS) اجرا می‌شوند.",
        },
      },
      {
        "@type": "Question",
        name: "از صفر شروع می‌کنم؛ بهترین مسیر یادگیری در سایت چیست؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "از بخش شروع یادگیری (/learn) و ماموریت اول شروع کنید و در ۷۷ ماموریت عملی از مبتدی تا پیشرفته و چالش‌های SRE دستورات کلیدی را در ترمینال تمرین کنید.",
        },
      },
      {
        "@type": "Question",
        name: "پیشرفت یادگیری و دستورات نشان‌شده من کجا ذخیره می‌شود؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "تمام پیشرفت، امتیاز XP و نشان‌شده‌ها به‌صورت محلی در مرورگر (localStorage) ذخیره می‌شود و قابلیت خروجی JSON دارد.",
        },
      },
      {
        "@type": "Question",
        name: "کالبدشکافی بصری دستورات چه کمکی می‌کند؟",
        acceptedAnswer: {
          "@type": "Answer",
          text: "با هاور یا کلیک روی هر بخش یک دستور لینوکس، نقش دقیق هر فلگ و آرگومان به فارسی روان توضیح داده می‌شود.",
        },
      },
    ],
  },
];

export default function HomePage() {
  const categories = getAllCategories();
  const commands = getAllCommands();
  const scenarios = getAllScenarios();
  const tips = getAllTips();

  return (
    <>
      <JsonLd data={HOME_JSON_LD} />
      <HomeShowcase
        categories={categories}
        commands={commands}
        scenarios={scenarios}
        featuredTip={tips[0]}
      />
    </>
  );
}
