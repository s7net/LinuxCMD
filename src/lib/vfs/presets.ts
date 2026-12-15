import type { VfsNode } from "@/types/schema";
import { getDefaultPlaygroundVfs } from "@/lib/vfs/vfs-core";

export interface PlaygroundPreset {
  id: string;
  titleFa: string;
  welcomeFa: string;
  quickCommands: string[];
  vfs: VfsNode;
}

const SERVER_LOGS_VFS: VfsNode = {
  type: "dir",
  permissions: "rwxr-xr-x",
  children: {
    home: {
      type: "dir",
      permissions: "rwxr-xr-x",
      children: {
        student: {
          type: "dir",
          permissions: "rwxr-xr-x",
          children: {
            logs: {
              type: "dir",
              permissions: "rwxr-xr-x",
              children: {
                "error.log": {
                  type: "file",
                  permissions: "rw-r--r--",
                  content:
                    "2026-12-15 08:10:02 INFO nginx started\n2026-12-15 08:14:19 ERROR upstream timed out (110: Connection timed out)\n2026-12-15 08:15:40 WARNING high memory usage 84%\n2026-12-15 08:21:05 ERROR database connection refused\n2026-12-15 08:25:11 INFO worker recovered\n2026-12-15 08:30:44 ERROR upstream timed out (110: Connection timed out)\n",
                },
                "access.log": {
                  type: "file",
                  permissions: "rw-r--r--",
                  content:
                    "GET /index.html 200\nGET /api/users 200\nGET /index.html 200\nPOST /api/login 401\nGET /api/users 200\nPOST /api/login 401\nGET /favicon.ico 404\nGET /index.html 200\n",
                },
                "auth.log": {
                  type: "file",
                  permissions: "rw-r--r--",
                  content:
                    "Dec 15 09:01:12 sshd: Accepted publickey for deploy from 10.0.0.12\nDec 15 09:04:55 sshd: Failed password for root from 203.0.113.45\nDec 15 09:05:02 sshd: Failed password for root from 203.0.113.45\nDec 15 09:12:18 sudo: student : COMMAND=/usr/bin/systemctl status nginx\n",
                },
              },
            },
            "README.txt": {
              type: "file",
              permissions: "rw-r--r--",
              content:
                "محیط تمرین تحلیل لاگ سرور.\nفایل‌های لاگ داخل پوشه logs/ قرار دارند.\nدستورهایی مثل grep، sort، uniq -c، tail و wc -l را امتحان کنید.\n",
            },
          },
        },
      },
    },
  },
};

const MESSY_FILES_VFS: VfsNode = {
  type: "dir",
  permissions: "rwxr-xr-x",
  children: {
    home: {
      type: "dir",
      permissions: "rwxr-xr-x",
      children: {
        student: {
          type: "dir",
          permissions: "rwxr-xr-x",
          children: {
            "todo.txt": {
              type: "file",
              permissions: "rw-r--r--",
              content: "1. Learn grep\n2. Practice pipes\n3. Organize files\n",
            },
            "draft.txt": {
              type: "file",
              permissions: "rw-r--r--",
              content: "Temporary draft notes\n",
            },
            "backup.sh": {
              type: "file",
              permissions: "rw-r--r--",
              content: "#!/bin/bash\necho \"Backup started...\"\n",
            },
            "old.tmp": {
              type: "file",
              permissions: "rw-r--r--",
              content: "temporary cache\n",
            },
            archive: {
              type: "dir",
              permissions: "rwxr-xr-x",
              children: {
                "2025.txt": {
                  type: "file",
                  permissions: "rw-r--r--",
                  content: "Archived report 2025\n",
                },
              },
            },
          },
        },
      },
    },
  },
};

export const PLAYGROUND_PRESETS: PlaygroundPreset[] = [
  {
    id: "web-project",
    titleFa: "پروژه وب",
    welcomeFa:
      "محیط «پروژه وب» آماده است. یک دستور تایپ کنید یا روی فایل‌های کنار کلیک کنید.",
    quickCommands: [
      "ls -la",
      "tree",
      "cat README.md",
      `grep "ERROR" logs/app.log`,
      "uname -a",
    ],
    vfs: getDefaultPlaygroundVfs(),
  },
  {
    id: "server-logs",
    titleFa: "تحلیل لاگ سرور",
    welcomeFa:
      "محیط «تحلیل لاگ سرور» بارگذاری شد. لاگ‌های واقعی داخل پوشه logs/ هستند.",
    quickCommands: [
      "tail -n 4 logs/error.log",
      `grep "ERROR" logs/error.log | wc -l`,
      "sort logs/access.log | uniq -c",
      `grep -i "failed" logs/auth.log`,
    ],
    vfs: SERVER_LOGS_VFS,
  },
  {
    id: "messy-files",
    titleFa: "مرتب‌سازی فایل‌ها",
    welcomeFa:
      "محیط «مرتب‌سازی فایل‌ها» بارگذاری شد. دستورات mkdir، mv، rm و chmod را تمرین کنید.",
    quickCommands: [
      "tree",
      "mkdir docs && mv todo.txt docs/",
      "chmod +x backup.sh",
      "stat backup.sh",
      `find . -name "*.txt"`,
    ],
    vfs: MESSY_FILES_VFS,
  },
];
