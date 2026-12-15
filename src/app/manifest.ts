import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LinuxCMD — آموزش تعاملی و فارسی دستورات لینوکس",
    short_name: "LinuxCMD",
    description:
      "پلتفرم تعاملی و فارسی یادگیری دستورات لینوکس با کالبدشکافی بصری، مرجع کامل ۳۰ دسته‌بندی و ترمینال شبیه‌سازی‌شده در مرورگر.",
    start_url: "/",
    display: "standalone",
    background_color: "#09090b",
    theme_color: "#059669",
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: "/images/tux-mascot.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
