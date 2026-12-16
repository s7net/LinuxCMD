export interface HttpStatusSpec {
  code: string;
  errno: string;
  enTitle: string;
  titleFa: string;
  descriptionFa: string;
  terminalCmd: string;
  terminalOut: string;
}

export const HTTP_STATUS_SPECS: Record<string, HttpStatusSpec> = {
  "400": {
    code: "400",
    errno: "EINVAL",
    enTitle: "Bad Request",
    titleFa: "درخواست نامعتبر است",
    descriptionFa:
      "ساختار یا پارامترهای ارسال‌شده در این درخواست قابل پردازش نیستند. آدرس یا ورودی خود را دوباره بررسی کنید.",
    terminalCmd: "curl -X POST https://linuxcmd.runs7.ir/api --data '{broken'",
    terminalOut: "curl: (400) EINVAL — Invalid argument syntax",
  },
  "401": {
    code: "401",
    errno: "EPERM",
    enTitle: "Unauthorized",
    titleFa: "احراز هویت انجام نشده است",
    descriptionFa:
      "برای دسترسی به این بخش باید ابتدا هویت خود را تایید کنید یا دوباره به حساب گیتهاب متصل شوید.",
    terminalCmd: "ssh student@linuxcmd.runs7.ir",
    terminalOut: "Permission denied (publickey). — احراز هویت لازم است",
  },
  "403": {
    code: "403",
    errno: "EACCES",
    enTitle: "Forbidden",
    titleFa: "دسترسی به این مسیر مجاز نیست",
    descriptionFa:
      "شما مجوز لازم برای مشاهده یا اجرای این درخواست را ندارید؛ دقیقاً مثل خواندن فایلی که مجوز chmod 600 آن متعلق به کاربر دیگری است.",
    terminalCmd: "cat /etc/shadow",
    terminalOut: "cat: /etc/shadow: Permission denied (EACCES)",
  },
  "404": {
    code: "404",
    errno: "ENOENT",
    enTitle: "Not Found",
    titleFa: "صفحه مورد نظر پیدا نشد",
    descriptionFa:
      "مسیری که دنبال آن هستید در فایل‌سیستم این سایت وجود ندارد یا به آدرس دیگری منتقل شده است.",
    terminalCmd: "cd /requested/path",
    terminalOut: "bash: cd: /requested/path: No such file or directory",
  },
  "429": {
    code: "429",
    errno: "EAGAIN",
    enTitle: "Too Many Requests",
    titleFa: "تعداد درخواست‌ها بیش از حد مجاز است",
    descriptionFa:
      "در بازه زمانی کوتاه درخواست‌های زیادی ارسال کرده‌اید. چند ثانیه صبر کنید و دوباره تلاش کنید.",
    terminalCmd: "curl -I https://api.github.com/gists",
    terminalOut: "HTTP/2 429 — Rate limit exceeded (try again shortly)",
  },
  "500": {
    code: "500",
    errno: "EIO",
    enTitle: "Internal Server Error",
    titleFa: "خطای غیرمنتظره در اجرا رخ داد",
    descriptionFa:
      "مشکلی در پردازش این صفحه پیش آمده است. می‌توانید صفحه را دوباره بارگذاری کنید یا به صفحه اصلی برگردید.",
    terminalCmd: "systemctl status linuxcmd.service",
    terminalOut: "Active: failed (Result: exit-code 1) — Internal error",
  },
  "502": {
    code: "502",
    errno: "ECONNREFUSED",
    enTitle: "Bad Gateway",
    titleFa: "پاسخ نامعتبر از سرویس بالادستی",
    descriptionFa:
      "سرویس میانی نتوانست پاسخ سالمی از سرور مقصد دریافت کند. لطفاً لحظاتی بعد مجدداً تلاش کنید.",
    terminalCmd: "curl -I http://127.0.0.1:8080/health",
    terminalOut: "nginx: upstream prematurely closed connection (502)",
  },
  "503": {
    code: "503",
    errno: "EBUSY",
    enTitle: "Service Unavailable",
    titleFa: "سرویس موقتاً در دسترس نیست",
    descriptionFa:
      "سرویس در حال به‌روزرسانی یا نگهداری کوتاه‌مدت است و تا لحظاتی دیگر دوباره بالا می‌آید.",
    terminalCmd: "uptime && systemctl is-system-running",
    terminalOut: "maintenance — سرویس موقتاً در حالت به‌روزرسانی است",
  },
};

export const SUPPORTED_STATUS_CODES = Object.keys(HTTP_STATUS_SPECS);
