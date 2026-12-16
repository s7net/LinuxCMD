"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Cpu,
  Database,
  Folder,
  FolderCog,
  HardDrive,
  Home,
  Package,
  Shield,
  Terminal,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { renderBidiText } from "@/components/ui/Latin";
import { cn } from "@/lib/utils";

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
    path: "/etc",
    titleFa: "تنظیمات کل سیستم و سرویس‌ها",
    tagFa: "نیاز به sudo",
    icon: FolderCog,
    summaryFa:
      "مغز تنظیمات لینوکس اینجاست. تقریباً همه فایل‌های کانفیگ سرویس‌ها (مثل Nginx، SSH، فایروال و شبکه) به‌صورت فایل‌های متنی ساده داخل /etc نگهداری می‌شوند.",
    subPaths: [
      { path: "/etc/passwd", descFa: "فهرست کاربران تعریف‌شده روی سیستم" },
      { path: "/etc/hosts", descFa: "نگاشت دستی نام دامنه‌ها به آدرس IP" },
      { path: "/etc/ssh/sshd_config", descFa: "تنظیمات امنیتی سرور SSH" },
      { path: "/etc/fstab", descFa: "تنظیمات مونت خودکار دیسک‌ها هنگام بوت" },
    ],
    inspectCmd: "ls -la /etc | head -n 15",
  },
  {
    path: "/var",
    titleFa: "داده‌های متغیر، لاگ‌ها و فایل‌های وب",
    tagFa: "در حال رشد",
    icon: Database,
    summaryFa:
      "هر فایلی که حجم و محتوایش حین کار کردن سیستم مدام تغییر می‌کند (Variable) اینجا قرار می‌گیرد؛ از جمله لاگ‌های سرور، دیتابیس‌ها، کش‌ها و فایل‌های وب‌سایت.",
    subPaths: [
      { path: "/var/log", descFa: "لاگ‌های سیستم، کرنل و سرویس‌ها برای خطایابی" },
      { path: "/var/www", descFa: "مسیر رایج فایل‌های وب‌سایت روی سرور" },
      { path: "/var/cache", descFa: "کش پکیج‌منیجرها و برنامه‌های سیستم" },
      { path: "/var/lib", descFa: "داده‌های پایدار سرویس‌ها مثل Docker و دیتابیس" },
    ],
    inspectCmd: "du -sh /var/*",
  },
  {
    path: "/home",
    titleFa: "پوشه شخصی و فایل‌های کاربران",
    tagFa: "فضای کاربر",
    icon: Home,
    summaryFa:
      "هر کاربر عادی داخل /home یک پوشه اختصاصی به نام خودش دارد (که با علامت ~ هم شناخته می‌شود). فایل‌های شخصی، پروژه‌ها و تنظیمات مخفی کاربر اینجا ذخیره می‌شوند.",
    subPaths: [
      { path: "/home/<user>/.bashrc", descFa: "تنظیمات شل، aliasها و ظاهر ترمینال" },
      { path: "/home/<user>/.ssh", descFa: "کلیدهای عمومی و خصوصی SSH کاربر" },
      { path: "/home/<user>/.config", descFa: "تنظیمات اختصاصی برنامه‌های کاربر" },
    ],
    inspectCmd: "ls -la ~",
  },
  {
    path: "/bin",
    titleFa: "دستورات پایه‌ای و فایل‌های اجرایی",
    tagFa: "سیستمی",
    icon: Terminal,
    summaryFa:
      "فایل‌های باینری دستورات ضروری که حتی در حالت بازیابی (Recovery) هم لازم هستند (مثل ls، cp، grep و bash). در توزیع‌های مدرن /bin یک لینک نمادین به /usr/bin است.",
    subPaths: [
      { path: "/bin/bash", descFa: "مفسر اصلی خط فرمان Bash" },
      { path: "/usr/bin", descFa: "محل نصب بیشتر ابزارها و دستورات کاربری" },
      { path: "/usr/sbin", descFa: "دستورات مدیریتی مخصوص ابرکاربر (root)" },
    ],
    inspectCmd: "which ls grep bash",
  },
  {
    path: "/proc",
    titleFa: "فایل‌سیستم مجازی کرنل و پردازش‌ها",
    tagFa: "مجازی در RAM",
    icon: Cpu,
    summaryFa:
      "هیچ فایلی از /proc واقعاً روی هارد ذخیره نیست! کرنل لینوکس این پوشه را لحظه‌ای در حافظه RAM می‌سازد تا بتوانید وضعیت CPU، رم و تک‌تک پردازش‌ها را مثل فایل متنی بخوانید.",
    subPaths: [
      { path: "/proc/cpuinfo", descFa: "مشخصات کامل هسته‌ها و مدل پردازنده" },
      { path: "/proc/meminfo", descFa: "گزارش لحظه‌ای وضعیت حافظه RAM و Swap" },
      { path: "/proc/<PID>/", descFa: "اطلاعات کامل هر پردازش در حال اجرا" },
    ],
    inspectCmd: "cat /proc/meminfo | head -n 5",
  },
  {
    path: "/dev",
    titleFa: "فایل‌های سخت‌افزار و دیسک‌ها",
    tagFa: "سخت‌افزار",
    icon: HardDrive,
    summaryFa:
      "در لینوکس «همه‌چیز یک فایل است» — حتی هارددیسک، فلش USB، ترمینال و کارت صدا! تمام دستگاه‌های متصل به سیستم در پوشه /dev به شکل فایل ظاهر می‌شوند.",
    subPaths: [
      { path: "/dev/nvme0n1", descFa: "دیسک SSD/NVMe اصلی سرور" },
      { path: "/dev/null", descFa: "سیاه‌چاله لینوکس برای دور ریختن خروجی اضافه" },
      { path: "/dev/urandom", descFa: "تولیدکننده بایت‌های تصادفی برای رمزنگاری" },
    ],
    inspectCmd: "lsblk -o NAME,SIZE,TYPE,MOUNTPOINT",
  },
  {
    path: "/tmp",
    titleFa: "فایل‌های موقت و کوتاه‌عمر",
    tagFa: "پاک در ری‌استارت",
    icon: Trash2,
    summaryFa:
      "فضای مشترک برای فایل‌های موقتی که برنامه‌ها حین اجرا می‌سازند. همه کاربران در آن اجازه نوشتن دارند، اما فایل‌های داخل آن معمولاً با هر ری‌استارت سرور پاک می‌شوند.",
    subPaths: [
      { path: "/tmp/*.sock", descFa: "سوکت‌های ارتباطی موقت بین سرویس‌ها" },
      { path: "/var/tmp", descFa: "نسخه ماندگارتر فایل‌های موقت بین ری‌استارت‌ها" },
    ],
    inspectCmd: "ls -la /tmp",
  },
  {
    path: "/root",
    titleFa: "پوشه خانگی ابرکاربر (Root)",
    tagFa: "فقط root",
    icon: Shield,
    summaryFa:
      "برخلاف کاربران عادی که داخل /home هستند، کاربر مدیر کل (root) پوشه خانگی جداگانه‌ای مستقیم زیر ریشه دارد تا حتی اگر پارتیشن /home مونت نشد، مدیر همچنان دسترسی داشته باشد.",
    subPaths: [
      { path: "/root/.ssh/authorized_keys", descFa: "کلیدهای SSH مجاز برای ورود به عنوان root" },
      { path: "/root/.bash_history", descFa: "تاریخچه دستورات اجراشده توسط مدیر سیستم" },
    ],
    inspectCmd: "sudo ls -la /root",
  },
  {
    path: "/opt",
    titleFa: "نرم‌افزارهای مستقل و جانبی",
    tagFa: "اختیاری",
    icon: Package,
    summaryFa:
      "مخفف Optional؛ محل استاندارد نصب نرم‌افزارهای تجاری یا پکیج‌های مستقلی که خارج از مخزن رسمی پکیج‌منیجر توزیع نصب می‌شوند و همه فایل‌هایشان در یک پوشه می‌ماند.",
    subPaths: [
      { path: "/opt/<app>/bin", descFa: "فایل‌های اجرایی برنامه نصب‌شده به‌صورت مستقل" },
      { path: "/opt/containerd", descFa: "فایل‌های زمان اجرا برای کانتینرها" },
    ],
    inspectCmd: "ls -la /opt",
  },
  {
    path: "/boot",
    titleFa: "کرنل لینوکس و فایل‌های بوت",
    tagFa: "حیاتی",
    icon: Folder,
    summaryFa:
      "تمام فایل‌های حیاتی برای روشن شدن و بالا آمدن سیستم‌عامل (هسته فشرده لینوکس، initramfs و تنظیمات بوت‌لودر GRUB) اینجا نگهداری می‌شوند؛ هرگز نباید دستی پاک شوند.",
    subPaths: [
      { path: "/boot/vmlinuz-*", descFa: "فایل فشرده و اجرایی خود کرنل لینوکس" },
      { path: "/boot/grub/grub.cfg", descFa: "تنظیمات منوی بوت‌لودر GRUB" },
    ],
    inspectCmd: "ls -lh /boot",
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
            نقشه تعاملی ریشه لینوکس (/)
          </h2>
          <span
            dir="ltr"
            className="shrink-0 font-mono text-[11px] font-medium text-fg-muted"
          >
            04 // FILESYSTEM
          </span>
        </div>
        <p className="max-w-2xl text-sm leading-[1.85] text-fg-secondary">
          در لینوکس درایو C و D وجود ندارد؛ همه‌چیز زیر ریشه{" "}
          <code dir="ltr" className="font-mono text-fg">
            /
          </code>{" "}
          چیده می‌شود. روی هر پوشه کلیک کنید تا نقش واقعی و فایل‌های مهم آن را
          ببینید.
        </p>
      </div>

      {/* Unified Split-Pane Architectural Explorer */}
      <div className="grid border border-hairline bg-surface lg:grid-cols-[260px_1fr]">
        {/* Directory Tree Column */}
        <div className="border-b border-hairline lg:border-e lg:border-b-0">
          <div
            dir="ltr"
            className="flex items-center justify-between border-b border-hairline bg-canvas-alt px-4 py-2.5 font-mono text-[11px] text-fg-muted"
          >
            <span className="font-bold text-fg">/ (root)</span>
            <span>FHS</span>
          </div>

          <div
            role="tablist"
            aria-label="پوشه‌های ریشه لینوکس"
            className="grid grid-cols-2 divide-y divide-hairline sm:grid-cols-5 lg:grid-cols-1"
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
                  <span className="flex items-center gap-2">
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
                    <span>{dir.path}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Directory Inspector */}
        <div
          role="tabpanel"
          className="flex flex-col justify-between gap-6 p-6 sm:p-7"
        >
          <div className="space-y-5">
            {/* Inspector Header */}
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-hairline pb-4">
              <div className="space-y-1 text-start">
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

            {/* Important Files / Sub-directories (Persian RIGHT, LTR path LEFT) */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-fg-muted">
                مسیرهای مهم داخل این پوشه:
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
                  <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={2.2} />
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
