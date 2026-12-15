"use client";

import { FileCode2, FileText, Folder, FolderOpen } from "lucide-react";
import type { VfsNode } from "@/types/schema";
import { getNode } from "@/lib/vfs/vfs-core";
import { cn } from "@/lib/utils";

export interface FileTreePreviewProps {
  vfs: VfsNode;
  cwd: string;
  rootDisplayPath?: string;
  embedded?: boolean;
  onSelectPath?: (absPath: string, type: "file" | "dir") => void;
  className?: string;
}

interface TreeNodeProps {
  name: string;
  absPath: string;
  node: VfsNode;
  cwd: string;
  depth: number;
  onSelectPath?: (absPath: string, type: "file" | "dir") => void;
}

function TreeNodeItem({
  name,
  absPath,
  node,
  cwd,
  depth,
  onSelectPath,
}: TreeNodeProps) {
  const isCurrentDir = absPath === cwd;
  const isAncestor = cwd.startsWith(`${absPath}/`) || absPath === "/";
  const isHidden = name.startsWith(".") && name !== "/";
  const isExecutable =
    node.type === "file" && (node.permissions?.includes("x") ?? false);

  const sortedChildren =
    node.type === "dir" && node.children
      ? Object.entries(node.children).sort(([nameA, a], [nameB, b]) => {
          if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
          return nameA.localeCompare(nameB);
        })
      : [];

  return (
    <div>
      <button
        type="button"
        onClick={() => onSelectPath?.(absPath, node.type)}
        title={`${absPath} (${node.permissions ?? (node.type === "dir" ? "rwxr-xr-x" : "rw-r--r--")})`}
        style={{ paddingInlineStart: `${depth * 14 + 8}px` }}
        className={cn(
          "flex h-7 w-full items-center gap-2 rounded-[5px] pe-2 text-start font-mono text-xs transition-colors duration-150",
          onSelectPath && "cursor-pointer",
          isCurrentDir
            ? "bg-raised font-medium text-fg"
            : "text-fg-secondary hover:bg-raised/60 hover:text-fg"
        )}
      >
        {node.type === "dir" ? (
          isCurrentDir || isAncestor ? (
            <FolderOpen
              className="h-3.5 w-3.5 shrink-0 text-fg-muted"
              strokeWidth={1.5}
            />
          ) : (
            <Folder
              className="h-3.5 w-3.5 shrink-0 text-fg-muted"
              strokeWidth={1.5}
            />
          )
        ) : isExecutable ? (
          <FileCode2
            className="h-3.5 w-3.5 shrink-0 text-geist-green"
            strokeWidth={1.5}
          />
        ) : (
          <FileText
            className="h-3.5 w-3.5 shrink-0 text-fg-muted"
            strokeWidth={1.5}
          />
        )}

        <span
          className={cn(
            "truncate",
            isHidden && "opacity-65",
            isExecutable && "text-geist-green"
          )}
        >
          {name}
        </span>

        {isCurrentDir && (
          <span className="ms-auto h-1.5 w-1.5 shrink-0 rounded-full bg-geist-green" />
        )}
      </button>

      {sortedChildren.length > 0 && (
        <div className="mt-0.5 space-y-0.5">
          {sortedChildren.map(([childName, childNode]) => {
            const childAbs =
              absPath === "/" ? `/${childName}` : `${absPath}/${childName}`;
            return (
              <TreeNodeItem
                key={childAbs}
                name={childName}
                absPath={childAbs}
                node={childNode}
                cwd={cwd}
                depth={depth + 1}
                onSelectPath={onSelectPath}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function FileTreePreview({
  vfs,
  cwd,
  rootDisplayPath = "/home/student",
  embedded = false,
  onSelectPath,
  className,
}: FileTreePreviewProps) {
  const useHomeRoot =
    cwd === rootDisplayPath || cwd.startsWith(`${rootDisplayPath}/`);
  const effectiveRootPath = useHomeRoot ? rootDisplayPath : "/";
  const rootNode = getNode(vfs, effectiveRootPath) ?? vfs;
  const rootLabel = useHomeRoot ? "student" : "/";

  return (
    <div
      className={cn(
        "flex flex-col bg-canvas-alt text-fg",
        !embedded && "overflow-hidden rounded-[10px] border border-hairline",
        className
      )}
    >
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-hairline px-3.5">
        <span className="text-xs font-medium text-fg-secondary">فایل‌ها</span>
        <span dir="ltr" className="truncate font-mono text-[11px] text-fg-muted">
          {cwd === rootDisplayPath ? "~" : cwd.replace(rootDisplayPath, "~")}
        </span>
      </div>

      <div dir="ltr" className="flex-1 overflow-y-auto p-2.5">
        <TreeNodeItem
          name={rootLabel}
          absPath={effectiveRootPath}
          node={rootNode}
          cwd={cwd}
          depth={0}
          onSelectPath={onSelectPath}
        />
      </div>
    </div>
  );
}
