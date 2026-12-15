import type { Difficulty } from "@/types/schema";

export type QuizCategoryId =
  | "files"
  | "text"
  | "system"
  | "network"
  | "devops";

export interface QuizQuestion {
  id: string;
  category: QuizCategoryId;
  difficulty: Difficulty;
  promptFa: string;
  options: string[];
  correctAnswer: string;
  acceptedPattern: RegExp;
  explanationFa: string;
}

export const QUIZ_CATEGORIES: { id: "all" | QuizCategoryId; labelFa: string }[] =
  [
    { id: "all", labelFa: "همه مباحث" },
    { id: "files", labelFa: "فایل و ناوبری" },
    { id: "text", labelFa: "متن و جستجو" },
    { id: "system", labelFa: "سیستم و مجوزها" },
    { id: "network", labelFa: "شبکه و سرویس" },
    { id: "devops", labelFa: "پایپ و DevOps" },
  ];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ===================== 1. FILES & NAVIGATION (10) =====================
  {
    id: "q-files-1",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "برای دیدن تمام فایل‌ها (حتی فایل‌های مخفی مثل .env) همراه با جزئیات و مجوزها چه دستوری می‌زنید؟",
    options: ["ls -la", "ls -h", "dir -a", "cat -a"],
    correctAnswer: "ls -la",
    acceptedPattern: /^ls\s+(-la|-al|-a\s+-l|-l\s+-a)$/,
    explanationFa:
      "فلگ -l جزئیات و مجوزها و فلگ -a فایل‌های مخفی (نقطه‌دار) را نمایش می‌دهد.",
  },
  {
    id: "q-files-2",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "کدام دستور مسیر کامل پوشه‌ای که الان در آن قرار دارید را چاپ می‌کند؟",
    options: ["pwd", "cd .", "whoami", "ls -d"],
    correctAnswer: "pwd",
    acceptedPattern: /^pwd$/,
    explanationFa:
      "دستور pwd مخفف Print Working Directory است و مسیر مطلق پوشه فعلی را نشان می‌دهد.",
  },
  {
    id: "q-files-3",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "چطور پوشه‌های تودرتوی app/src/components را با یک دستور می‌سازید بدون اینکه اگر پوشه والد وجود نداشت خطا بدهد؟",
    options: [
      "mkdir -p app/src/components",
      "mkdir -r app/src/components",
      "touch -p app/src/components",
      "mkdir app/src/components",
    ],
    correctAnswer: "mkdir -p app/src/components",
    acceptedPattern: /^mkdir\s+-p\s+app\/src\/components\/?$/,
    explanationFa:
      "فلگ -p در mkdir تمام پوشه‌های میانی را به‌صورت خودکار می‌سازد و در صورت وجود قبلی خطا نمی‌دهد.",
  },
  {
    id: "q-files-4",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "برای بازگشت سریع به پوشه‌ای که درست قبل از پوشه فعلی در آن بودید چه دستوری می‌زنید؟",
    options: ["cd -", "cd ..", "cd ~", "cd /"],
    correctAnswer: "cd -",
    acceptedPattern: /^cd\s+-$/,
    explanationFa:
      "دستور cd - شما را بین پوشه فعلی و آخرین پوشه قبلی ($OLDPWD) جابه‌جا می‌کند.",
  },
  {
    id: "q-files-5",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "برای ساخت یک فایل خالی جدید به نام notes.txt در پوشه فعلی کدام دستور استاندارد است؟",
    options: [
      "touch notes.txt",
      "mkdir notes.txt",
      "new notes.txt",
      "cat notes.txt",
    ],
    correctAnswer: "touch notes.txt",
    acceptedPattern: /^touch\s+notes\.txt$/,
    explanationFa:
      "دستور touch اگر فایل وجود نداشته باشد آن را خالی می‌سازد و اگر وجود داشته باشد زمان تغییر آن را به‌روز می‌کند.",
  },
  {
    id: "q-files-6",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "چطور کل پوشه assets را همراه با تمام فایل‌ها و زیرپوشه‌هایش در مسیر backup/ کپی می‌کنید؟",
    options: [
      "cp -r assets backup/",
      "cp assets backup/",
      "mv -r assets backup/",
      "copy -a assets backup/",
    ],
    correctAnswer: "cp -r assets backup/",
    acceptedPattern: /^cp\s+(-r|-R|-a|-rf)\s+assets\/?\s+backup\/?$/,
    explanationFa:
      "برای کپی کردن پوشه‌ها باید فلگ بازگشتی -r (یا -a برای حفظ مجوزها) را به cp بدهید.",
  },
  {
    id: "q-files-7",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "چطور نام فایل old.conf را به new.conf تغییر می‌دهید؟",
    options: [
      "mv old.conf new.conf",
      "ren old.conf new.conf",
      "cp old.conf new.conf",
      "rm old.conf new.conf",
    ],
    correctAnswer: "mv old.conf new.conf",
    acceptedPattern: /^mv\s+old\.conf\s+new\.conf$/,
    explanationFa:
      "در لینوکس دستور mv هم برای جابه‌جایی فایل و هم برای تغییر نام آن استفاده می‌شود.",
  },
  {
    id: "q-files-8",
    category: "files",
    difficulty: "beginner",
    promptFa:
      "برای حذف کامل پوشه غیرخالی tmp_cache و همه محتویات داخل آن بدون پرسیدن تایید چه دستوری می‌زنید؟",
    options: [
      "rm -rf tmp_cache",
      "rmdir tmp_cache",
      "rm tmp_cache",
      "del -r tmp_cache",
    ],
    correctAnswer: "rm -rf tmp_cache",
    acceptedPattern: /^rm\s+(-rf|-fr|-r\s+-f|-f\s+-r)\s+tmp_cache\/?$/,
    explanationFa:
      "فلگ -r پوشه را بازگشتی حذف می‌کند و -f از پرسیدن تایید جلوگیری می‌کند؛ هنگام استفاده از rm -rf همیشه مسیر را دو بار چک کنید.",
  },
  {
    id: "q-files-9",
    category: "files",
    difficulty: "intermediate",
    promptFa:
      "برای ساخت یک لینک نمادین (Symbolic Link) به نام current که به پوشه /var/www/v2 اشاره کند چه دستوری می‌زنید؟",
    options: [
      "ln -s /var/www/v2 current",
      "ln /var/www/v2 current",
      "cp -l /var/www/v2 current",
      "link -s current /var/www/v2",
    ],
    correctAnswer: "ln -s /var/www/v2 current",
    acceptedPattern: /^ln\s+-s(f|fn)?\s+\/var\/www\/v2\s+current$/,
    explanationFa:
      "دستور ln -s <مقصد> <نام_لینک> یک میانبر نمادین می‌سازد که در دیپلوی بدون قطعی (Zero-Downtime) بسیار پرکاربرد است.",
  },
  {
    id: "q-files-10",
    category: "files",
    difficulty: "intermediate",
    promptFa:
      "برای دیدن جزئیات دقیق یک فایل مثل حجم بایتی، Inode و زمان آخرین تغییر کدام دستور مناسب‌تر است؟",
    options: ["stat app.conf", "file app.conf", "head app.conf", "which app.conf"],
    correctAnswer: "stat app.conf",
    acceptedPattern: /^stat\s+app\.conf$/,
    explanationFa:
      "دستور stat متادیتای کامل فایل شامل حجم دقیق، مجوز عددی و متنی، UID/GID و زمان‌های Access/Modify را نشان می‌دهد.",
  },

  // ===================== 2. TEXT & SEARCH (10) =====================
  {
    id: "q-text-1",
    category: "text",
    difficulty: "beginner",
    promptFa:
      "چطور فقط ۱۰ خط آخر فایل لاگ app.log را مشاهده می‌کنید؟",
    options: [
      "tail -n 10 app.log",
      "head -n 10 app.log",
      "cat -10 app.log",
      "wc -l app.log",
    ],
    correctAnswer: "tail -n 10 app.log",
    acceptedPattern: /^tail(\s+-n\s*10|\s+-10)?\s+app\.log$/,
    explanationFa:
      "دستور tail انتهای فایل را می‌خواند و با -n تعداد خطوط را مشخص می‌کنیم.",
  },
  {
    id: "q-text-2",
    category: "text",
    difficulty: "beginner",
    promptFa:
      "برای خواندن فقط ۵ خط اول فایل data.csv کدام دستور را اجرا می‌کنید؟",
    options: [
      "head -n 5 data.csv",
      "tail -n 5 data.csv",
      "cat -n 5 data.csv",
      "less -5 data.csv",
    ],
    correctAnswer: "head -n 5 data.csv",
    acceptedPattern: /^head\s+(-n\s*5|-5)\s+data\.csv$/,
    explanationFa:
      "دستور head ابتدای فایل را نمایش می‌دهد و برای بررسی هدر فایل‌های CSV عالی است.",
  },
  {
    id: "q-text-3",
    category: "text",
    difficulty: "beginner",
    promptFa:
      "چطور فایل لاگ access.log را به‌صورت زنده (Real-Time) دنبال می‌کنید تا هر خط جدید فوراً چاپ شود؟",
    options: [
      "tail -f access.log",
      "cat -f access.log",
      "head -f access.log",
      "watch access.log",
    ],
    correctAnswer: "tail -f access.log",
    acceptedPattern: /^tail\s+-[fF]\s+access\.log$/,
    explanationFa:
      "فلگ -f (Follow) در tail فایل را باز نگه می‌دارد و هر خط جدیدی که به انتهای لاگ اضافه شود را لحظه‌ای نشان می‌دهد.",
  },
  {
    id: "q-text-4",
    category: "text",
    difficulty: "beginner",
    promptFa:
      "چطور کلمه error را بدون حساسیت به حروف کوچک و بزرگ (Case-Insensitive) در فایل app.log جستجو می‌کنید؟",
    options: [
      "grep -i error app.log",
      "grep -v error app.log",
      "grep -c error app.log",
      "find -i error app.log",
    ],
    correctAnswer: "grep -i error app.log",
    acceptedPattern: /^grep\s+-i\s+["']?error["']?\s+app\.log$/,
    explanationFa:
      "فلگ -i در grep باعث می‌شود error، ERROR و Error همگی پیدا شوند.",
  },
  {
    id: "q-text-5",
    category: "text",
    difficulty: "intermediate",
    promptFa:
      "کدام دستور تمام خطوط فایل config.ini را نمایش می‌دهد به‌جز خطوطی که شامل # هستند (فیلتر معکوس)؟",
    options: [
      `grep -v "#" config.ini`,
      `grep -i "#" config.ini`,
      `grep -n "#" config.ini`,
      `sed -v "#" config.ini`,
    ],
    correctAnswer: `grep -v "#" config.ini`,
    acceptedPattern: /^grep\s+-v\s+["']?#["']?\s+config\.ini$/,
    explanationFa:
      "فلگ -v (Invert Match) در grep تمام خطوطی را چاپ می‌کند که با الگو تطابق ندارند؛ برای حذف کامنت‌ها بسیار کاربردی است.",
  },
  {
    id: "q-text-6",
    category: "text",
    difficulty: "intermediate",
    promptFa:
      "چطور تمام فایل‌هایی با پسوند .log را در پوشه /var/log و زیرپوشه‌های آن پیدا می‌کنید؟",
    options: [
      `find /var/log -name "*.log"`,
      `grep -r "*.log" /var/log`,
      `ls -r /var/log/*.log`,
      `locate -f /var/log .log`,
    ],
    correctAnswer: `find /var/log -name "*.log"`,
    acceptedPattern: /^find\s+\/var\/log\s+(-type\s+f\s+)?-name\s+["']\*\.log["']$/,
    explanationFa:
      "دستور find به‌صورت بازگشتی در درخت پوشه‌ها می‌گردد و با -name نام فایل‌ها را تطبیق می‌دهد.",
  },
  {
    id: "q-text-7",
    category: "text",
    difficulty: "intermediate",
    promptFa:
      "چطور ستون دوم فایل users.csv را که ستون‌هایش با کاما (,) جدا شده‌اند استخراج می‌کنید؟",
    options: [
      `cut -d "," -f 2 users.csv`,
      `cut -f "," -d 2 users.csv`,
      `sort -d "," -f 2 users.csv`,
      `grep -f 2 users.csv`,
    ],
    correctAnswer: `cut -d "," -f 2 users.csv`,
    acceptedPattern: /^cut\s+-d\s*["']?,["']?\s+-f\s*2\s+users\.csv$/,
    explanationFa:
      "در cut فلگ -d جداکننده (Delimiter) و فلگ -f شماره ستون (Field) را مشخص می‌کند.",
  },
  {
    id: "q-text-8",
    category: "text",
    difficulty: "intermediate",
    promptFa:
      "کدام دستور تمام تکرارهای کلمه http را در فایل urls.txt به https جایگزین و در خروجی چاپ می‌کند؟",
    options: [
      `sed 's/http/https/g' urls.txt`,
      `grep 's/http/https/g' urls.txt`,
      `tr 'http' 'https' urls.txt`,
      `replace http https urls.txt`,
    ],
    correctAnswer: `sed 's/http/https/g' urls.txt`,
    acceptedPattern: /^sed\s+["']s\/http\/https\/g["']\s+urls\.txt$/,
    explanationFa:
      "الگوی s/old/new/g در sed تمام رخدادهای old در هر خط را با new جایگزین می‌کند.",
  },
  {
    id: "q-text-9",
    category: "text",
    difficulty: "intermediate",
    promptFa:
      "چطور خطوط فایل numbers.txt را بر اساس مقدار عددی از بزرگ به کوچک مرتب می‌کنید؟",
    options: [
      "sort -nr numbers.txt",
      "sort -a numbers.txt",
      "uniq -nr numbers.txt",
      "sort -u numbers.txt",
    ],
    correctAnswer: "sort -nr numbers.txt",
    acceptedPattern: /^sort\s+(-nr|-rn|-n\s+-r|-r\s+-n)\s+numbers\.txt$/,
    explanationFa:
      "فلگ -n مرتب‌سازی عددی (Numeric) و فلگ -r ترتیب نزولی (Reverse) را فعال می‌کند.",
  },
  {
    id: "q-text-10",
    category: "text",
    difficulty: "advanced",
    promptFa:
      "چطور ستون اول و سوم فایل metrics.txt (جداشده با فاصله) را با awk چاپ می‌کنید؟",
    options: [
      `awk '{print $1, $3}' metrics.txt`,
      `awk '{cut $1, $3}' metrics.txt`,
      `sed '{print $1, $3}' metrics.txt`,
      `grep '{$1, $3}' metrics.txt`,
    ],
    correctAnswer: `awk '{print $1, $3}' metrics.txt`,
    acceptedPattern: /^awk\s+['"]\{print\s+\$1,\s*\$3\}['"]\s+metrics\.txt$/,
    explanationFa:
      "در awk هر خط خودکار به ستون‌های $1، $2، $3 و... تقسیم می‌شود و دستور print آن‌ها را چاپ می‌کند.",
  },

  // ===================== 3. SYSTEM & PERMISSIONS (9) =====================
  {
    id: "q-sys-1",
    category: "system",
    difficulty: "beginner",
    promptFa:
      "برای اینکه فایل deploy.sh قابل اجرا شود چه دستوری می‌زنید؟",
    options: [
      "chmod +x deploy.sh",
      "chown +x deploy.sh",
      "run deploy.sh",
      "chmod 600 deploy.sh",
    ],
    correctAnswer: "chmod +x deploy.sh",
    acceptedPattern: /^chmod\s+(\+x|755|700|u\+x)\s+deploy\.sh$/,
    explanationFa:
      "دستور chmod +x مجوز اجرا (Execute) را به اسکریپت اضافه می‌کند تا با ./deploy.sh اجرا شود.",
  },
  {
    id: "q-sys-2",
    category: "system",
    difficulty: "intermediate",
    promptFa:
      "کلید خصوصی SSH (فایل id_ed25519) فقط باید برای مالک فایل قابل خواندن و نوشتن باشد؛ کدام مجوز عددی استاندارد است؟",
    options: [
      "chmod 600 id_ed25519",
      "chmod 777 id_ed25519",
      "chmod 644 id_ed25519",
      "chmod 755 id_ed25519",
    ],
    correctAnswer: "chmod 600 id_ed25519",
    acceptedPattern: /^chmod\s+600\s+id_ed25519$/,
    explanationFa:
      "کد 600 یعنی rw------- (فقط مالک بخواند و بنویسد). اگر کلید SSH مجوز بازتر داشته باشد، کلاینت SSH آن را رد می‌کند.",
  },
  {
    id: "q-sys-3",
    category: "system",
    difficulty: "beginner",
    promptFa:
      "برای دیدن فضای خالی دیسک‌ها و پارتیشن‌ها به شکل خوانا (گیگابایت/مگابایت) کدام دستور را می‌زنید؟",
    options: ["df -h", "du -h", "free -h", "ls -h"],
    correctAnswer: "df -h",
    acceptedPattern: /^df\s+-h$/,
    explanationFa:
      "دستور df -h (Disk Free) وضعیت فضای کل، مصرف‌شده و آزاد هر فایل‌سیستم را با واحد خوانا (Human-Readable) نشان می‌دهد.",
  },
  {
    id: "q-sys-4",
    category: "system",
    difficulty: "beginner",
    promptFa:
      "چطور فقط مجموع حجم اشغال‌شده توسط پوشه /var/www را به‌صورت خلاصه و خوانا می‌بینید؟",
    options: [
      "du -sh /var/www",
      "df -sh /var/www",
      "ls -sh /var/www",
      "stat -h /var/www",
    ],
    correctAnswer: "du -sh /var/www",
    acceptedPattern: /^du\s+(-sh|-hs|-s\s+-h|-h\s+-s)\s+\/var\/www\/?$/,
    explanationFa:
      "در du فلگ -s فقط جمع کل پوشه را نشان می‌دهد و -h آن را به مگابایت/گیگابایت تبدیل می‌کند.",
  },
  {
    id: "q-sys-5",
    category: "system",
    difficulty: "beginner",
    promptFa:
      "کدام دستور میزان حافظه RAM و Swap آزاد و مصرف‌شده سرور را با واحد خوانا نمایش می‌دهد؟",
    options: ["free -h", "mem -h", "df -h", "uptime -m"],
    correctAnswer: "free -h",
    acceptedPattern: /^free\s+-(h|m|g)$/,
    explanationFa:
      "دستور free -h وضعیت حافظه رم، کش و Swap را نمایش می‌دهد (ستون available حافظه واقعی در دسترس برنامه‌هاست).",
  },
  {
    id: "q-sys-6",
    category: "system",
    difficulty: "intermediate",
    promptFa:
      "برای دیدن لیست کامل تمام پردازش‌های در حال اجرا روی سیستم با نام کاربر و مصرف CPU/RAM چه دستوری می‌زنید؟",
    options: ["ps aux", "ls -proc", "kill -l", "id -a"],
    correctAnswer: "ps aux",
    acceptedPattern: /^ps\s+(aux|-ef)$/,
    explanationFa:
      "دستور ps aux (یا ps -ef) عکس لحظه‌ای تمام پردازش‌های سیستم را همراه با PID و فرمان اجراشده نمایش می‌دهد.",
  },
  {
    id: "q-sys-7",
    category: "system",
    difficulty: "intermediate",
    promptFa:
      "چطور مالک و گروه پوشه /var/www/site را به‌صورت بازگشتی به www-data:www-data تغییر می‌دهید؟",
    options: [
      "sudo chown -R www-data:www-data /var/www/site",
      "sudo chmod -R www-data:www-data /var/www/site",
      "sudo usermod www-data /var/www/site",
      "chown -f www-data /var/www/site",
    ],
    correctAnswer: "sudo chown -R www-data:www-data /var/www/site",
    acceptedPattern:
      /^(sudo\s+)?chown\s+-R\s+www-data:www-data\s+\/var\/www\/site\/?$/,
    explanationFa:
      "دستور chown مالک و گروه فایل‌ها را تغییر می‌دهد و فلگ -R آن را به همه فایل‌های داخل پوشه اعمال می‌کند.",
  },
  {
    id: "q-sys-8",
    category: "system",
    difficulty: "intermediate",
    promptFa:
      "یک پردازش با PID 4821 هنگ کرده و به سیگنال عادی پاسخ نمی‌دهد؛ چطور آن را به‌صورت اجباری متوقف می‌کنید؟",
    options: [
      "kill -9 4821",
      "kill -1 4821",
      "stop 4821",
      "rm -f 4821",
    ],
    correctAnswer: "kill -9 4821",
    acceptedPattern: /^(sudo\s+)?kill\s+(-9|-SIGKILL|-KILL)\s+4821$/,
    explanationFa:
      "سیگنال 9 (SIGKILL) پردازش را فوراً توسط کرنل متوقف می‌کند؛ البته همیشه ابتدا kill عادی (SIGTERM) را امتحان کنید.",
  },
  {
    id: "q-sys-9",
    category: "system",
    difficulty: "beginner",
    promptFa:
      "برای دیدن نسخه دقیق کرنل لینوکس و معماری پردازنده (مثل x86_64) چه دستوری می‌زنید؟",
    options: ["uname -a", "hostname -v", "whoami -a", "kernel --version"],
    correctAnswer: "uname -a",
    acceptedPattern: /^uname\s+-(a|r)$/,
    explanationFa:
      "دستور uname -a تمام اطلاعات هسته شامل نام سیستم، نسخه کرنل و معماری سخت‌افزار را چاپ می‌کند.",
  },

  // ===================== 4. NETWORK, SERVICES & ARCHIVE (8) =====================
  {
    id: "q-net-1",
    category: "network",
    difficulty: "intermediate",
    promptFa:
      "کدام دستور تمام پورت‌های باز TCP/UDP سرور و برنامه مرتبط با هر پورت را نشان می‌دهد؟",
    options: ["sudo ss -tulnp", "ip route show", "ping -c 4", "df -h"],
    correctAnswer: "sudo ss -tulnp",
    acceptedPattern: /^(sudo\s+)?ss\s+-[tulnp]+$/,
    explanationFa:
      "دستور ss -tulnp جایگزین مدرن netstat است و پورت‌های در حال شنود (Listening) را با PID نمایش می‌دهد.",
  },
  {
    id: "q-net-2",
    category: "network",
    difficulty: "intermediate",
    promptFa:
      "برای استخراج فایل فشرده backup.tar.gz از کدام دستور استفاده می‌شود؟",
    options: [
      "tar -xzvf backup.tar.gz",
      "tar -czvf backup.tar.gz",
      "zip -x backup.tar.gz",
      "gzip -c backup.tar.gz",
    ],
    correctAnswer: "tar -xzvf backup.tar.gz",
    acceptedPattern: /^tar\s+-?[xzvf]+f\s+backup\.tar\.gz$/,
    explanationFa:
      "فلگ -x برای استخراج (Extract)، -z برای gzip، -v نمایش جزئیات و -f نام فایل آرشیو است.",
  },
  {
    id: "q-net-3",
    category: "network",
    difficulty: "intermediate",
    promptFa:
      "چطور سرویس وب‌سرور nginx را بدون خطا ری‌استارت می‌کنید؟",
    options: [
      "sudo systemctl restart nginx",
      "sudo service --reset nginx",
      "systemctl reboot nginx",
      "sudo restart nginx.service",
    ],
    correctAnswer: "sudo systemctl restart nginx",
    acceptedPattern: /^(sudo\s+)?systemctl\s+restart\s+nginx(\.service)?$/,
    explanationFa:
      "در توزیع‌های مدرن لینوکس مدیریت سرویس‌ها با systemctl (start، stop، restart، status، enable) انجام می‌شود.",
  },
  {
    id: "q-net-4",
    category: "network",
    difficulty: "intermediate",
    promptFa:
      "برای دیدن ۵۰ خط آخر لاگ‌های سرویس nginx در systemd چه دستوری می‌زنید؟",
    options: [
      "journalctl -u nginx -n 50",
      "systemctl logs nginx 50",
      "dmesg -u nginx -n 50",
      "cat /systemd/nginx -n 50",
    ],
    correctAnswer: "journalctl -u nginx -n 50",
    acceptedPattern: /^(sudo\s+)?journalctl\s+-u\s+nginx(\.service)?\s+-n\s*50$/,
    explanationFa:
      "فلگ -u در journalctl لاگ‌ها را به یک Unit/سرویس خاص محدود می‌کند و -n تعداد خطوط انتهایی را تعیین می‌کند.",
  },
  {
    id: "q-net-5",
    category: "network",
    difficulty: "intermediate",
    promptFa:
      "چطور فقط هدرهای HTTP پاسخ آدرس https://example.com را با curl بررسی می‌کنید؟",
    options: [
      "curl -I https://example.com",
      "curl -O https://example.com",
      "curl -X GET https://example.com",
      "wget -I https://example.com",
    ],
    correctAnswer: "curl -I https://example.com",
    acceptedPattern: /^curl\s+(-I|--head)\s+https:\/\/example\.com\/?$/,
    explanationFa:
      "فلگ -I در curl یک درخواست HEAD می‌فرستد و فقط وضعیت (مثلاً 200 OK) و هدرهای پاسخ را نمایش می‌دهد.",
  },
  {
    id: "q-net-6",
    category: "network",
    difficulty: "intermediate",
    promptFa:
      "چطور آدرس‌های IP کارت‌های شبکه سرور را در لینوکس مدرن می‌بینید؟",
    options: ["ip addr show", "netstat -ip", "route -a", "ping localhost"],
    correctAnswer: "ip addr show",
    acceptedPattern: /^ip\s+(a|addr|address)(\s+show)?$/,
    explanationFa:
      "دستور ip addr show (یا کوتاه‌شده ip a) جایگزین استاندارد ifconfig است.",
  },
  {
    id: "q-net-7",
    category: "network",
    difficulty: "advanced",
    promptFa:
      "چطور با rsync پوشه dist/ را با حفظ ویژگی‌ها و فشرده‌سازی به سرور deploy@10.0.0.5 در مسیر /var/www/ همگام‌سازی می‌کنید؟",
    options: [
      "rsync -avz dist/ deploy@10.0.0.5:/var/www/",
      "scp -avz dist/ deploy@10.0.0.5:/var/www/",
      "cp -avz dist/ deploy@10.0.0.5:/var/www/",
      "ssh -sync dist/ deploy@10.0.0.5:/var/www/",
    ],
    correctAnswer: "rsync -avz dist/ deploy@10.0.0.5:/var/www/",
    acceptedPattern:
      /^rsync\s+-[avz]+\s+dist\/?\s+deploy@10\.0\.0\.5:\/var\/www\/?$/,
    explanationFa:
      "در rsync فقط تغییرات فایل‌ها منتقل می‌شود؛ -a حالت آرشیو، -v نمایش پیشرفت و -z فشرده‌سازی حین انتقال است.",
  },
  {
    id: "q-net-8",
    category: "network",
    difficulty: "advanced",
    promptFa:
      "برای بررسی رکورد DNS دامنه example.com به‌صورت کوتاه و مستقیم (فقط IP) از کدام دستور استفاده می‌کنید؟",
    options: [
      "dig +short example.com",
      "ping +short example.com",
      "curl --dns example.com",
      "ssh -dns example.com",
    ],
    correctAnswer: "dig +short example.com",
    acceptedPattern: /^dig\s+\+short\s+example\.com$/,
    explanationFa:
      "دستور dig ابزار حرفه‌ای بررسی DNS است و گزینه +short خروجی را به جواب خالص (مثل آدرس IP) خلاصه می‌کند.",
  },

  // ===================== 5. PIPES, REDIRECTION & DEVOPS (8) =====================
  {
    id: "q-ops-1",
    category: "devops",
    difficulty: "beginner",
    promptFa:
      "چطور تعداد خطوط شامل کلمه ERROR را در فایل server.log می‌شمارید؟",
    options: [
      `grep "ERROR" server.log | wc -l`,
      `find server.log -name ERROR`,
      `cat server.log > wc -l`,
      `ls -l server.log | grep ERROR`,
    ],
    correctAnswer: `grep "ERROR" server.log | wc -l`,
    acceptedPattern:
      /^(grep\s+-c\s+["']?ERROR["']?\s+server\.log|grep\s+["']?ERROR["']?\s+server\.log\s*\|\s*wc\s+-l)$/,
    explanationFa:
      "پایپ (|) خروجی فیلترشده grep را مستقیم به wc -l می‌فرستد تا تعداد خطوط را بشمارد (یا مستقیم grep -c).",
  },
  {
    id: "q-ops-2",
    category: "devops",
    difficulty: "beginner",
    promptFa:
      "تفاوت اصلی بین عملگر > و >> هنگام نوشتن خروجی در فایل چیست؟",
    options: [
      ">> به انتهای فایل اضافه می‌کند اما > محتوای قبلی را پاک می‌کند",
      "> به انتهای فایل اضافه می‌کند اما >> فایل را پاک می‌کند",
      "هر دو دقیقاً یک کار انجام می‌دهند",
      ">> فقط برای خطاها و > فقط برای پوشه‌هاست",
    ],
    correctAnswer:
      ">> به انتهای فایل اضافه می‌کند اما > محتوای قبلی را پاک می‌کند",
    acceptedPattern: /^>>/,
    explanationFa:
      "عملگر > فایل را از نو می‌نویسد (Overwrite) اما >> خروجی جدید را بدون حذف داده‌های قبلی به انتها اضافه (Append) می‌کند.",
  },
  {
    id: "q-ops-3",
    category: "devops",
    difficulty: "intermediate",
    promptFa:
      "چطور دو دستور npm run build و echo DONE را طوری زنجیر می‌کنید که دومی فقط در صورت موفقیت اولی اجرا شود؟",
    options: [
      "npm run build && echo DONE",
      "npm run build | echo DONE",
      "npm run build ; echo DONE",
      "npm run build || echo DONE",
    ],
    correctAnswer: "npm run build && echo DONE",
    acceptedPattern: /^npm\s+run\s+build\s*&&\s*echo\s+["']?DONE["']?$/,
    explanationFa:
      "عملگر && (AND شرطی) دستور دوم را فقط زمانی اجرا می‌کند که دستور اول با کد خروجی 0 (موفقیت) تمام شده باشد.",
  },
  {
    id: "q-ops-4",
    category: "devops",
    difficulty: "intermediate",
    promptFa:
      "چطور فایل names.txt را مرتب می‌کنید و سپس تعداد تکرار هر نام یکتا را محاسبه می‌کنید؟",
    options: [
      "sort names.txt | uniq -c",
      "uniq -c names.txt | sort",
      "cut names.txt | uniq -c",
      "sort -c names.txt",
    ],
    correctAnswer: "sort names.txt | uniq -c",
    acceptedPattern: /^sort\s+names\.txt\s*\|\s*uniq\s+-c$/,
    explanationFa:
      "چون uniq فقط خطوط تکراریِ کنار هم را ادغام می‌کند، همیشه باید اول sort و سپس uniq -c را اجرا کنید.",
  },
  {
    id: "q-ops-5",
    category: "devops",
    difficulty: "intermediate",
    promptFa:
      "چطور متن خروجی دستور echo \"hello\" را با tr کاملاً به حروف بزرگ تبدیل می‌کنید؟",
    options: [
      `echo "hello" | tr 'a-z' 'A-Z'`,
      `echo "hello" | sed 'A-Z'`,
      `echo "hello" > tr 'a-z' 'A-Z'`,
      `tr "hello" 'a-z' 'A-Z'`,
    ],
    correctAnswer: `echo "hello" | tr 'a-z' 'A-Z'`,
    acceptedPattern:
      /^echo\s+["']?hello["']?\s*\|\s*tr\s+['"]?a-z['"]?\s+['"]?A-Z['"]?$/,
    explanationFa:
      "دستور tr ورودی را از stdin (از طریق پایپ) می‌گیرد و مجموعه کاراکتر اول را به مجموعه دوم نگاشت می‌کند.",
  },
  {
    id: "q-ops-6",
    category: "devops",
    difficulty: "advanced",
    promptFa:
      "چطور هم خروجی استاندارد (stdout) و هم خروجی خطا (stderr) اسکریپت run.sh را داخل فایل all.log ذخیره می‌کنید؟",
    options: [
      "./run.sh > all.log 2>&1",
      "./run.sh > all.log 1>&2",
      "./run.sh | all.log",
      "./run.sh < all.log 2>&1",
    ],
    correctAnswer: "./run.sh > all.log 2>&1",
    acceptedPattern: /^\.\/run\.sh\s+(>\s*all\.log\s+2>&1|&>\s*all\.log)$/,
    explanationFa:
      "عبارت 2>&1 خروجی خطا (فایل دیسکریپتور 2) را به همان مسیر خروجی استاندارد (1) یعنی all.log هدایت می‌کند.",
  },
  {
    id: "q-ops-7",
    category: "devops",
    difficulty: "advanced",
    promptFa:
      "چطور کلید version را از فایل package.json با ابزار jq استخراج می‌کنید؟",
    options: [
      "jq '.version' package.json",
      "jq -f version package.json",
      "grep '.version' package.json",
      "cat package.json | cut .version",
    ],
    correctAnswer: "jq '.version' package.json",
    acceptedPattern: /^jq\s+(-r\s+)?['"]\.version['"]\s+package\.json$/,
    explanationFa:
      "ابزار jq پردازشگر حرفه‌ای JSON در خط فرمان است و با فیلتر '.version' (و -r برای حذف کوتیشن) مقدار را برمی‌گرداند.",
  },
  {
    id: "q-ops-8",
    category: "devops",
    difficulty: "advanced",
    promptFa:
      "برای ویرایش زمان‌بندی کارهای خودکار کاربر فعلی (Cron Jobs) از کدام دستور استفاده می‌شود؟",
    options: [
      "crontab -e",
      "cron --edit",
      "systemctl edit cron",
      "crontab -l",
    ],
    correctAnswer: "crontab -e",
    acceptedPattern: /^crontab\s+-e$/,
    explanationFa:
      "دستور crontab -e جدول زمان‌بندی را در ویرایشگر باز می‌کند و قبل از ذخیره، سینتکس آن را اعتبارسنجی می‌کند (-l فقط لیست می‌گیرد).",
  },
];
