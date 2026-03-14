// src/components/ui/Tooltip.tsx
"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  content: string;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  className?: string;
}

export default function Tooltip({ content, children, side = "top", className }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className={cn(
            "absolute z-50 px-2 py-1 text-xs rounded-md whitespace-nowrap pointer-events-none animate-fade-up",
            "bg-[var(--text-primary)] text-[var(--bg-primary)]",
            side === "top" && "bottom-full mb-1.5 left-1/2 -translate-x-1/2",
            side === "bottom" && "top-full mt-1.5 left-1/2 -translate-x-1/2",
            side === "left" && "right-full mr-1.5 top-1/2 -translate-y-1/2",
            side === "right" && "left-full ml-1.5 top-1/2 -translate-y-1/2"
          )}
        >
          {content}
        </div>
      )}
    </div>
  );
}
