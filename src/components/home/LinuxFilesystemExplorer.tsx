"use client";

import { useState } from "react";
import {
  Activity,
  Box,
  Check,
  Copy,
  Cpu,
  Database,
  Disc,
  Folder,
  FolderCog,
  FolderKanban,
  HardDrive,
  Home,
  Layers,
  Library,
  Package,
  Server,
  Shield,
  Terminal,
  Trash2,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { renderBidiText } from "@/components/ui/Latin";
import { cn, toFarsiDigits } from "@/lib/utils";

interface SubPathItem {
  path: string;
  descFa: string;
}

interface RootDirEntry {
  path: string;
  titleFa: string;
  tagFa: string;
  icon: LucideIcon;
  summaryFa: string;
  subPaths: SubPathItem[];
  inspectCmd: string;
}

const ROOT_DIRS: RootDirEntry[] = [
  {
    path: "/bin",
    titleFa: "دستورات پایه‌ای و فایل‌های اجرایی",
    tagFa: "سیستمی",
    icon: Terminal,
    summaryFa:
      "فایل‌های اجرایی دستورات ضروری سیستم که همه کاربران (و حتی حالت Recovery) به آن‌ها نیاز دارند؛ مثل ls، cp، mv، cat، grep و bash. در توزیع‌های مدرن /bin یک لینک نمادین به /usr/bin است.",
    subPaths: [
      { path: "/bin/bash", descFa: "مفسر اصلی خط فرمان Bash" },
      { path: "/bin/sh", descFa: "لینک به شل استاندارد سیستم (معمولاً dash یا bash)" },
      { path: "/bin/ls , /bin/cp", descFa: "ابزارهای پایه مدیریت فایل‌ها (GNU Coreutils)" },
    ],
    inspectCmd: "ls -la /bin | head -n 15",
  },
  {
    path: "/boot",
    titleFa: "کرنل لینوکس و فایل‌های بوت",
    tagFa: "حیاتی",
    icon: Folder,
    summaryFa:
      "تمام فایل‌های ضروری برای روشن شدن و بالا آمدن سیستم‌عامل شامل فایل فشرده هسته لینوکس، initramfs و تنظیمات بوت‌لودر GRUB. هرگز نباید دستی پاک شوند.",
    subPaths: [
      { path: "/boot/vmlinuz-*", descFa: "فایل فشرده و اجرایی خود کرنل لینوکس" },
      { path: "/boot/initrd.img-*", descFa: "فایل‌سیستم موقت اولیه برای بارگذاری درایورها هنگام بوت" },
      { path: "/boot/grub/grub.cfg", descFa: "تنظیمات منوی بوت‌لودر GRUB" },
      { path: "/boot/efi", descFa: "پارتیشن UEFI در سیستم‌های مدرن" },
    ],
    inspectCmd: "ls -lh /boot",
  },
  {
    path: "/dev",
    titleFa: "فایل‌های سخت‌افزار و دستگاه‌ها",
    tagFa: "سخت‌افزار",
    icon: HardDrive,
    summaryFa:
      "در لینوکس «همه‌چیز یک فایل است» — حتی هارددیسک، فلش USB، ترمینال و کارت صدا. تمام دستگاه‌های فیزیکی و مجازی در /dev به شکل فایل ظاهر می‌شوند.",
    subPaths: [
      { path: "/dev/nvme0n1 , /dev/sda", descFa: "دیسک‌های اصلی SSD/NVMe و SATA سرور" },
      { path: "/dev/null", descFa: "سیاه‌چاله لینوکس برای دور ریختن خروجی‌های اضافه" },
      { path: "/dev/zero , /dev/urandom", descFa: "تولیدکننده صفر و بایت‌های تصادفی برای رمزنگاری و تست" },
      { path: "/dev/tty* , /dev/pts/*", descFa: "ترمینال‌های فیزیکی و ترمینال‌های مجازی SSH" },
    ],
    inspectCmd: "lsblk -o NAME,SIZE,TYPE,MOUNTPOINT",
  },
  {
    path: "/etc",
    titleFa: "تنظیمات کل سیستم و سرویس‌ها",
    tagFa: "نیاز به sudo",
    icon: FolderCog,
    summaryFa:
      "مغز تنظیمات لینوکس اینجاست. تقریباً همه فایل‌های کانفیگ سرویس‌ها (مثل Nginx، SSH، فایروال و شبکه) به‌صورت فایل‌های متنی ساده داخل /etc نگهداری می‌شوند.",
    subPaths: [
      { path: "/etc/passwd , /etc/group", descFa: "فهرست کاربران و گروه‌های تعریف‌شده روی سیستم" },
      { path: "/etc/shadow", descFa: "هش رمز عبور کاربران (فقط قابل خواندن برای root)" },
      { path: "/etc/hosts , /etc/resolv.conf", descFa: "نگاشت دستی دامنه‌ها و تنظیمات DNS سرور" },
      { path: "/etc/fstab", descFa: "جدول مونت خودکار دیسک‌ها و پارتیشن‌ها هنگام بوت" },
      { path: "/etc/ssh/sshd_config", descFa: "تنظیمات امنیتی و پورت سرور SSH" },
      { path: "/etc/systemd/system", descFa: "فایل‌های سرویس (Unit) سفارشی برای systemd" },
    ],
    inspectCmd: "ls -la /etc | head -n 15",
  },
  {
    path: "/home",
    titleFa: "پوشه شخصی و فایل‌های کاربران",
    tagFa: "فضای کاربر",
    icon: Home,
    summaryFa:
      "هر کاربر عادی داخل /home یک پوشه اختصاصی به نام خودش دارد (که با علامت ~ شناخته می‌شود). فایل‌های شخصی، پروژه‌ها و تنظیمات مخفی کاربر اینجا ذخیره می‌شوند.",
    subPaths: [
      { path: "/home/<user>/.bashrc", descFa: "تنظیمات شل، متغیرها، aliasها و ظاهر ترمینال" },
      { path: "/home/<user>/.ssh", descFa: "کلیدهای عمومی/خصوصی SSH و فایل authorized_keys" },
      { path: "/home/<user>/.config", descFa: "تنظیمات اختصاصی برنامه‌های کاربر (استاندارد XDG)" },
      { path: "/home/<user>/.local/bin", descFa: "فایل‌های اجرایی نصب‌شده فقط برای همین کاربر" },
    ],
    inspectCmd: "ls -la ~",
  },
  {
    path: "/lib , /lib64",
    titleFa: "کتابخانه‌های اشتراکی و ماژول‌های کرنل",
    tagFa: "سیستمی",
    icon: Library,
    summaryFa:
      "فایل‌های کتابخانه اشتراکی (.so، معادل DLL در ویندوز) که دستورات داخل /bin و /sbin برای اجرا به آن‌ها وابسته‌اند، به همراه درایورها و ماژول‌های هسته لینوکس.",
    subPaths: [
      { path: "/lib/modules", descFa: "ماژول‌ها و درایورهای قابل بارگذاری کرنل برای هر نسخه" },
      { path: "/lib/firmware", descFa: "فریمورهای سخت‌افزاری (کارت شبکه، Wi-Fi و GPU)" },
      { path: "/lib/systemd/system", descFa: "سرویس‌های پیش‌فرض نصب‌شده توسط پکیج‌های سیستم" },
      { path: "/lib64", descFa: "کتابخانه‌های اشتراکی ۶۴ بیتی (مثل ld-linux-x86-64.so)" },
    ],
    inspectCmd: "ls /lib/modules",
  },
  {
    path: "/media",
    titleFa: "اتصال خودکار حافظه‌های قابل حمل",
    tagFa: "مونت خودکار",
    icon: Disc,
    summaryFa:
      "هر وقت فلش USB، کارت حافظه SD یا هارد اکسترنال به لینوکس دسکتاپ وصل می‌کنید، سیستم به‌صورت خودکار آن را در زیرپوشه‌ای داخل /media مونت می‌کند.",
    subPaths: [
      { path: "/media/<user>/<drive>", descFa: "مسیر دسترسی به فایل‌های فلش یا هارد اکسترنال" },
      { path: "/media/cdrom", descFa: "نقطه اتصال کلاسیک درایوهای نوری و ISO" },
    ],
    inspectCmd: "ls -la /media",
  },
  {
    path: "/mnt",
    titleFa: "نقطه اتصال موقت و دستی مدیر سیستم",
    tagFa: "مونت دستی",
    icon: FolderKanban,
    summaryFa:
      "برخلاف /media که خودکار است، پوشه /mnt برای زمانی است که مدیر سیستم بخواهد به‌صورت دستی یک دیسک، پارتیشن بکاپ یا فضای شبکه (NFS/SMB) را موقتاً مونت کند.",
    subPaths: [
      { path: "/mnt/backup", descFa: "مثال رایج برای مونت کردن دیسک پشتیبان‌گیری" },
      { path: "/mnt/c (در WSL)", descFa: "مسیر دسترسی به درایوهای ویندوز در محیط WSL" },
    ],
    inspectCmd: "mount | grep /mnt",
  },
  {
    path: "/opt",
    titleFa: "نرم‌افزارهای مستقل و جانبی",
    tagFa: "اختیاری",
    icon: Package,
    summaryFa:
      "مخفف Optional؛ محل استاندارد نصب نرم‌افزارهای تجاری یا پکیج‌های مستقلی که خارج از مخزن رسمی پکیج‌منیجر نصب می‌شوند و تمام فایل‌هایشان یک‌جا درون یک پوشه می‌ماند.",
    subPaths: [
      { path: "/opt/<app>/bin", descFa: "فایل‌های اجرایی برنامه نصب‌شده به‌صورت مستقل" },
      { path: "/opt/containerd", descFa: "فایل‌های زمان اجرا برای کانتینرها و Docker" },
    ],
    inspectCmd: "ls -la /opt",
  },
  {
    path: "/proc",
    titleFa: "فایل‌سیستم مجازی کرنل و پردازش‌ها",
    tagFa: "مجازی در RAM",
    icon: Cpu,
    summaryFa:
      "هیچ فایلی از /proc روی هارد ذخیره نیست! کرنل لینوکس این پوشه را لحظه‌ای در RAM می‌سازد تا بتوانید وضعیت CPU، رم و تک‌تک پردازش‌ها را مثل فایل متنی بخوانید.",
    subPaths: [
      { path: "/proc/cpuinfo", descFa: "مشخصات کامل هسته‌ها، کش و مدل پردازنده" },
      { path: "/proc/meminfo", descFa: "گزارش لحظه‌ای وضعیت حافظه RAM و Swap" },
      { path: "/proc/uptime , /proc/loadavg", descFa: "مدت روشن بودن سیستم و میانگین بار پردازنده" },
      { path: "/proc/sys", descFa: "پارامترهای زنده کرنل (قابل تنظیم با sysctl)" },
      { path: "/proc/<PID>/", descFa: "اطلاعات کامل، فایل‌های باز و دستور اجرای هر پردازش" },
    ],
    inspectCmd: "cat /proc/meminfo | head -n 5",
  },
  {
    path: "/root",
    titleFa: "پوشه خانگی ابرکاربر (Root)",
    tagFa: "فقط root",
    icon: Shield,
    summaryFa:
      "برخلاف کاربران عادی که داخل /home هستند، ابرکاربر (root) پوشه خانگی جداگانه‌ای مستقیم زیر ریشه دارد تا حتی اگر پارتیشن /home مونت نشد، مدیر همچنان دسترسی داشته باشد.",
    subPaths: [
      { path: "/root/.ssh/authorized_keys", descFa: "کلیدهای SSH مجاز برای ورود مستقیم به عنوان root" },
      { path: "/root/.bash_history", descFa: "تاریخچه دستورات اجراشده توسط مدیر سیستم" },
      { path: "/root/.bashrc", descFa: "تنظیمات شل اختصاصی کاربر root" },
    ],
    inspectCmd: "sudo ls -la /root",
  },
  {
    path: "/run",
    titleFa: "داده‌های زمان اجرا (Runtime)",
    tagFa: "موقت در RAM",
    icon: Activity,
    summaryFa:
      "فایل‌های زمان اجرا (tmpfs در حافظه RAM) که از لحظه آخرین بوت سیستم ساخته شده‌اند؛ مثل فایل‌های PID سرویس‌ها، سوکت‌های ارتباطی و وضعیت سرویس‌های systemd.",
    subPaths: [
      { path: "/run/docker.sock", descFa: "سوکت ارتباطی کلاینت داکر با سرویس Docker Daemon" },
      { path: "/run/systemd", descFa: "وضعیت زنده سرویس‌ها و یونیت‌های systemd" },
      { path: "/run/user/<UID>", descFa: "فضای زمان اجرای اختصاصی هر کاربر واردشده" },
    ],
    inspectCmd: "ls -la /run",
  },
  {
    path: "/sbin",
    titleFa: "دستورات مدیریتی مخصوص ابرکاربر",
    tagFa: "مدیریتی",
    icon: Wrench,
    summaryFa:
      "مخفف System Binaries؛ شامل دستورات حساس مدیریت دیسک، شبکه، فایروال و خاموش/روشن کردن سرور که معمولاً فقط با دسترسی sudo یا root اجرا می‌شوند.",
    subPaths: [
      { path: "/sbin/init", descFa: "اولین پردازش سیستم (PID 1 — معمولاً لینک به systemd)" },
      { path: "/sbin/fsck , /sbin/mkfs", descFa: "ابزارهای بررسی، تعمیر و فرمت فایل‌سیستم" },
      { path: "/sbin/iptables , /sbin/ip", descFa: "ابزارهای مدیریت شبکه و فایروال کرنل" },
      { path: "/sbin/reboot , /sbin/shutdown", descFa: "دستورات ری‌استارت و خاموش کردن ایمن سرور" },
    ],
    inspectCmd: "ls /sbin | head -n 20",
  },
  {
    path: "/srv",
    titleFa: "داده‌های سرویس‌های سرور",
    tagFa: "سرویس‌ها",
    icon: Server,
    summaryFa:
      "مخفف Service؛ طبق استاندارد FHS برای نگهداری داده‌های اختصاصی سرویس‌هایی که این سرور به بیرون ارائه می‌دهد (مثل فایل‌های وب، مخازن Git یا FTP) در نظر گرفته شده است.",
    subPaths: [
      { path: "/srv/www", descFa: "فایل‌های سایت‌ها و اپلیکیشن‌های تحت وب" },
      { path: "/srv/ftp , /srv/git", descFa: "فایل‌های عمومی سرور FTP یا مخازن Git" },
    ],
    inspectCmd: "ls -la /srv",
  },
  {
    path: "/sys",
    titleFa: "رابط ساختاریافته کرنل و سخت‌افزار (sysfs)",
    tagFa: "مجازی کرنل",
    icon: Layers,
    summaryFa:
      "یک فایل‌سیستم مجازی مدرن (sysfs) که ساختار سخت‌افزارها، درایورها، کارت‌های شبکه و محدودیت‌های cgroup کانتینرها را به‌صورت درختی و منظم از کرنل در معرض دید قرار می‌دهد.",
    subPaths: [
      { path: "/sys/class/net", descFa: "اطلاعات و آمار کارت‌های شبکه (eth0، wlan0 و...)" },
      { path: "/sys/block", descFa: "جزئیات دیسک‌ها و زمان‌بند I/O هر دیسک" },
      { path: "/sys/fs/cgroup", descFa: "کنترل محدودیت منابع CPU و RAM برای Docker و سرویس‌ها" },
      { path: "/sys/devices", descFa: "درخت کامل سخت‌افزارهای شناسایی‌شده توسط کرنل" },
    ],
    inspectCmd: "ls /sys/class/net",
  },
  {
    path: "/tmp",
    titleFa: "فایل‌های موقت و کوتاه‌عمر",
    tagFa: "پاک در ری‌استارت",
    icon: Trash2,
    summaryFa:
      "فضای مشترک برای فایل‌های موقتی که برنامه‌ها حین اجرا می‌سازند. همه کاربران در آن اجازه نوشتن دارند (با Sticky Bit تا کسی فایل دیگری را پاک نکند) و معمولاً با ری‌استارت پاک می‌شود.",
    subPaths: [
      { path: "/tmp/*.sock", descFa: "سوکت‌ها و فایل‌های قفل موقت برنامه‌ها" },
      { path: "/var/tmp", descFa: "نسخه ماندگارتر فایل‌های موقت که پس از ری‌استارت باقی می‌ماند" },
    ],
    inspectCmd: "ls -la /tmp",
  },
  {
    path: "/usr",
    titleFa: "برنامه‌ها، کتابخانه‌ها و مستندات سیستم",
    tagFa: "بزرگ‌ترین بخش",
    icon: Box,
    summaryFa:
      "مخفف Unix System Resources (نه User!)؛ بزرگ‌ترین بخش سیستم‌عامل که تقریباً همه نرم‌افزارهای نصب‌شده، کتابخانه‌ها، فونت‌ها، آیکون‌ها و صفحات راهنمای man در آن قرار دارند.",
    subPaths: [
      { path: "/usr/bin", descFa: "اکثر دستورات و برنامه‌های اجرایی کاربران" },
      { path: "/usr/sbin", descFa: "ابزارهای مدیریتی غیرضروری برای بوت (مثل nginx و sshd)" },
      { path: "/usr/lib", descFa: "کتابخانه‌های برنامه‌های نصب‌شده داخل /usr" },
      { path: "/usr/local/bin", descFa: "برنامه‌ها و اسکریپت‌هایی که خودتان دستی کامپایل یا نصب کرده‌اید" },
      { path: "/usr/share/man", descFa: "مستندات و صفحات راهنمای دستور man" },
      { path: "/usr/include", descFa: "فایل‌های Header زبان C/C++ برای کامپایل برنامه‌ها" },
    ],
    inspectCmd: "ls -la /usr",
  },
  {
    path: "/var",
    titleFa: "داده‌های متغیر، لاگ‌ها و فایل‌های وب",
    tagFa: "در حال رشد",
    icon: Database,
    summaryFa:
      "هر فایلی که حجم و محتوایش حین کار کردن سیستم مدام تغییر می‌کند (Variable) اینجا قرار می‌گیرد؛ از جمله لاگ‌های سرور، دیتابیس‌ها، کش پکیج‌ها و فایل‌های وب‌سایت.",
    subPaths: [
      { path: "/var/log", descFa: "لاگ‌های سیستم، کرنل، SSH و وب‌سرور برای خطایابی" },
      { path: "/var/www", descFa: "مسیر پیش‌فرض فایل‌های وب‌سایت (Nginx/Apache)" },
      { path: "/var/lib", descFa: "داده‌های پایدار سرویس‌ها مثل Docker، PostgreSQL و apt" },
      { path: "/var/cache", descFa: "کش پکیج‌منیجرها و فایل‌های قابل بازسازی" },
      { path: "/var/spool", descFa: "صف کارهای در انتظار اجرا (مثل cron، ایمیل و چاپگر)" },
      { path: "/var/tmp", descFa: "فایل‌های موقت ماندگار بین ری‌استارت‌ها" },
    ],
    inspectCmd: "du -sh /var/*",
  },
];

export function LinuxFilesystemExplorer() {
  const [selectedPath, setSelectedPath] = useState<string>("/etc");
  const [copied, setCopied] = useState(false);

  const active =
    ROOT_DIRS.find((d) => d.path === selectedPath) ?? ROOT_DIRS[0]!;
  const ActiveIcon = active.icon;

  async function handleCopyCmd() {
    try {
      await navigator.clipboard.writeText(active.inspectCmd);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="space-y-6">
      {/* Consistent Editorial Section Header */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-hairline pb-3">
          <h2 className="text-2xl font-extrabold leading-[1.35] text-fg sm:text-3xl">
            نقشه کامل ریشه لینوکس (/)
          </h2>
          <span
            dir="ltr"
            className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
          >
            04 // FILESYSTEM
          </span>
        </div>
        <p className="max-w-2xl text-sm leading-[1.85] text-fg-secondary">
          در لینوکس درایو C و D وجود ندارد؛ تمام {toFarsiDigits(ROOT_DIRS.length)}{" "}
          پوشه استاندارد سیستم زیر ریشه{" "}
          <code dir="ltr" className="font-mono text-fg">
            /
          </code>{" "}
          (استاندارد FHS) قرار می‌گیرند. روی هر پوشه کلیک کنید تا کاربرد آن و
          زیرپوشه‌های مهمش را ببینید.
        </p>
      </div>

      {/* Unified Split-Pane Architectural Explorer (fixed desktop height to prevent full-page reflow lag) */}
      <div className="grid border border-hairline bg-surface [contain:layout_style] lg:grid-cols-[260px_1fr]">
        {/* Complete 18-Directory Tree Column */}
        <div className="border-b border-hairline lg:border-e lg:border-b-0">
          <div
            dir="ltr"
            className="flex items-center justify-between border-b border-hairline bg-canvas-alt px-4 py-2.5 font-mono text-[11px] text-fg-muted"
          >
            <span className="font-bold text-fg">/ (root)</span>
            <span>{ROOT_DIRS.length} dirs · FHS</span>
          </div>

          <div
            role="tablist"
            aria-label="همه پوشه‌های ریشه لینوکس"
            className="grid grid-cols-2 divide-y divide-hairline sm:grid-cols-3 lg:h-[520px] lg:grid-cols-1 lg:overflow-y-auto"
          >
            {ROOT_DIRS.map((dir, idx) => {
              const isSelected = dir.path === active.path;
              const isLast = idx === ROOT_DIRS.length - 1;
              const DirIcon = dir.icon;

              return (
                <button
                  key={dir.path}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedPath(dir.path);
                    setCopied(false);
                  }}
                  dir="ltr"
                  className={cn(
                    "focus-ring-geist flex cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-start font-mono text-xs transition-colors duration-150",
                    isSelected
                      ? "bg-fg font-bold text-canvas"
                      : "text-fg-secondary hover:bg-canvas-alt hover:text-fg"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "hidden select-none lg:inline",
                        isSelected ? "text-canvas/55" : "text-fg-muted/60"
                      )}
                    >
                      {isLast ? "└─" : "├─"}
                    </span>
                    <DirIcon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    <span className="truncate">{dir.path}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Directory Inspector */}
        <div
          key={active.path}
          role="tabpanel"
          className="animate-panel-switch flex flex-col justify-between gap-6 p-6 sm:p-7 lg:min-h-[561px]"
        >
          <div className="space-y-5">
            {/* Inspector Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-4">
              <div className="space-y-1.5 text-start">
                <div className="flex items-center gap-2.5">
                  <ActiveIcon className="h-5 w-5 text-fg" strokeWidth={1.75} />
                  <h3 className="text-lg font-extrabold text-fg">
                    {active.titleFa}
                  </h3>
                </div>
                <span className="inline-block rounded-[2px] border border-hairline bg-canvas-alt px-2 py-0.5 text-[11px] font-medium text-fg-secondary">
                  {active.tagFa}
                </span>
              </div>

              <code
                dir="ltr"
                className="rounded-[2px] border border-hairline bg-canvas-alt px-3 py-1 font-mono text-base font-black text-fg"
              >
                {active.path}
              </code>
            </div>

            {/* Natural Persian Explanation */}
            <p className="text-sm leading-[1.9] text-fg-secondary">
              {renderBidiText(active.summaryFa)}
            </p>

            {/* Important Sub-directories & Files (Persian RIGHT, LTR path LEFT) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-fg-muted">
                <span className="font-semibold">
                  زیرپوشه‌ها و فایل‌های مهم داخل{" "}
                  <code dir="ltr" className="font-mono text-fg">
                    {active.path}
                  </code>
                </span>
                <span className="tabular-nums">
                  {toFarsiDigits(active.subPaths.length)} مسیر کلیدی
                </span>
              </div>
              <div className="divide-y divide-hairline border border-hairline bg-canvas-alt/40">
                {active.subPaths.map((sub) => (
                  <div
                    key={sub.path}
                    className="flex flex-col gap-1.5 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <span className="text-start text-xs leading-relaxed text-fg">
                      {renderBidiText(sub.descFa)}
                    </span>
                    <code
                      dir="ltr"
                      className="w-fit shrink-0 font-mono text-[11px] font-semibold text-fg-secondary [unicode-bidi:isolate]"
                    >
                      {sub.path}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Practical Inspection Command Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
            <span className="text-xs text-fg-muted">
              دستور کاربردی برای بررسی:
            </span>
            <div
              dir="ltr"
              className="flex items-center gap-2 rounded-[2px] border border-hairline bg-canvas-alt px-3 py-1.5"
            >
              <span className="select-none font-mono text-xs text-fg-muted">
                $
              </span>
              <code className="font-mono text-xs font-semibold text-fg">
                {active.inspectCmd}
              </code>
              <button
                type="button"
                onClick={handleCopyCmd}
                aria-label="کپی دستور"
                title="کپی دستور"
                className="focus-ring-geist ms-1 cursor-pointer p-0.5 text-fg-muted transition-colors hover:text-fg"
              >
                {copied ? (
                  <Check
                    className="h-3.5 w-3.5 text-emerald-500"
                    strokeWidth={2.2}
                  />
                ) : (
                  <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
