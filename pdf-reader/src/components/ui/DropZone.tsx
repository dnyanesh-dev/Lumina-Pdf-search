// src/components/ui/DropZone.tsx
"use client";

import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropZoneProps {
  onFile: (file: File) => void;
  disabled?: boolean;
  className?: string;
}

export default function DropZone({ onFile, disabled, className }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      onFile(file);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) {
          e.dataTransfer.dropEffect = "copy";
          setDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setDragging(false);
        }
      }}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      className={cn(
        "border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-3",
        "cursor-pointer transition-all duration-200",
        dragging
          ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] scale-[1.01]"
          : "border-[var(--border-strong)] hover:border-[var(--accent-primary)] hover:bg-[var(--bg-hover)]",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center"
        style={{ background: dragging ? "var(--accent-primary)" : "var(--bg-hover)" }}
      >
        <Upload
          size={18}
          style={{ color: dragging ? "white" : "var(--text-muted)" }}
        />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
          {dragging ? "Drop to upload" : "Drop a PDF here"}
        </p>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
          or click to browse
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleChange}
        className="hidden"
        disabled={disabled}
      />
    </div>
  );
}
