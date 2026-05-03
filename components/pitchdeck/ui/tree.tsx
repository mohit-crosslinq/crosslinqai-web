"use client";

import { motion } from "framer-motion";

export interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
}

interface TreeProps {
  node: TreeNode;
  depth?: number;
}

export function Tree({ node, depth = 0 }: TreeProps) {
  const hasChildren = node.children && node.children.length > 0;
  const childCount = node.children?.length ?? 0;

  return (
    <div className="flex flex-col items-center">
      {/* Node card — fixed width so connectors can be calculated precisely */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, delay: depth * 0.08 }}
        className={`relative z-10 flex h-8 w-16 items-center justify-center rounded-lg border text-center text-[10px] font-semibold text-[color:var(--foreground)] shadow-sm transition-all duration-150 ease-out hover:scale-105 hover:-translate-y-0.5 hover:shadow-md hover:border-[color:var(--accent)]/40 sm:h-9 sm:w-20 sm:text-xs ${
          depth === 0
            ? "border-[color:var(--accent)]/50 bg-[color:var(--accent)]/10"
            : "border-[color:var(--border)] bg-[color:var(--panel)]"
        }`}
      >
        {node.label}
      </motion.div>

      {/* Children */}
      {hasChildren && (
        <div className="flex flex-col items-center">
          {/* Vertical stem from this node down */}
          <div className="h-4 w-px bg-[color:var(--border)]" />

          {/* Children row with gap-4 (1rem) */}
          <div className="flex gap-4">
            {node.children!.map((child, index) => (
              <div
                key={child.id}
                className="relative flex flex-col items-center"
              >
                {/* Horizontal connector segment — extends half the gap (0.5rem = 8px) into adjacent space */}
                {childCount > 1 && (
                  <div
                    className="absolute top-0 h-px bg-[color:var(--border)]"
                    style={{
                      left: index === 0 ? "50%" : "-0.5rem",
                      right: index === childCount - 1 ? "50%" : "-0.5rem",
                    }}
                  />
                )}

                {/* Vertical drop to child */}
                <div className="h-4 w-px bg-[color:var(--border)]" />

                <Tree node={child} depth={depth + 1} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
