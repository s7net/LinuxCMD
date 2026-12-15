import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/vazirmatn";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { GlobalSearchModal } from "@/components/layout/GlobalSearchModal";
import { ScrollRuler } from "@/components/layout/ScrollRuler";
import { PageTransition } from "@/components/layout/PageTransition";
import { TopRouteProgress } from "@/components/layout/TopRouteProgress";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";
import {
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";
import {
  getAllCategories,
  getAllCommands,
  getAllScenarios,
  getAllTips,
} from "@/lib/data-loader";
import { buildSearchItems } from "@/lib/search-index";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: "education",
  keywords: [
    "لینوکس",
    "دستورات لینوکس",
    "آموزش لینوکس فارسی",
    "ترمینال لینوکس",
    "چیت شیت لینوکس",
    "Linux commands",
    "LinuxCMD",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    type: "website",
    locale: "fa_IR",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem('linucmd-theme');
    var theme = stored === 'light' ? 'light' : 'dark';
    var root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const searchItems = buildSearchItems({
    commands: getAllCommands(),
    categories: getAllCategories(),
    scenarios: getAllScenarios(),
    tips: getAllTips(),
  });

  return (
    <html lang="fa" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <Header />
          <TopRouteProgress />
          <ScrollRuler />
          <ServiceWorkerRegister />
          <GlobalSearchModal items={searchItems} />
          <main className="flex flex-1 flex-col">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
