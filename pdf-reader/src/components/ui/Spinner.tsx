// src/components/ui/Spinner.tsx
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: string;
}

export default function Spinner({ size = 20, className, label }: SpinnerProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2", className)}>
      <Loader2
        size={size}
        className="animate-spin"
        style={{ color: "var(--accent-primary)" }}
      />
      {label && (
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          {label}
        </p>
      )}
    </div>
  );
}
