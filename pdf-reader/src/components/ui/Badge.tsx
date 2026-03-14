// src/components/ui/Badge.tsx
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "accent" | "muted";
  className?: string;
}

export default function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium",
        variant === "accent" && "bg-[var(--accent-soft)] text-[var(--accent-secondary)]",
        variant === "muted" && "bg-[var(--bg-hover)] text-[var(--text-muted)]",
        variant === "default" && "bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-color)]",
        className
      )}
    >
      {children}
    </span>
  );
}
