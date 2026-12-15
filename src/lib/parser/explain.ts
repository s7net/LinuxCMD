import type { CommandDoc, CommandFlag, CommandToken } from "@/types/schema";
import { tokenizeCommand } from "@/lib/parser/tokenize";

interface BuiltinCommandInfo {
  titleFa: string;
  explanationFa: string;
  flags?: Record<string, string>;
}

const OPERATOR_EXPLANATIONS: Record<string, { titleFa: string; explanationFa: string }> = {
  "|": {
    titleFa: "پایپ (Pipe)",
    explanationFa:
      "خروجی دستور سمت چپ را مستقیم به‌عنوان ورودی استاندارد به دستور سمت راست منتقل می‌کند.",
  },
  ">": {
    titleFa: "تغییر مسیر خروجی (بازنویسی)",
    explanationFa:
      "خروجی دستور را به جای نمایش در ترمینال داخل فایل مقصد ذخیره می‌کند و در صورت وجود فایل، محتوای قبلی آن را بازنویسی می‌کند.",
  },
  ">>": {
    titleFa: "الحاق خروجی به انتهای فایل (Append)",
    explanationFa:
      "خروجی دستور را به انتهای فایل مقصد اضافه می‌کند بدون اینکه محتوای قبلی فایل پاک شود.",
  },
  "<": {
    titleFa: "خواندن ورودی از فایل",
    explanationFa: "محتوای فایل سمت راست را به‌عنوان ورودی استاندارد به دستور سمت چپ می‌دهد.",
  },
  "&&": {
    titleFa: "اجرای شرطی در صورت موفقیت (AND)",
    explanationFa:
      "دستور بعدی را فقط زمانی اجرا می‌کند که دستور قبلی بدون خطا (کد خروج 0) تمام شده باشد.",
  },
  "||": {
    titleFa: "اجرای شرطی در صورت خطا (OR)",
    explanationFa:
      "دستور بعدی را فقط زمانی اجرا می‌کند که دستور قبلی با خطا مواجه شده باشد.",
  },
  ";": {
    titleFa: "جداکننده دستورات متوالی",
    explanationFa:
      "دستورات را پشت سر هم اجرا می‌کند؛ حتی اگر دستور اول خطا بدهد، دستور بعدی اجرا می‌شود.",
  },
  "2>": {
    titleFa: "تغییر مسیر خطاها (stderr)",
    explanationFa: "پیام‌های خطا (Standard Error) را در فایل مقصد ذخیره می‌کند.",
  },
  "2>>": {
    titleFa: "الحاق خطاها به انتهای فایل",
    explanationFa: "پیام‌های خطا را بدون پاک کردن محتوای قبلی به انتهای فایل اضافه می‌کند.",
  },
  "2>&1": {
    titleFa: "ادغام خطاها با خروجی استاندارد",
    explanationFa:
      "جریان خطا (stderr) را با خروجی معمولی (stdout) ترکیب می‌کند تا هر دو یکجا پردازش یا ذخیره شوند.",
  },
  "&>": {
    titleFa: "ذخیره هم‌زمان خروجی و خطا در فایل",
    explanationFa: "هم خروجی عادی و هم پیام‌های خطا را یکجا به فایل مقصد می‌فرستد.",
  },
};

/**
 * Fallback dictionary for popular Linux commands & flags so live explanations
 * work even for commands not yet added to src/data/commands/.
 */
const BUILTIN_COMMANDS: Record<string, BuiltinCommandInfo> = {
  ls: {
    titleFa: "لیست کردن فایل‌ها و پوشه‌ها",
    explanationFa: "محتویات پوشه فعلی یا مسیر مشخص‌شده را نمایش می‌دهد.",
    flags: {
      "-l": "نمایش جزئیات کامل شامل مجوزها، مالک، حجم و تاریخ",
      "-a": "نمایش تمام فایل‌ها شامل فایل‌های مخفی نقطه‌دار",
      "-h": "نمایش حجم فایل‌ها به شکل خوانا (KB/MB/GB)",
      "-t": "مرتب‌سازی بر اساس جدیدترین زمان ویرایش",
      "-r": "برعکس کردن ترتیب نمایش خروجی",
      "-1": "نمایش هر فایل در یک خط جداگانه",
    },
  },
  cd: {
    titleFa: "تغییر پوشه کاری (Change Directory)",
    explanationFa: "مسیر فعلی ترمینال را به پوشه مقصد تغییر می‌دهد.",
  },
  pwd: {
    titleFa: "نمایش مسیر فعلی",
    explanationFa: "آدرس کامل پوشه‌ای که هم‌اکنون در آن قرار دارید را چاپ می‌کند.",
  },
  mkdir: {
    titleFa: "ساخت پوشه جدید",
    explanationFa: "یک یا چند دایرکتوری جدید ایجاد می‌کند.",
    flags: {
      "-p": "ساخت خودکار پوشه‌های والد در مسیر تودرتو بدون خطا",
      "-v": "نمایش پیام تایید برای هر پوشه ساخته‌شده",
    },
  },
  rm: {
    titleFa: "حذف دائمی فایل یا پوشه",
    explanationFa: "فایل یا پوشه را به‌صورت دائمی (بدون سطل زباله) حذف می‌کند.",
    flags: {
      "-r": "حذف بازگشتی پوشه و کل محتویات داخل آن",
      "-f": "حذف اجباری بدون نمایش پیام تایید یا خطای نبود فایل",
      "-i": "پرسیدن تایید از کاربر قبل از حذف هر فایل",
      "-v": "نمایش نام هر فایلی که حذف می‌شود",
    },
  },
  cp: {
    titleFa: "کپی کردن فایل یا پوشه",
    explanationFa: "از فایل یا پوشه مبدا در مسیر مقصد کپی می‌گیرد.",
    flags: {
      "-r": "کپی بازگشتی پوشه‌ها با تمام زیرپوشه‌ها",
      "-i": "پرسیدن تایید پیش از بازنویسی فایل موجود",
      "-v": "نمایش جزئیات فایل‌های کپی‌شده",
    },
  },
  mv: {
    titleFa: "جابه‌جایی یا تغییر نام",
    explanationFa: "فایل یا پوشه را منتقل می‌کند یا نام آن را تغییر می‌دهد.",
    flags: {
      "-i": "گرفتن تایید پیش از جایگزینی فایل هم‌نام",
      "-f": "بازنویسی اجباری بدون سوال",
      "-v": "نمایش گزارش انتقال",
    },
  },
  cat: {
    titleFa: "نمایش یا ترکیب محتوای فایل",
    explanationFa: "محتوای فایل‌های متنی را می‌خواند و در خروجی چاپ می‌کند.",
    flags: {
      "-n": "نمایش شماره خط در ابتدای تمام خطوط",
      "-b": "شماره‌گذاری فقط برای خطوط غیرخالی",
    },
  },
  grep: {
    titleFa: "جستجوی متن و الگو داخل فایل",
    explanationFa: "خطوطی که با عبارت یا الگوی مشخص‌شده مطابقت دارند را فیلتر و چاپ می‌کند.",
    flags: {
      "-r": "جستجوی بازگشتی در تمام فایل‌ها و زیرپوشه‌ها",
      "-n": "چاپ شماره دقیق خط کنار هر نتیجه",
      "-i": "نادیده گرفتن تفاوت حروف بزرگ و کوچک",
      "-v": "معکوس کردن فیلتر (نمایش خطوط بدون الگو)",
      "-c": "شمارش تعداد کل خطوط منطبق",
      "--line-buffered": "چاپ لحظه‌ای هر خط بدون انتظار برای پر شدن بافر",
    },
  },
  find: {
    titleFa: "جستجوی فایل‌ها و پوشه‌ها در درخت مسیر",
    explanationFa: "فایل‌ها و پوشه‌ها را بر اساس نام، نوع، حجم یا تاریخ پیدا می‌کند.",
    flags: {
      "-name": "فیلتر بر اساس الگوی نام فایل (حساس به حروف بزرگ/کوچک)",
      "-iname": "فیلتر نام فایل بدون حساسیت به حروف بزرگ و کوچک",
      "-type": "محدود کردن نتیجه به فایل (f) یا پوشه (d)",
      "-size": "فیلتر بر اساس حجم فایل (مثل +100M)",
      "-maxdepth": "تعیین حداکثر عمق جستجو در زیرپوشه‌ها",
    },
  },
  chmod: {
    titleFa: "تغییر مجوز دسترسی فایل",
    explanationFa: "مجوزهای خواندن (r)، نوشتن (w) و اجرا (x) را برای مالک، گروه و سایرین تنظیم می‌کند.",
    flags: {
      "-R": "اعمال بازگشتی مجوز روی پوشه و تمام محتویاتش",
      "-v": "نمایش گزارش فایل‌های تغییریافته",
    },
  },
  tar: {
    titleFa: "آرشیو و فشرده‌سازی فایل‌ها",
    explanationFa: "چندین فایل و پوشه را در یک فایل آرشیو بسته‌بندی یا استخراج می‌کند.",
    flags: {
      "-c": "ساخت آرشیو جدید (Create)",
      "-x": "استخراج فایل‌ها از آرشیو (Extract)",
      "-z": "استفاده از فشرده‌سازی gzip (.tar.gz)",
      "-v": "نمایش نام فایل‌ها هنگام پردازش (Verbose)",
      "-f": "مشخص کردن نام فایل آرشیو هدف (File)",
    },
  },
  head: {
    titleFa: "نمایش خطوط ابتدایی",
    explanationFa: "تعداد مشخصی از اولین خطوط فایل یا ورودی را چاپ می‌کند (پیش‌فرض ۱۰ خط).",
    flags: {
      "-n": "تعیین تعداد خطوطی که باید نمایش داده شود",
    },
  },
  tail: {
    titleFa: "نمایش خطوط انتهایی",
    explanationFa: "آخرین خطوط فایل را چاپ می‌کند؛ برای بررسی لاگ‌ها بسیار پرکاربرد است.",
    flags: {
      "-n": "تعیین تعداد خطوط انتهایی برای نمایش",
      "-f": "دنبال کردن زنده تغییرات جدید فایل (Follow)",
    },
  },
  wc: {
    titleFa: "شمارش خطوط، کلمات و بایت‌ها",
    explanationFa: "تعداد سطرها، کلمات یا کاراکترهای ورودی را محاسبه می‌کند.",
    flags: {
      "-l": "فقط شمارش تعداد خطوط",
      "-w": "فقط شمارش تعداد کلمات",
      "-c": "فقط شمارش تعداد بایت‌ها",
    },
  },
  sort: {
    titleFa: "مرتب‌سازی خطوط متن",
    explanationFa: "خطوط ورودی را به‌صورت الفبایی، عددی یا بر اساس حجم مرتب می‌کند.",
    flags: {
      "-r": "مرتب‌سازی نزولی (برعکس)",
      "-n": "مرتب‌سازی عددی واقعی",
      "-h": "مرتب‌سازی بر اساس واحدهای حجم (K, M, G)",
      "-u": "حذف خطوط تکراری هنگام مرتب‌سازی",
    },
  },
  du: {
    titleFa: "محاسبه حجم فایل‌ها و پوشه‌ها",
    explanationFa: "فضای اشغال‌شده توسط فایل‌ها و دایرکتوری‌ها را روی دیسک اندازه می‌گیرد.",
    flags: {
      "-s": "نمایش فقط جمع کل هر مسیر (Summary)",
      "-h": "نمایش حجم با واحدهای خوانا (KB/MB/GB)",
    },
  },
  echo: {
    titleFa: "چاپ متن یا متغیر محیطی",
    explanationFa: "رشته متنی یا مقدار یک متغیر را به خروجی استاندارد می‌فرستد.",
  },
  curl: {
    titleFa: "ارسال درخواست شبکه (HTTP/API)",
    explanationFa: "برای دریافت محتوا، تست API و دانلود فایل از URL در خط فرمان استفاده می‌شود.",
    flags: {
      "-s": "حالت بی‌صدا بدون نوار پیشرفت (Silent)",
      "-I": "دریافت فقط هدرهای پاسخ HTTP",
      "-X": "مشخص کردن متد HTTP مثل POST یا DELETE",
      "-H": "افزودن هدر سفارشی به درخواست",
      "-o": "ذخیره خروجی در فایل مشخص",
    },
  },
  git: {
    titleFa: "سیستم کنترل نسخه Git",
    explanationFa: "مدیریت تاریخچه کد، شاخه‌ها (Branch) و همگام‌سازی مخازن پروژه.",
  },
  apt: {
    titleFa: "مدیر بسته APT (اوبونتو/دبیان)",
    explanationFa: "نصب، به‌روزرسانی و حذف نرم‌افزارها در توزیع‌های مبتنی بر دبیان.",
  },
  docker: {
    titleFa: "مدیریت کانتینرها با Docker",
    explanationFa: "ساخت، اجرا و مدیریت ایمیج‌ها و کانتینرهای داکر.",
  },
  systemctl: {
    titleFa: "مدیریت سرویس‌های سیستم (systemd)",
    explanationFa: "شروع، توقف، ریستارت و بررسی وضعیت سرویس‌های پس‌زمینه لینوکس.",
  },
};

function findFlagInCommandDoc(flagPart: string, doc?: CommandDoc): CommandFlag | undefined {
  if (!doc) return undefined;
  return doc.flags.find((item) => {
    const variants = item.flag.split(",").map((v) => v.trim());
    return variants.includes(flagPart);
  });
}

function lookupSingleFlagDescription(
  flagPart: string,
  commandName: string | undefined,
  doc?: CommandDoc
): string | undefined {
  const fromDoc = findFlagInCommandDoc(flagPart, doc);
  if (fromDoc) return fromDoc.descriptionFa;

  if (commandName) {
    const builtin = BUILTIN_COMMANDS[commandName.toLowerCase()];
    const fromBuiltin = builtin?.flags?.[flagPart];
    if (fromBuiltin) return fromBuiltin;
  }

  return undefined;
}

function explainFlagToken(
  part: string,
  commandName: string | undefined,
  doc?: CommandDoc
): { titleFa: string; explanationFa: string } {
  // Strip value from --key=value flags for lookup
  const eqIndex = part.indexOf("=");
  const lookupKey = eqIndex > 0 ? part.slice(0, eqIndex) : part;

  // 1. Direct exact flag match (e.g. -r, --recursive, -name, --line-buffered)
  const exactDesc = lookupSingleFlagDescription(lookupKey, commandName, doc);
  if (exactDesc) {
    return {
      titleFa: `فلگ ${part}`,
      explanationFa: exactDesc,
    };
  }

  // 2. Combined short flags (e.g. -la, -rn, -xzvf, -rf)
  if (/^-[a-zA-Z0-9]{2,}$/.test(part) && !part.startsWith("--")) {
    const chars = part.slice(1).split("");
    const partsExplained: string[] = [];
    let matchedCount = 0;

    for (const ch of chars) {
      const shortFlag = `-${ch}`;
      const desc = lookupSingleFlagDescription(shortFlag, commandName, doc);
      if (desc) {
        matchedCount += 1;
        partsExplained.push(`«${shortFlag}»: ${desc}`);
      } else {
        partsExplained.push(`«${shortFlag}»: سوییچ کوتاه دستور ${commandName ?? ""}`.trim());
      }
    }

    if (matchedCount > 0) {
      return {
        titleFa: `ترکیب ${chars.length} فلگ (${part})`,
        explanationFa: partsExplained.join(" • "),
      };
    }
  }

  // 3. Generic fallback for unknown flags
  return {
    titleFa: `فلگ / سوییچ ${part}`,
    explanationFa: commandName
      ? `تنظیم یا گزینه‌ای است که رفتار دستور ${commandName} را سفارشی می‌کند.`
      : "فلگ یا سوییچی است که نحوه اجرای دستور را تغییر می‌دهد.",
  };
}

function explainArgumentToken(
  part: string,
  commandName: string | undefined
): { titleFa: string; explanationFa: string } {
  if (part === ".") {
    return {
      titleFa: "پوشه فعلی",
      explanationFa: "نقطه (.) همیشه به دایرکتوری جاری که هم‌اکنون در آن هستید اشاره دارد.",
    };
  }
  if (part === "..") {
    return {
      titleFa: "پوشه والد",
      explanationFa: "دو نقطه (..) به پوشه یک سطح بالاتر در درخت دایرکتوری‌ها اشاره می‌کند.",
    };
  }
  if (part === "~" || part.startsWith("~/")) {
    return {
      titleFa: "مسیر پوشه خانگی (Home)",
      explanationFa: "نماد ~ مخفف مسیر پوشه خانگی کاربر فعلی (مثل /home/student) است.",
    };
  }
  if (part === "-") {
    return {
      titleFa: commandName === "cd" ? "بازگشت به پوشه قبلی" : "ورودی/خروجی استاندارد",
      explanationFa:
        commandName === "cd"
          ? "شما را سریع به آخرین پوشه‌ای که قبل از این در آن بودید برمی‌گرداند."
          : "به‌عنوان نشانگر ورودی/خروجی استاندارد (stdin/stdout) استفاده می‌شود.",
    };
  }
  if (commandName === "chmod" && (/^[0-7]{3,4}$/.test(part) || /^[ugoa]*[+-=][rwxXst]+$/.test(part))) {
    return {
      titleFa: `الگوی مجوز (${part})`,
      explanationFa:
        "سطح دسترسی خواندن (r)، نوشتن (w) و اجرا (x) را برای فایل یا پوشه مقصد مشخص می‌کند.",
    };
  }
  if ((part.startsWith('"') && part.endsWith('"')) || (part.startsWith("'") && part.endsWith("'"))) {
    return {
      titleFa: "رشته متنی / الگو",
      explanationFa:
        "عبارت داخل کوتیشن به‌عنوان یک آرگومان واحد (حتی در صورت داشتن فاصله یا کاراکتر خاص) به دستور ارسال می‌شود.",
    };
  }
  if (part.includes("/") || part.includes(".")) {
    return {
      titleFa: "مسیر فایل یا پوشه",
      explanationFa: `مسیر یا نام فایلی که دستور ${commandName ?? ""} روی آن عمل می‌کند.`.trim(),
    };
  }
  if (/^\d+$/.test(part)) {
    return {
      titleFa: "مقدار عددی",
      explanationFa: `پارامتر عددی (${part}) برای تنظیم تعداد، پورت یا محدوده دستور.`,
    };
  }

  return {
    titleFa: "آرگومان ورودی",
    explanationFa: commandName
      ? `ورودی یا هدف عملیات برای دستور ${commandName}.`
      : "آرگومان ورودی دستور.",
  };
}

/**
 * Parses and explains any shell command string into color-coded Persian CommandTokens.
 * Accepts optional CommandDoc[] from src/data/commands/ to enrich explanations.
 */
export function explainCommand(
  input: string,
  commands: CommandDoc[] = []
): CommandToken[] {
  const rawTokens = tokenizeCommand(input);
  const commandsByName = new Map<string, CommandDoc>();
  for (const cmd of commands) {
    commandsByName.set(cmd.name.toLowerCase(), cmd);
  }

  return rawTokens.map((raw): CommandToken => {
    const { part, role, commandContext } = raw;

    if (role === "sudo") {
      return {
        part,
        role: "sudo",
        titleFa: "اجرا با دسترسی مدیر (Root)",
        explanationFa:
          "دستور بعدی را با اختیارات کامل مدیر سیستم (Superuser) اجرا می‌کند؛ هنگام استفاده با آن دقت کنید.",
      };
    }

    if (role === "operator") {
      const opInfo = OPERATOR_EXPLANATIONS[part] ?? {
        titleFa: `عملگر شل (${part})`,
        explanationFa: "عملگر کنترلی برای اتصال یا تغییر مسیر ورودی و خروجی دستورات در شل.",
      };
      return {
        part,
        role: "operator",
        ...opInfo,
      };
    }

    if (role === "command") {
      const doc = commandsByName.get(part.toLowerCase());
      if (doc) {
        return {
          part,
          role: "command",
          titleFa: `دستور ${doc.name}`,
          explanationFa: doc.tldrFa,
        };
      }
      const builtin = BUILTIN_COMMANDS[part.toLowerCase()];
      if (builtin) {
        return {
          part,
          role: "command",
          titleFa: builtin.titleFa,
          explanationFa: builtin.explanationFa,
        };
      }
      return {
        part,
        role: "command",
        titleFa: `دستور ${part}`,
        explanationFa: `برنامه یا دستور اجرایی ${part} که توسط شل فراخوانی می‌شود.`,
      };
    }

    if (role === "subcommand") {
      return {
        part,
        role: "subcommand",
        titleFa: `زیر دستور ${part}`,
        explanationFa: commandContext
          ? `عملیات مشخص «${part}» که زیرمجموعه ابزار ${commandContext} اجرا می‌شود.`
          : `زیر دستور اجرایی ${part}.`,
      };
    }

    if (role === "flag") {
      const doc = commandContext ? commandsByName.get(commandContext.toLowerCase()) : undefined;
      const explained = explainFlagToken(part, commandContext, doc);
      return {
        part,
        role: "flag",
        ...explained,
      };
    }

    const argInfo = explainArgumentToken(part, commandContext);
    return {
      part,
      role: "argument",
      ...argInfo,
    };
  });
}
