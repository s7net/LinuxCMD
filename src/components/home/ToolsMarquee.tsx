const ECOSYSTEM_ITEMS = [
  "ls",
  "cd",
  "pwd",
  "grep",
  "find",
  "chmod",
  "chown",
  "sudo",
  "ssh",
  "scp",
  "rsync",
  "curl",
  "wget",
  "tar",
  "gzip",
  "git",
  "awk",
  "sed",
  "jq",
  "xargs",
  "sort",
  "uniq",
  "head",
  "tail",
  "systemctl",
  "journalctl",
  "ss",
  "ip",
  "dig",
  "ufw",
  "crontab",
  "tmux",
  "vim",
  "htop",
  "apt",
  "docker",
] as const;

function MarqueeTrack() {
  return (
    <div className="flex shrink-0 items-center">
      {ECOSYSTEM_ITEMS.map((item) => (
        <div
          key={item}
          className="flex shrink-0 items-center gap-7 pe-7"
        >
          <span className="font-mono text-xs font-medium text-fg-muted transition-colors duration-150 hover:text-fg">
            {item}
          </span>
          <span
            aria-hidden="true"
            className="h-1 w-1 rounded-full bg-hairline-strong"
          />
        </div>
      ))}
    </div>
  );
}

export function ToolsMarquee() {
  return (
    <div
      dir="ltr"
      aria-label="فهرست دستورات و ابزارهای لینوکس"
      className="relative overflow-hidden border-y border-hairline bg-canvas-alt/50 py-4"
    >
      {/* Subtle Edge Masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-0 z-10 w-20 bg-gradient-to-r from-canvas to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 end-0 z-10 w-20 bg-gradient-to-l from-canvas to-transparent"
      />

      <div className="animate-marquee flex w-max items-center">
        <MarqueeTrack />
        <MarqueeTrack />
      </div>
    </div>
  );
}
