import type { VfsNode } from "@/types/schema";

export const DEFAULT_DIR_PERMS = "rwxr-xr-x";
export const DEFAULT_FILE_PERMS = "rw-r--r--";

export function cloneVfs(node: VfsNode): VfsNode {
  const cloned: VfsNode = {
    type: node.type,
    permissions: node.permissions ?? (node.type === "dir" ? DEFAULT_DIR_PERMS : DEFAULT_FILE_PERMS),
  };
  if (node.content !== undefined) {
    cloned.content = node.content;
  }
  if (node.children) {
    const nextChildren: Record<string, VfsNode> = {};
    for (const [key, child] of Object.entries(node.children)) {
      nextChildren[key] = cloneVfs(child);
    }
    cloned.children = nextChildren;
  }
  return cloned;
}

export function resolvePath(
  cwd: string,
  inputPath: string,
  homeDir = "/home/student"
): string {
  let raw = inputPath.trim();
  if (raw === "" || raw === "~") {
    raw = homeDir;
  } else if (raw.startsWith("~/")) {
    raw = `${homeDir}/${raw.slice(2)}`;
  }

  const combined = raw.startsWith("/") ? raw : `${cwd}/${raw}`;
  const segments = combined.split("/");
  const resolved: string[] = [];

  for (const seg of segments) {
    if (seg === "" || seg === ".") continue;
    if (seg === "..") {
      resolved.pop();
    } else {
      resolved.push(seg);
    }
  }

  return `/${resolved.join("/")}`;
}

export function splitPath(absPath: string): string[] {
  return absPath.split("/").filter(Boolean);
}

export function getNode(root: VfsNode, absPath: string): VfsNode | null {
  if (absPath === "/") return root;
  const parts = splitPath(absPath);
  let current: VfsNode = root;

  for (const part of parts) {
    if (current.type !== "dir" || !current.children) {
      return null;
    }
    const next = current.children[part];
    if (!next) return null;
    current = next;
  }

  return current;
}

export function getParentAndName(
  root: VfsNode,
  absPath: string
): { parent: VfsNode; name: string } | null {
  if (absPath === "/") return null;
  const parts = splitPath(absPath);
  const name = parts.pop();
  if (!name) return null;

  const parentPath = parts.length === 0 ? "/" : `/${parts.join("/")}`;
  const parent = getNode(root, parentPath);
  if (!parent || parent.type !== "dir") return null;

  return { parent, name };
}

export interface VfsOpResult {
  ok: boolean;
  error?: string;
  hintFa?: string;
}

export function createDirectory(
  root: VfsNode,
  absPath: string,
  recursive: boolean
): VfsOpResult {
  if (absPath === "/") {
    return recursive
      ? { ok: true }
      : { ok: false, error: "mkdir: cannot create directory '/': File exists" };
  }

  const parts = splitPath(absPath);
  let current = root;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i] ?? "";
    const isLast = i === parts.length - 1;
    if (!current.children) {
      current.children = {};
    }
    const existing = current.children[part];

    if (existing) {
      if (existing.type !== "dir") {
        return {
          ok: false,
          error: `mkdir: cannot create directory '${absPath}': File exists`,
          hintFa: "در این مسیر یک فایل با همین نام وجود دارد.",
        };
      }
      if (isLast && !recursive) {
        return {
          ok: false,
          error: `mkdir: cannot create directory '${absPath}': File exists`,
          hintFa: "این پوشه از قبل وجود دارد. برای جلوگیری از خطا می‌توانید از فلگ -p استفاده کنید.",
        };
      }
      current = existing;
      continue;
    }

    if (!isLast && !recursive) {
      return {
        ok: false,
        error: `mkdir: cannot create directory '${absPath}': No such file or directory`,
        hintFa: "پوشه‌های والد این مسیر وجود ندارند؛ برای ساخت پوشه‌های تودرتو از فلگ -p استفاده کنید.",
      };
    }

    const newDir: VfsNode = {
      type: "dir",
      permissions: DEFAULT_DIR_PERMS,
      children: {},
    };
    current.children[part] = newDir;
    current = newDir;
  }

  return { ok: true };
}

export function writeFileContent(
  root: VfsNode,
  absPath: string,
  content: string,
  append: boolean
): VfsOpResult {
  const info = getParentAndName(root, absPath);
  if (!info) {
    return {
      ok: false,
      error: `bash: ${absPath}: No such file or directory`,
      hintFa: "پوشه والد این فایل وجود ندارد؛ ابتدا آن را با mkdir بسازید.",
    };
  }

  if (!info.parent.children) {
    info.parent.children = {};
  }

  const existing = info.parent.children[info.name];
  if (existing && existing.type === "dir") {
    return {
      ok: false,
      error: `bash: ${absPath}: Is a directory`,
      hintFa: "این مسیر یک پوشه است و نمی‌توانید مستقیماً داخل آن متن بنویسید.",
    };
  }

  if (existing && append) {
    existing.content = (existing.content ?? "") + content;
  } else {
    info.parent.children[info.name] = {
      type: "file",
      permissions: existing?.permissions ?? DEFAULT_FILE_PERMS,
      content,
    };
  }

  return { ok: true };
}

export function touchFile(root: VfsNode, absPath: string): VfsOpResult {
  const existing = getNode(root, absPath);
  if (existing) {
    return { ok: true };
  }
  return writeFileContent(root, absPath, "", false);
}

export function removeNode(
  root: VfsNode,
  absPath: string,
  recursive: boolean,
  force: boolean
): VfsOpResult {
  if (absPath === "/") {
    return {
      ok: false,
      error: "rm: it is dangerous to operate recursively on '/'",
      hintFa: "حذف پوشه ریشه سیستم (/) برای ایمنی مسدود شده است!",
    };
  }

  const info = getParentAndName(root, absPath);
  if (!info || !info.parent.children || !info.parent.children[info.name]) {
    if (force) return { ok: true };
    return {
      ok: false,
      error: `rm: cannot remove '${absPath}': No such file or directory`,
      hintFa: "فایل یا پوشه‌ای با این نام پیدا نشد؛ با دستور ls نام دقیق آن را بررسی کنید.",
    };
  }

  const target = info.parent.children[info.name];
  if (target?.type === "dir" && !recursive) {
    return {
      ok: false,
      error: `rm: cannot remove '${absPath}': Is a directory`,
      hintFa: "برای حذف پوشه‌ها باید از فلگ بازگشتی -r (مثلاً rm -r folder) استفاده کنید.",
    };
  }

  delete info.parent.children[info.name];
  return { ok: true };
}

export function copyNode(
  root: VfsNode,
  srcAbs: string,
  dstAbs: string,
  recursive: boolean
): VfsOpResult {
  const srcNode = getNode(root, srcAbs);
  if (!srcNode) {
    return {
      ok: false,
      error: `cp: cannot stat '${srcAbs}': No such file or directory`,
      hintFa: "فایل یا پوشه مبدا وجود ندارد.",
    };
  }

  if (srcNode.type === "dir" && !recursive) {
    return {
      ok: false,
      error: `cp: -r not specified; omitting directory '${srcAbs}'`,
      hintFa: "برای کپی کردن پوشه باید فلگ -r را به دستور cp اضافه کنید (مثلاً cp -r src dst).",
    };
  }

  const existingDst = getNode(root, dstAbs);
  let finalDst = dstAbs;
  if (existingDst && existingDst.type === "dir") {
    const srcName = splitPath(srcAbs).pop() ?? "";
    finalDst = dstAbs === "/" ? `/${srcName}` : `${dstAbs}/${srcName}`;
  }

  const dstInfo = getParentAndName(root, finalDst);
  if (!dstInfo) {
    return {
      ok: false,
      error: `cp: cannot create '${dstAbs}': No such file or directory`,
      hintFa: "پوشه مقصد وجود ندارد.",
    };
  }

  if (!dstInfo.parent.children) {
    dstInfo.parent.children = {};
  }
  dstInfo.parent.children[dstInfo.name] = cloneVfs(srcNode);
  return { ok: true };
}

export function moveNode(
  root: VfsNode,
  srcAbs: string,
  dstAbs: string
): VfsOpResult {
  const srcNode = getNode(root, srcAbs);
  if (!srcNode) {
    return {
      ok: false,
      error: `mv: cannot stat '${srcAbs}': No such file or directory`,
      hintFa: "فایل یا پوشه مبدا برای جابه‌جایی پیدا نشد.",
    };
  }

  const copyRes = copyNode(root, srcAbs, dstAbs, true);
  if (!copyRes.ok) return copyRes;

  return removeNode(root, srcAbs, true, true);
}

const OCTAL_TO_RWX: Record<string, string> = {
  "0": "---",
  "1": "--x",
  "2": "-w-",
  "3": "-wx",
  "4": "r--",
  "5": "r-x",
  "6": "rw-",
  "7": "rwx",
};

export function applyChmod(
  root: VfsNode,
  absPath: string,
  mode: string
): VfsOpResult {
  const node = getNode(root, absPath);
  if (!node) {
    return {
      ok: false,
      error: `chmod: cannot access '${absPath}': No such file or directory`,
      hintFa: "فایل یا پوشه هدف برای تغییر مجوز پیدا نشد.",
    };
  }

  const currentPerms = (
    node.permissions ?? (node.type === "dir" ? DEFAULT_DIR_PERMS : DEFAULT_FILE_PERMS)
  ).split("");

  // Octal mode (e.g. 755, 644, 600)
  if (/^[0-7]{3}$/.test(mode)) {
    const next = mode
      .split("")
      .map((digit) => OCTAL_TO_RWX[digit] ?? "---")
      .join("");
    node.permissions = next;
    return { ok: true };
  }

  // Symbolic mode (e.g. +x, u+x, go-w, a+r, o=r)
  const match = /^([ugoa]*)([+-=])([rwx]+)$/.exec(mode);
  if (!match) {
    return {
      ok: false,
      error: `chmod: invalid mode: '${mode}'`,
      hintFa: "الگوی مجوز معتبر نیست؛ از عدد سه‌رقمی (مثل 755 یا 600) یا حالت نمادین (مثل +x یا u+w) استفاده کنید.",
    };
  }

  const who = match[1] || "a";
  const op = match[2] ?? "+";
  const perms = match[3] ?? "";

  const offsets: number[] = [];
  if (who.includes("a") || who.includes("u")) offsets.push(0);
  if (who.includes("a") || who.includes("g")) offsets.push(3);
  if (who.includes("a") || who.includes("o")) offsets.push(6);

  for (const base of offsets) {
    if (op === "=") {
      currentPerms[base] = perms.includes("r") ? "r" : "-";
      currentPerms[base + 1] = perms.includes("w") ? "w" : "-";
      currentPerms[base + 2] = perms.includes("x") ? "x" : "-";
    } else if (op === "+") {
      if (perms.includes("r")) currentPerms[base] = "r";
      if (perms.includes("w")) currentPerms[base + 1] = "w";
      if (perms.includes("x")) currentPerms[base + 2] = "x";
    } else if (op === "-") {
      if (perms.includes("r")) currentPerms[base] = "-";
      if (perms.includes("w")) currentPerms[base + 1] = "-";
      if (perms.includes("x")) currentPerms[base + 2] = "-";
    }
  }

  node.permissions = currentPerms.join("");
  return { ok: true };
}

export interface WalkEntry {
  absPath: string;
  relPath: string;
  name: string;
  node: VfsNode;
}

export function walkVfs(
  root: VfsNode,
  startAbsPath: string,
  displayPrefix = "."
): WalkEntry[] {
  const startNode = getNode(root, startAbsPath);
  if (!startNode) return [];

  const results: WalkEntry[] = [];

  function visit(node: VfsNode, abs: string, rel: string, name: string) {
    results.push({ absPath: abs, relPath: rel, name, node });
    if (node.type === "dir" && node.children) {
      const sortedNames = Object.keys(node.children).sort();
      for (const childName of sortedNames) {
        const child = node.children[childName];
        if (!child) continue;
        const childAbs = abs === "/" ? `/${childName}` : `${abs}/${childName}`;
        const childRel = rel === "/" ? `/${childName}` : `${rel}/${childName}`;
        visit(child, childAbs, childRel, childName);
      }
    }
  }

  const rootName = splitPath(startAbsPath).pop() ?? "/";
  visit(startNode, startAbsPath, displayPrefix, rootName);
  return results;
}

export function formatLongPermission(node: VfsNode): string {
  const prefix = node.type === "dir" ? "d" : "-";
  const perms =
    node.permissions ?? (node.type === "dir" ? DEFAULT_DIR_PERMS : DEFAULT_FILE_PERMS);
  return `${prefix}${perms}`;
}

export function getDefaultPlaygroundVfs(): VfsNode {
  return {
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
              "README.md": {
                type: "file",
                permissions: "rw-r--r--",
                content:
                  "# آزمایشگاه LinuxCMD\nبه ترمینال شبیه‌سازی‌شده لینوکس خوش آمدید!\nبرای دیدن لیست دستورات پشتیبانی‌شده بنویسید: help\n",
              },
              ".env": {
                type: "file",
                permissions: "rw-------",
                content: "APP_NAME=LinuxCMD\nPORT=3000\nDEBUG=true\n",
              },
              "run.sh": {
                type: "file",
                permissions: "rw-r--r--",
                content: "#!/bin/bash\necho \"Server started!\"\n",
              },
              docs: {
                type: "dir",
                permissions: "rwxr-xr-x",
                children: {
                  "linux-tips.txt": {
                    type: "file",
                    permissions: "rw-r--r--",
                    content:
                      "1. Use Tab to autocomplete commands and filenames.\n2. Use grep -rn to search text inside folders.\n3. Use pipes (|) to combine commands.\n",
                  },
                },
              },
              logs: {
                type: "dir",
                permissions: "rwxr-xr-x",
                children: {
                  "app.log": {
                    type: "file",
                    permissions: "rw-r--r--",
                    content:
                      "2026-12-15 10:00:01 INFO Application booted\n2026-12-15 10:01:12 WARN High latency on /api/search\n2026-12-15 10:02:05 ERROR Failed to connect to cache\n2026-12-15 10:03:20 INFO Retrying cache connection\n2026-12-15 10:04:00 ERROR Timeout waiting for worker\n2026-12-15 10:05:11 INFO Health check OK\n",
                  },
                },
              },
            },
          },
        },
      },
    },
  };
}
