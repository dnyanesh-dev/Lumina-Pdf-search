// src/components/ui/EmptyState.tsx
"use client";

import { BookOpen, Upload, Highlighter } from "lucide-react";

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 px-8 text-center">
      {/* Decorative background rings */}
      <div className="relative flex items-center justify-center">
        <div
          className="absolute w-48 h-48 rounded-full opacity-10"
          style={{ background: "var(--accent-primary)" }}
        />
        <div
          className="absolute w-32 h-32 rounded-full opacity-15"
          style={{ background: "var(--accent-primary)" }}
        />
        <div
          className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{ background: "var(--accent-primary)" }}
        >
          <BookOpen size={36} color="white" strokeWidth={1.5} />
        </div>
      </div>

      <div>
        <h2
          className="font-serif text-2xl mb-2"
          style={{ color: "var(--text-primary)" }}
        >
          Your research workspace
        </h2>
        <p
          className="text-sm max-w-sm leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          Upload a PDF from the sidebar to start reading, highlighting, and annotating your research.
        </p>
      </div>

      <div className="flex gap-8">
        {[
          { icon: Upload, label: "Upload PDFs", desc: "Drag & drop or click upload" },
          { icon: Highlighter, label: "Highlight Text", desc: "Select text to annotate" },
          { icon: BookOpen, label: "Manage Notes", desc: "Organize all your insights" },
        ].map(({ icon: Icon, label, desc }) => (
          <div key={label} className="flex flex-col items-center gap-2 max-w-[100px]">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--bg-card)", border: "1px solid var(--border-color)" }}
            >
              <Icon size={18} style={{ color: "var(--accent-primary)" }} />
            </div>
            <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>{label}</p>
            <p className="text-xs text-center leading-tight" style={{ color: "var(--text-muted)" }}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
