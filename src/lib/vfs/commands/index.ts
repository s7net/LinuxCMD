import type { CommandDoc, VfsNode } from "@/types/schema";
import {
  applyChmod,
  copyNode,
  createDirectory,
  formatLongPermission,
  getNode,
  moveNode,
  removeNode,
  resolvePath,
  touchFile,
  walkVfs,
} from "@/lib/vfs/vfs-core";

export interface CommandContext {
  vfs: VfsNode;
  cwd: string;
  prevCwd: string;
  homeDir: string;
  user: string;
  hostname?: string;
  history?: string[];
  stdin: string;
  commandsDocs: CommandDoc[];
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  hintFa?: string;
  exitCode: number;
  nextCwd?: string;
  nextPrevCwd?: string;
  clearScreen?: boolean;
}

export type BuiltinCommandHandler = (
  args: string[],
  ctx: CommandContext
) => CommandResult;

function ok(stdout = "", extra?: Partial<CommandResult>): CommandResult {
  return { stdout, stderr: "", exitCode: 0, ...extra };
}

function fail(stderr: string, hintFa?: string): CommandResult {
  return { stdout: "", stderr, hintFa, exitCode: 1 };
}

function parseShortFlags(args: string[]): { flags: Set<string>; positional: string[] } {
  const flags = new Set<string>();
  const positional: string[] = [];

  for (const arg of args) {
    if (arg.startsWith("--") && arg.length > 2) {
      flags.add(arg);
    } else if (arg.startsWith("-") && arg.length > 1) {
      for (const ch of arg.slice(1)) {
        flags.add(ch);
      }
    } else {
      positional.push(arg);
    }
  }

  return { flags, positional };
}

function globToRegex(pattern: string, caseInsensitive: boolean): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`, caseInsensitive ? "i" : "");
}

function formatSize(content: string | undefined, human: boolean): string {
  const bytes = content ? new TextEncoder().encode(content).length : 4096;
  if (!human) return String(bytes).padStart(5, " ");
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}M`.padStart(5, " ");
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)}K`.padStart(5, " ");
  return `${bytes}B`.padStart(5, " ");
}

const pwdCmd: BuiltinCommandHandler = (_args, ctx) => ok(ctx.cwd);

const cdCmd: BuiltinCommandHandler = (args, ctx) => {
  const target = args[0];
  let destAbs: string;

  if (!target || target === "~") {
    destAbs = ctx.homeDir;
  } else if (target === "-") {
    destAbs = ctx.prevCwd;
  } else {
    destAbs = resolvePath(ctx.cwd, target, ctx.homeDir);
  }

  const node = getNode(ctx.vfs, destAbs);
  if (!node) {
    return fail(
      `bash: cd: ${target ?? destAbs}: No such file or directory`,
      "چنین پوشه‌ای پیدا نشد؛ با دستور ls نام دقیق پوشه‌های موجود را بررسی کنید."
    );
  }
  if (node.type !== "dir") {
    return fail(
      `bash: cd: ${target}: Not a directory`,
      "این مسیر یک فایل است نه پوشه! برای خواندن فایل از دستور cat استفاده کنید."
    );
  }

  return ok(target === "-" ? destAbs : "", {
    nextCwd: destAbs,
    nextPrevCwd: ctx.cwd,
  });
};

const lsCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const showAll = flags.has("a") || flags.has("--all");
  const longFormat = flags.has("l");
  const human = flags.has("h") || flags.has("--human-readable");
  const onePerLine = flags.has("1");

  const targetArg = positional[0] ?? ".";
  const absPath = resolvePath(ctx.cwd, targetArg, ctx.homeDir);
  const node = getNode(ctx.vfs, absPath);

  if (!node) {
    return fail(
      `ls: cannot access '${targetArg}': No such file or directory`,
      "مسیر واردشده وجود ندارد؛ مطمئن شوید نام پوشه یا فایل را درست نوشته‌اید."
    );
  }

  if (node.type === "file") {
    if (longFormat) {
      return ok(
        `${formatLongPermission(node)} 1 ${ctx.user} ${ctx.user} ${formatSize(node.content, human)} Dec 15 12:00 ${targetArg}`
      );
    }
    return ok(targetArg);
  }

  const childNames = Object.keys(node.children ?? {}).sort();
  const visible = showAll
    ? [".", "..", ...childNames]
    : childNames.filter((name) => !name.startsWith("."));

  if (longFormat) {
    const lines = visible.map((name) => {
      const childNode: VfsNode =
        name === "." || name === ".."
          ? { type: "dir", permissions: "rwxr-xr-x" }
          : (node.children?.[name] ?? { type: "file", permissions: "rw-r--r--" });
      const sizeStr = formatSize(
        childNode.type === "file" ? childNode.content : undefined,
        human
      );
      const displayName = childNode.type === "dir" && name !== "." && name !== ".." ? `${name}/` : name;
      return `${formatLongPermission(childNode)} 1 ${ctx.user} ${ctx.user} ${sizeStr} Dec 15 12:00 ${displayName}`;
    });
    return ok(lines.join("\n"));
  }

  const formatted = visible.map((name) => {
    const child = node.children?.[name];
    return child?.type === "dir" ? `${name}/` : name;
  });

  return ok(onePerLine ? formatted.join("\n") : formatted.join("  "));
};

const mkdirCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const recursive = flags.has("p") || flags.has("--parents");

  if (positional.length === 0) {
    return fail(
      "mkdir: missing operand",
      "نام پوشه‌ای که می‌خواهید بسازید را وارد کنید (مثلاً: mkdir reports)."
    );
  }

  for (const dirArg of positional) {
    const abs = resolvePath(ctx.cwd, dirArg, ctx.homeDir);
    const res = createDirectory(ctx.vfs, abs, recursive);
    if (!res.ok) {
      return fail(res.error ?? "mkdir: error", res.hintFa);
    }
  }

  return ok("");
};

const touchCmd: BuiltinCommandHandler = (args, ctx) => {
  const { positional } = parseShortFlags(args);
  if (positional.length === 0) {
    return fail(
      "touch: missing file operand",
      "نام فایلی که می‌خواهید بسازید را بنویسید (مثلاً: touch notes.txt)."
    );
  }

  for (const fileArg of positional) {
    const abs = resolvePath(ctx.cwd, fileArg, ctx.homeDir);
    const res = touchFile(ctx.vfs, abs);
    if (!res.ok) {
      return fail(res.error ?? "touch: error", res.hintFa);
    }
  }

  return ok("");
};

const rmCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const recursive = flags.has("r") || flags.has("R") || flags.has("--recursive");
  const force = flags.has("f") || flags.has("--force");

  if (positional.length === 0) {
    return fail(
      "rm: missing operand",
      "نام فایل یا پوشه‌ای که می‌خواهید حذف کنید را مشخص کنید."
    );
  }

  for (const target of positional) {
    const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
    const res = removeNode(ctx.vfs, abs, recursive, force);
    if (!res.ok) {
      return fail(res.error ?? "rm: error", res.hintFa);
    }
  }

  return ok("");
};

const cpCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const recursive = flags.has("r") || flags.has("R") || flags.has("--recursive");

  if (positional.length < 2) {
    return fail(
      "cp: missing file operand",
      "دستور cp به دو مسیر نیاز دارد: مبدا و مقصد (مثلاً: cp a.txt b.txt)."
    );
  }

  const src = resolvePath(ctx.cwd, positional[0] ?? "", ctx.homeDir);
  const dst = resolvePath(ctx.cwd, positional[1] ?? "", ctx.homeDir);
  const res = copyNode(ctx.vfs, src, dst, recursive);
  if (!res.ok) {
    return fail(res.error ?? "cp: error", res.hintFa);
  }

  return ok("");
};

const mvCmd: BuiltinCommandHandler = (args, ctx) => {
  const { positional } = parseShortFlags(args);
  if (positional.length < 2) {
    return fail(
      "mv: missing file operand",
      "دستور mv به دو آرگومان نیاز دارد: نام/مسیر فعلی و نام/مسیر جدید (مثلاً: mv old.txt new.txt)."
    );
  }

  const src = resolvePath(ctx.cwd, positional[0] ?? "", ctx.homeDir);
  const dst = resolvePath(ctx.cwd, positional[1] ?? "", ctx.homeDir);
  const res = moveNode(ctx.vfs, src, dst);
  if (!res.ok) {
    return fail(res.error ?? "mv: error", res.hintFa);
  }

  return ok("");
};

const catCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const numberLines = flags.has("n") || flags.has("--number");

  let combined = "";

  if (positional.length === 0) {
    combined = ctx.stdin;
  } else {
    const chunks: string[] = [];
    for (const fileArg of positional) {
      const abs = resolvePath(ctx.cwd, fileArg, ctx.homeDir);
      const node = getNode(ctx.vfs, abs);
      if (!node) {
        return fail(
          `cat: ${fileArg}: No such file or directory`,
          "فایل مورد نظر پیدا نشد؛ با دستور ls نام فایل‌های پوشه را چک کنید."
        );
      }
      if (node.type === "dir") {
        return fail(
          `cat: ${fileArg}: Is a directory`,
          "این یک پوشه است! برای دیدن لیست فایل‌های داخل پوشه از ls استفاده کنید."
        );
      }
      chunks.push(node.content ?? "");
    }
    combined = chunks.join("");
  }

  const trimmed = combined.endsWith("\n") ? combined.slice(0, -1) : combined;
  if (!numberLines) {
    return ok(trimmed);
  }

  const numbered = trimmed
    .split("\n")
    .map((line, i) => `${String(i + 1).padStart(6, " ")}\t${line}`)
    .join("\n");
  return ok(numbered);
};

const echoCmd: BuiltinCommandHandler = (args) => {
  if (args[0] === "-n") {
    return ok(args.slice(1).join(" "));
  }
  return ok(args.join(" "));
};

const grepCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const ignoreCase = flags.has("i") || flags.has("--ignore-case");
  const showLineNum = flags.has("n") || flags.has("--line-number");
  const recursive = flags.has("r") || flags.has("R") || flags.has("--recursive");
  const invert = flags.has("v") || flags.has("--invert-match");
  const countOnly = flags.has("c") || flags.has("--count");

  const pattern = positional[0];
  if (!pattern) {
    return fail(
      "grep: missing search pattern",
      "الگوی جستجو را وارد کنید (مثلاً: grep \"ERROR\" logs/server.log)."
    );
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, ignoreCase ? "i" : "");
  } catch {
    const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    regex = new RegExp(escaped, ignoreCase ? "i" : "");
  }

  const targets = positional.slice(1);
  const outputLines: string[] = [];

  const searchContent = (content: string, filePrefix?: string) => {
    const rawLines = content.endsWith("\n")
      ? content.slice(0, -1).split("\n")
      : content.length === 0
        ? []
        : content.split("\n");
    let count = 0;

    rawLines.forEach((line, idx) => {
      const matched = regex.test(line);
      const keep = invert ? !matched : matched;
      if (keep) {
        count += 1;
        if (!countOnly) {
          const prefixParts: string[] = [];
          if (filePrefix) prefixParts.push(filePrefix);
          if (showLineNum) prefixParts.push(String(idx + 1));
          outputLines.push(
            prefixParts.length > 0 ? `${prefixParts.join(":")}:${line}` : line
          );
        }
      }
    });

    if (countOnly) {
      outputLines.push(filePrefix ? `${filePrefix}:${count}` : String(count));
    }
  };

  if (targets.length === 0) {
    if (ctx.stdin.length === 0) {
      return fail(
        "grep: missing file operand",
        "نام فایلی که می‌خواهید داخل آن بگردید را بنویسید یا خروجی دستور دیگری را با پایپ (|) به grep بدهید."
      );
    }
    searchContent(ctx.stdin);
    return ok(outputLines.join("\n"));
  }

  const showFilename = recursive || targets.length > 1;

  for (const target of targets) {
    const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node) {
      return fail(
        `grep: ${target}: No such file or directory`,
        "فایل یا پوشه هدف برای جستجو پیدا نشد."
      );
    }
    if (node.type === "dir") {
      if (!recursive) {
        return fail(
          `grep: ${target}: Is a directory`,
          "برای جستجو داخل تمام فایل‌های یک پوشه، فلگ -r را اضافه کنید (مثلاً: grep -rn \"ERROR\" logs)."
        );
      }
      const entries = walkVfs(ctx.vfs, abs, target);
      for (const entry of entries) {
        if (entry.node.type === "file") {
          searchContent(entry.node.content ?? "", entry.relPath);
        }
      }
    } else {
      searchContent(node.content ?? "", showFilename ? target : undefined);
    }
  }

  return ok(outputLines.join("\n"));
};

function runHeadOrTail(
  kind: "head" | "tail",
  args: string[],
  ctx: CommandContext
): CommandResult {
  let count = 10;
  const files: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i] ?? "";
    if (arg === "-n" && args[i + 1]) {
      const parsed = Number.parseInt(args[i + 1] ?? "10", 10);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        count = parsed;
      }
      i += 1;
    } else if (/^-\d+$/.test(arg)) {
      count = Number.parseInt(arg.slice(1), 10);
    } else if (!arg.startsWith("-")) {
      files.push(arg);
    }
  }

  let content = ctx.stdin;
  if (files.length > 0) {
    const target = files[0] ?? "";
    const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node) {
      return fail(
        `${kind}: cannot open '${target}': No such file or directory`,
        "فایل مورد نظر وجود ندارد."
      );
    }
    if (node.type === "dir") {
      return fail(`${kind}: error reading '${target}': Is a directory`);
    }
    content = node.content ?? "";
  }

  const trimmed = content.endsWith("\n") ? content.slice(0, -1) : content;
  if (trimmed.length === 0) return ok("");
  const lines = trimmed.split("\n");
  const sliced = kind === "head" ? lines.slice(0, count) : lines.slice(-count);
  return ok(sliced.join("\n"));
}

const headCmd: BuiltinCommandHandler = (args, ctx) => runHeadOrTail("head", args, ctx);
const tailCmd: BuiltinCommandHandler = (args, ctx) => runHeadOrTail("tail", args, ctx);

const wcCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const onlyLines = flags.has("l");
  const onlyWords = flags.has("w");
  const onlyBytes = flags.has("c");

  let content = ctx.stdin;
  let label = "";

  if (positional.length > 0) {
    const target = positional[0] ?? "";
    const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node) {
      return fail(`wc: ${target}: No such file or directory`, "فایل مورد نظر پیدا نشد.");
    }
    if (node.type === "dir") {
      return fail(`wc: ${target}: Is a directory`);
    }
    content = node.content ?? "";
    label = ` ${target}`;
  }

  const trimmed = content.endsWith("\n") ? content.slice(0, -1) : content;
  const lineCount = trimmed.length === 0 ? 0 : trimmed.split("\n").length;
  const wordCount = trimmed.trim().length === 0 ? 0 : trimmed.trim().split(/\s+/).length;
  const byteCount = new TextEncoder().encode(content).length;

  if (onlyLines) return ok(`${lineCount}${label}`);
  if (onlyWords) return ok(`${wordCount}${label}`);
  if (onlyBytes) return ok(`${byteCount}${label}`);

  return ok(`${lineCount}  ${wordCount}  ${byteCount}${label}`);
};

const findCmd: BuiltinCommandHandler = (args, ctx) => {
  let startArg = ".";
  let idx = 0;

  if (args[0] && !args[0].startsWith("-")) {
    startArg = args[0];
    idx = 1;
  }

  let namePattern: RegExp | null = null;
  let typeFilter: "file" | "dir" | null = null;

  for (; idx < args.length; idx++) {
    const arg = args[idx] ?? "";
    if ((arg === "-name" || arg === "-iname") && args[idx + 1]) {
      namePattern = globToRegex(args[idx + 1] ?? "*", arg === "-iname");
      idx += 1;
    } else if (arg === "-type" && args[idx + 1]) {
      const t = args[idx + 1];
      if (t === "f") typeFilter = "file";
      else if (t === "d") typeFilter = "dir";
      idx += 1;
    }
  }

  const startAbs = resolvePath(ctx.cwd, startArg, ctx.homeDir);
  const startNode = getNode(ctx.vfs, startAbs);
  if (!startNode) {
    return fail(
      `find: '${startArg}': No such file or directory`,
      "مسیر شروع جستجو وجود ندارد."
    );
  }

  const entries = walkVfs(ctx.vfs, startAbs, startArg);
  const matches = entries
    .filter((entry) => {
      if (typeFilter && entry.node.type !== typeFilter) return false;
      if (namePattern && !namePattern.test(entry.name)) return false;
      return true;
    })
    .map((entry) => entry.relPath);

  return ok(matches.join("\n"));
};

const chmodCmd: BuiltinCommandHandler = (args, ctx) => {
  const filtered = args.filter((a) => a !== "-R" && a !== "-v");
  const mode = filtered[0];
  const targets = filtered.slice(1);

  if (!mode || targets.length === 0) {
    return fail(
      "chmod: missing operand",
      "الگوی مجوز و نام فایل را وارد کنید (مثلاً: chmod +x run.sh یا chmod 755 run.sh)."
    );
  }

  for (const target of targets) {
    const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
    const res = applyChmod(ctx.vfs, abs, mode);
    if (!res.ok) {
      return fail(res.error ?? "chmod: error", res.hintFa);
    }
  }

  return ok("");
};

const whoamiCmd: BuiltinCommandHandler = (_args, ctx) => ok(ctx.user);

const hostnameCmd: BuiltinCommandHandler = (_args, ctx) =>
  ok(ctx.hostname ?? "linuxcmd");

const unameCmd: BuiltinCommandHandler = (args) => {
  const { flags } = parseShortFlags(args);
  if (flags.has("a") || flags.has("--all")) {
    return ok(
      "Linux linuxcmd 6.8.0-linuxcmd #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux"
    );
  }
  if (flags.has("r") || flags.has("--kernel-release")) {
    return ok("6.8.0-linuxcmd");
  }
  if (flags.has("m") || flags.has("--machine")) {
    return ok("x86_64");
  }
  if (flags.has("n") || flags.has("--nodename")) {
    return ok("linuxcmd");
  }
  return ok("Linux");
};

const dateCmd: BuiltinCommandHandler = () => {
  return ok(new Date().toUTCString());
};

const uptimeCmd: BuiltinCommandHandler = (args) => {
  const { flags } = parseShortFlags(args);
  if (flags.has("p") || flags.has("--pretty")) {
    return ok("up 2 days, 4 hours, 18 minutes");
  }
  return ok(" 15:42:10 up 2 days,  4:18,  1 user,  load average: 0.12, 0.08, 0.05");
};

const envCmd: BuiltinCommandHandler = (_args, ctx) => {
  return ok(
    [
      `USER=${ctx.user}`,
      `HOME=${ctx.homeDir}`,
      `PWD=${ctx.cwd}`,
      `HOSTNAME=${ctx.hostname ?? "linuxcmd"}`,
      "SHELL=/bin/bash",
      "LANG=fa_IR.UTF-8",
      "PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin",
    ].join("\n")
  );
};

const historyCmd: BuiltinCommandHandler = (args, ctx) => {
  const list = ctx.history ?? [];
  const limit = args[0] && /^\d+$/.test(args[0]) ? Number(args[0]) : list.length;
  const slice = list.slice(Math.max(0, list.length - limit));
  const offset = list.length - slice.length;
  if (slice.length === 0) return ok("");
  return ok(
    slice
      .map((cmd, i) => `${String(offset + i + 1).padStart(4, " ")}  ${cmd}`)
      .join("\n")
  );
};

const treeCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const showAll = flags.has("a");
  const target = positional[0] ?? ".";
  const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
  const root = getNode(ctx.vfs, abs);

  if (!root) {
    return fail(
      `tree: '${target}': No such file or directory`,
      `مسیر «${target}» وجود ندارد.`
    );
  }
  if (root.type !== "dir") {
    return ok(target);
  }

  const lines: string[] = [target];
  let dirs = 0;
  let files = 0;

  function renderDir(node: VfsNode, prefix: string) {
    const entries = Object.entries(node.children ?? {})
      .filter(([name]) => showAll || !name.startsWith("."))
      .sort(([a], [b]) => a.localeCompare(b));

    entries.forEach(([name, child], idx) => {
      const isLast = idx === entries.length - 1;
      const connector = isLast ? "└── " : "├── ";
      lines.push(`${prefix}${connector}${name}`);
      if (child.type === "dir") {
        dirs += 1;
        renderDir(child, prefix + (isLast ? "    " : "│   "));
      } else {
        files += 1;
      }
    });
  }

  renderDir(root, "");
  lines.push("");
  lines.push(`${dirs} directories, ${files} files`);
  return ok(lines.join("\n"));
};

const sortCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const reverse = flags.has("r") || flags.has("--reverse");
  const numeric = flags.has("n") || flags.has("--numeric-sort");
  const unique = flags.has("u") || flags.has("--unique");

  let text = "";
  if (positional.length === 0) {
    text = ctx.stdin;
  } else {
    const abs = resolvePath(ctx.cwd, positional[0] ?? "", ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node) {
      return fail(
        `sort: cannot read: ${positional[0]}: No such file or directory`,
        `فایل «${positional[0]}» پیدا نشد.`
      );
    }
    if (node.type === "dir") {
      return fail(`sort: read failed: ${positional[0]}: Is a directory`);
    }
    text = node.content ?? "";
  }

  let lines = text.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines = lines.slice(0, -1);
  }

  lines.sort((a, b) => {
    const cmp = numeric
      ? (parseFloat(a) || 0) - (parseFloat(b) || 0)
      : a.localeCompare(b);
    return reverse ? -cmp : cmp;
  });

  if (unique) {
    lines = Array.from(new Set(lines));
  }

  return ok(lines.join("\n"));
};

const uniqCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const showCount = flags.has("c") || flags.has("--count");
  const onlyDupes = flags.has("d") || flags.has("--repeated");

  let text = "";
  if (positional.length === 0) {
    text = ctx.stdin;
  } else {
    const abs = resolvePath(ctx.cwd, positional[0] ?? "", ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node || node.type !== "file") {
      return fail(
        `uniq: ${positional[0]}: No such file or directory`,
        `فایل «${positional[0]}» پیدا نشد.`
      );
    }
    text = node.content ?? "";
  }

  let lines = text.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines = lines.slice(0, -1);
  }

  const groups: { line: string; count: number }[] = [];
  for (const line of lines) {
    const prev = groups[groups.length - 1];
    if (prev && prev.line === line) {
      prev.count += 1;
    } else {
      groups.push({ line, count: 1 });
    }
  }

  const filtered = onlyDupes ? groups.filter((g) => g.count > 1) : groups;
  const output = filtered.map((g) =>
    showCount ? `${String(g.count).padStart(7, " ")} ${g.line}` : g.line
  );
  return ok(output.join("\n"));
};

const statCmd: BuiltinCommandHandler = (args, ctx) => {
  const target = args[0];
  if (!target) {
    return fail(
      "stat: missing operand",
      "نام فایل یا پوشه را وارد کنید (مثلاً: stat README.md)."
    );
  }
  const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
  const node = getNode(ctx.vfs, abs);
  if (!node) {
    return fail(
      `stat: cannot stat '${target}': No such file or directory`,
      `مسیر «${target}» وجود ندارد.`
    );
  }
  const perms = formatLongPermission(node);
  const size =
    node.type === "file"
      ? new TextEncoder().encode(node.content ?? "").length
      : 4096;
  const kind = node.type === "dir" ? "directory" : "regular file";
  return ok(
    [
      `  File: ${target}`,
      `  Size: ${size}\t\tType: ${kind}`,
      `Access: (${perms})  Uid: ( 1000/${ctx.user})   Gid: ( 1000/${ctx.user})`,
    ].join("\n")
  );
};

const cutCmd: BuiltinCommandHandler = (args, ctx) => {
  let delimiter = "\t";
  let fieldSpec = "";
  const files: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const a = args[i] ?? "";
    if (a === "-d" && args[i + 1]) {
      delimiter = args[i + 1] ?? "\t";
      i++;
    } else if (a.startsWith("-d") && a.length > 2) {
      delimiter = a.slice(2);
    } else if (a === "-f" && args[i + 1]) {
      fieldSpec = args[i + 1] ?? "";
      i++;
    } else if (a.startsWith("-f") && a.length > 2) {
      fieldSpec = a.slice(2);
    } else if (!a.startsWith("-")) {
      files.push(a);
    }
  }

  if (!fieldSpec) {
    return fail(
      "cut: you must specify a list of fields (-f)",
      "شماره ستون را با -f مشخص کنید (مثلاً: cut -d \" \" -f 2 logs/access.log)."
    );
  }

  let text = "";
  if (files.length === 0) {
    text = ctx.stdin;
  } else {
    const abs = resolvePath(ctx.cwd, files[0] ?? "", ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node || node.type !== "file") {
      return fail(
        `cut: ${files[0]}: No such file or directory`,
        `فایل «${files[0]}» پیدا نشد.`
      );
    }
    text = node.content ?? "";
  }

  const indices = fieldSpec
    .split(",")
    .map((n) => Number(n) - 1)
    .filter((n) => !Number.isNaN(n) && n >= 0);

  let lines = text.split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") {
    lines = lines.slice(0, -1);
  }

  const out = lines.map((line) => {
    const cols = line.split(delimiter);
    return indices.map((idx) => cols[idx] ?? "").join(delimiter);
  });

  return ok(out.join("\n"));
};

const trCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const del = flags.has("d");
  const set1 = positional[0] ?? "";
  const set2 = positional[1] ?? "";

  if (!set1) {
    return fail(
      "tr: missing operand",
      "دو مجموعه کاراکتر بدهید (مثلاً: echo hello | tr a-z A-Z)."
    );
  }

  function expandRange(spec: string): string {
    if (spec === "a-z" || spec === "[:lower:]") return "abcdefghijklmnopqrstuvwxyz";
    if (spec === "A-Z" || spec === "[:upper:]") return "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (spec === "0-9" || spec === "[:digit:]") return "0123456789";
    return spec;
  }

  const from = expandRange(set1);
  const to = expandRange(set2);
  let output = "";

  for (const ch of ctx.stdin) {
    const idx = from.indexOf(ch);
    if (del) {
      if (idx === -1) output += ch;
    } else if (idx !== -1 && to.length > 0) {
      output += to[Math.min(idx, to.length - 1)] ?? ch;
    } else {
      output += ch;
    }
  }

  return ok(output);
};

const sedCmd: BuiltinCommandHandler = (args, ctx) => {
  const expr = args.find((a) => !a.startsWith("-")) ?? "";
  const fileArg = args.filter((a) => !a.startsWith("-"))[1];

  const match = expr.match(/^s\/([^/]*)\/([^/]*)\/(g?i?|i?g?)$/);
  if (!match) {
    return fail(
      `sed: unsupported expression '${expr}'`,
      "از الگوی جایگزینی استفاده کنید (مثلاً: sed 's/ERROR/FIXED/g' logs/app.log)."
    );
  }

  const [, search, replace, mod] = match;
  let text = "";
  if (!fileArg) {
    text = ctx.stdin;
  } else {
    const abs = resolvePath(ctx.cwd, fileArg, ctx.homeDir);
    const node = getNode(ctx.vfs, abs);
    if (!node || node.type !== "file") {
      return fail(
        `sed: can't read ${fileArg}: No such file or directory`,
        `فایل «${fileArg}» پیدا نشد.`
      );
    }
    text = node.content ?? "";
  }

  try {
    const regex = new RegExp(search ?? "", mod ?? "");
    return ok(
      text
        .split("\n")
        .map((line) => line.replace(regex, replace ?? ""))
        .join("\n")
    );
  } catch {
    return fail("sed: invalid regular expression");
  }
};

const duCmd: BuiltinCommandHandler = (args, ctx) => {
  const { flags, positional } = parseShortFlags(args);
  const human = flags.has("h");
  const target = positional[0] ?? ".";
  const abs = resolvePath(ctx.cwd, target, ctx.homeDir);
  const root = getNode(ctx.vfs, abs);

  if (!root) {
    return fail(
      `du: cannot access '${target}': No such file or directory`,
      `مسیر «${target}» وجود ندارد.`
    );
  }

  function calcBytes(node: VfsNode): number {
    if (node.type === "file") {
      return Math.max(512, new TextEncoder().encode(node.content ?? "").length);
    }
    return Object.values(node.children ?? {}).reduce(
      (sum, child) => sum + calcBytes(child),
      4096
    );
  }

  const fmt = (bytes: number) =>
    human
      ? bytes >= 1024 * 1024
        ? `${(bytes / (1024 * 1024)).toFixed(1)}M`
        : `${Math.max(1, Math.round(bytes / 1024))}K`
      : String(Math.max(4, Math.ceil(bytes / 1024)));

  if (root.type === "file" || flags.has("s")) {
    return ok(`${fmt(calcBytes(root))}\t${target}`);
  }

  const lines = Object.entries(root.children ?? {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, child]) => `${fmt(calcBytes(child))}\t${target === "." ? `./${name}` : `${target}/${name}`}`);
  lines.push(`${fmt(calcBytes(root))}\t${target}`);
  return ok(lines.join("\n"));
};

const dfCmd: BuiltinCommandHandler = (args) => {
  const { flags } = parseShortFlags(args);
  if (flags.has("h")) {
    return ok(
      [
        "Filesystem      Size  Used Avail Use% Mounted on",
        "/dev/nvme0n1p2  120G   38G   76G  34% /",
        "tmpfs           7.8G  1.2M  7.8G   1% /tmp",
        "/dev/nvme0n1p1  512M   48M  464M  10% /boot/efi",
      ].join("\n")
    );
  }
  return ok(
    [
      "Filesystem     1K-blocks     Used Available Use% Mounted on",
      "/dev/nvme0n1p2 125829120 39845888  79691776  34% /",
      "tmpfs            8192000     1228   8190772   1% /tmp",
    ].join("\n")
  );
};

const freeCmd: BuiltinCommandHandler = (args) => {
  const { flags } = parseShortFlags(args);
  if (flags.has("h")) {
    return ok(
      [
        "               total        used        free      shared  buff/cache   available",
        "Mem:            15Gi       3.8Gi       6.4Gi       280Mi       5.3Gi        11Gi",
        "Swap:          2.0Gi          0B       2.0Gi",
      ].join("\n")
    );
  }
  return ok(
    [
      "               total        used        free      shared  buff/cache   available",
      "Mem:        16384000     3984588     6710886      286720     5557452    11534336",
      "Swap:        2097152           0     2097152",
    ].join("\n")
  );
};

const psCmd: BuiltinCommandHandler = (_args, ctx) => {
  return ok(
    [
      "USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND",
      "root         1  0.0  0.1 168420 11240 ?        Ss   08:00   0:02 /sbin/init",
      "root       812  0.0  0.1  15420  5210 ?        Ss   08:00   0:00 sshd: /usr/sbin/sshd",
      "www-data  1042  0.2  0.4  54210 18420 ?        S    08:01   0:14 nginx: worker process",
      `${ctx.user.padEnd(10, " ")}2104  0.1  0.2  21480  6420 pts/0    Ss   12:10   0:00 -bash`,
      `${ctx.user.padEnd(10, " ")}2318  0.0  0.1  11420  3180 pts/0    R+   12:42   0:00 ps aux`,
    ].join("\n")
  );
};

const idCmd: BuiltinCommandHandler = (_args, ctx) =>
  ok(`uid=1000(${ctx.user}) gid=1000(${ctx.user}) groups=1000(${ctx.user}),27(sudo),999(docker)`);

const whichCmd: BuiltinCommandHandler = (args) => {
  const target = args[0];
  if (!target) {
    return fail("which: missing command name", "نام دستور را وارد کنید (مثلاً: which grep).");
  }
  if (BUILTIN_COMMAND_HANDLERS[target]) {
    return ok(`/usr/bin/${target}`);
  }
  return fail(`${target} not found`, `دستور «${target}» در این شبیه‌ساز نصب نیست.`);
};

const aliasCmd: BuiltinCommandHandler = () => {
  return ok(
    [
      "alias ll='ls -la'",
      "alias la='ls -a'",
      "alias grep='grep --color=auto'",
    ].join("\n")
  );
};

const clearCmd: BuiltinCommandHandler = () => ok("", { clearScreen: true });

const helpCmd: BuiltinCommandHandler = () => {
  const text = [
    "دستورات پشتیبانی‌شده در ترمینال شبیه‌سازی‌شده LinuxCMD (۴۰ دستور):",
    "",
    "  ناوبری و فایل:    pwd, ls, cd, mkdir, touch, rm, cp, mv, tree, stat, du",
    "  متن و پردازش:     cat, echo, grep, head, tail, wc, sort, uniq, cut, tr, sed, find",
    "  سیستم و منابع:    whoami, id, hostname, uname, date, uptime, df, free, ps, env, history",
    "  مجوز و ابزار:     chmod, which, alias, clear, help, man <cmd>",
    "  عملگرها و هوش:    |  >  >>  &&  !!  $USER  $PWD  Tab / → (تکمیل خودکار)",
    "",
    "نکته: برای راهنمای فارسی هر دستور بنویسید: man grep",
  ].join("\n");
  return ok(text);
};

const manCmd: BuiltinCommandHandler = (args, ctx) => {
  const target = args[0]?.toLowerCase();
  if (!target) {
    return fail(
      "What manual page do you want?",
      "نام دستور را بعد از man بنویسید (مثلاً: man ls یا man grep)."
    );
  }

  const doc = ctx.commandsDocs.find((c) => c.name.toLowerCase() === target);
  if (!doc) {
    return fail(
      `No manual entry for ${target}`,
      `راهنمای کامل دستور ${target} هنوز در این شبیه‌ساز ثبت نشده است. با دستور help لیست دستورات موجود را ببینید.`
    );
  }

  const commonFlags = doc.flags
    .slice(0, 5)
    .map((f) => `  ${f.flag.padEnd(18, " ")} ${f.descriptionFa}`)
    .join("\n");

  const lines = [
    `=== راهنمای فارسی دستور ${doc.name} ===`,
    `خلاصه: ${doc.tldrFa}`,
    `سینتکس: ${doc.syntax}`,
    "",
    "فلگ‌های کاربردی:",
    commonFlags || "  (بدون فلگ اجباری)",
  ];

  return ok(lines.join("\n"));
};

export const BUILTIN_COMMAND_HANDLERS: Record<string, BuiltinCommandHandler> = {
  pwd: pwdCmd,
  ls: lsCmd,
  cd: cdCmd,
  mkdir: mkdirCmd,
  touch: touchCmd,
  rm: rmCmd,
  cp: cpCmd,
  mv: mvCmd,
  tree: treeCmd,
  stat: statCmd,
  du: duCmd,
  cat: catCmd,
  echo: echoCmd,
  grep: grepCmd,
  head: headCmd,
  tail: tailCmd,
  wc: wcCmd,
  sort: sortCmd,
  uniq: uniqCmd,
  cut: cutCmd,
  tr: trCmd,
  sed: sedCmd,
  find: findCmd,
  chmod: chmodCmd,
  whoami: whoamiCmd,
  id: idCmd,
  hostname: hostnameCmd,
  uname: unameCmd,
  date: dateCmd,
  uptime: uptimeCmd,
  df: dfCmd,
  free: freeCmd,
  ps: psCmd,
  env: envCmd,
  history: historyCmd,
  which: whichCmd,
  alias: aliasCmd,
  clear: clearCmd,
  help: helpCmd,
  man: manCmd,
};

export const SUPPORTED_COMMAND_NAMES = Object.keys(BUILTIN_COMMAND_HANDLERS).sort();

const SUPPORTED_COMMAND_SET = new Set<string>(SUPPORTED_COMMAND_NAMES);

/**
 * Checks whether every segment of a shell command string can actually be
 * executed inside the browser VFS simulator (avoiding broken "Test in Terminal"
 * buttons on commands like `docker`, `systemctl`, `Ctrl+R`, or placeholder syntax).
 */
export function isCommandRunnableInVfs(commandLine: string): boolean {
  const trimmed = commandLine.trim();
  if (!trimmed) return false;

  // Reject keyboard shortcuts, placeholders, command substitution, or history expansion
  if (
    /<[^>]+>/.test(trimmed) ||
    /\$\(/.test(trimmed) ||
    /`/.test(trimmed) ||
    /^Ctrl\+/i.test(trimmed) ||
    /^Alt\+/i.test(trimmed) ||
    trimmed.includes("!!") ||
    trimmed.startsWith("^")
  ) {
    return false;
  }

  const segments = trimmed
    .split(/\s*(?:\|\||&&|\||;)\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) return false;

  return segments.every((seg) => {
    const firstWord = seg.split(/\s+/)[0] ?? "";
    return SUPPORTED_COMMAND_SET.has(firstWord);
  });
}
