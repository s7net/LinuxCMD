import type { TokenRole } from "@/types/schema";

export interface RawToken {
  part: string;
  role: TokenRole;
  /** The active command name this token belongs to (e.g. "grep" for "-rn") */
  commandContext?: string;
}

const CHAIN_OPERATORS = new Set(["|", "&&", "||", ";"]);
const REDIRECT_OPERATORS = new Set([">", ">>", "<", "2>", "2>>", "2>&1", "&>"]);

const SUBCOMMAND_TOOLS = new Set([
  "git",
  "apt",
  "apt-get",
  "systemctl",
  "docker",
  "npm",
  "yarn",
  "pnpm",
  "tmux",
  "ip",
  "ufw",
  "kubectl",
  "service",
]);

/**
 * Splits a shell command line into raw lexical chunks while respecting
 * single quotes, double quotes, backslash escapes, and shell operators.
 */
export function lexCommand(input: string): string[] {
  const chunks: string[] = [];
  let current = "";
  let quote: "'" | '"' | null = null;
  let i = 0;

  const pushCurrent = () => {
    if (current.length > 0) {
      chunks.push(current);
      current = "";
    }
  };

  while (i < input.length) {
    const ch = input[i] ?? "";
    const next = input[i + 1] ?? "";
    const next3 = input.slice(i, i + 4);

    // Handle active quotes
    if (quote !== null) {
      if (ch === "\\" && quote === '"' && i + 1 < input.length) {
        current += ch + next;
        i += 2;
        continue;
      }
      current += ch;
      if (ch === quote) {
        quote = null;
      }
      i += 1;
      continue;
    }

    // Outside quotes: whitespace separates tokens
    if (/\s/.test(ch)) {
      pushCurrent();
      i += 1;
      continue;
    }

    // Start of quoted string
    if (ch === '"' || ch === "'") {
      current += ch;
      quote = ch;
      i += 1;
      continue;
    }

    // Multi-character operators
    if (next3 === "2>&1") {
      pushCurrent();
      chunks.push("2>&1");
      i += 4;
      continue;
    }

    if (
      (ch === "2" && next === ">" && input[i + 2] === ">")
    ) {
      pushCurrent();
      chunks.push("2>>");
      i += 3;
      continue;
    }

    if (
      (ch === "&" && next === "&") ||
      (ch === "|" && next === "|") ||
      (ch === ">" && next === ">") ||
      (ch === "2" && next === ">") ||
      (ch === "&" && next === ">")
    ) {
      pushCurrent();
      chunks.push(ch + next);
      i += 2;
      continue;
    }

    // Single-character operators
    if (ch === "|" || ch === ";" || ch === ">" || ch === "<") {
      pushCurrent();
      chunks.push(ch);
      i += 1;
      continue;
    }

    // Backslash escape outside quotes
    if (ch === "\\" && i + 1 < input.length) {
      current += ch + next;
      i += 2;
      continue;
    }

    current += ch;
    i += 1;
  }

  pushCurrent();
  return chunks;
}

/**
 * Classifies lexical chunks into syntactic Command Anatomy roles
 * (sudo, command, subcommand, flag, argument, operator).
 */
export function tokenizeCommand(input: string): RawToken[] {
  const chunks = lexCommand(input.trim());
  const tokens: RawToken[] = [];

  let expectingCommand = true;
  let currentCommand: string | undefined;
  let expectingSubcommand = false;
  let expectingRedirectTarget = false;

  for (const part of chunks) {
    // Chain operators reset command context for the next pipeline segment
    if (CHAIN_OPERATORS.has(part)) {
      tokens.push({ part, role: "operator" });
      expectingCommand = true;
      currentCommand = undefined;
      expectingSubcommand = false;
      expectingRedirectTarget = false;
      continue;
    }

    // Redirection operators keep the current command context
    if (REDIRECT_OPERATORS.has(part)) {
      tokens.push({ part, role: "operator", commandContext: currentCommand });
      expectingRedirectTarget = part !== "2>&1";
      continue;
    }

    // Immediately after > or >> or < is always a file argument
    if (expectingRedirectTarget) {
      tokens.push({ part, role: "argument", commandContext: currentCommand });
      expectingRedirectTarget = false;
      continue;
    }

    // sudo prefix before a command
    if (expectingCommand && part === "sudo") {
      tokens.push({ part, role: "sudo" });
      continue;
    }

    // Primary command of this segment
    if (expectingCommand) {
      currentCommand = part;
      tokens.push({ part, role: "command", commandContext: currentCommand });
      expectingCommand = false;
      expectingSubcommand = SUBCOMMAND_TOOLS.has(part.toLowerCase());
      continue;
    }

    // Subcommand (e.g. "git commit", "apt install", "systemctl restart")
    if (expectingSubcommand && !part.startsWith("-")) {
      tokens.push({ part, role: "subcommand", commandContext: currentCommand });
      expectingSubcommand = false;
      continue;
    }

    // Flags: -x, -la, --long-flag, --key=value (but standalone "-" is an argument like "cd -")
    if (part.startsWith("-") && part.length > 1) {
      // Special case: chmod modes like "-x" or "-w" are treated as mode arguments
      if (
        currentCommand === "chmod" &&
        /^-[rwxXst]+$/.test(part)
      ) {
        tokens.push({ part, role: "argument", commandContext: currentCommand });
        continue;
      }
      tokens.push({ part, role: "flag", commandContext: currentCommand });
      continue;
    }

    // Everything else is an argument
    tokens.push({ part, role: "argument", commandContext: currentCommand });
  }

  return tokens;
}
