// src/components/pdf/HighlightTip.tsx
"use client";

import { useState } from "react";
import { Check, X, Highlighter } from "lucide-react";
import { HIGHLIGHT_COLORS } from "@/types";

interface HighlightTipProps {
  onOpen: () => void;
  onConfirm: (comment: { text: string; emoji: string }) => void;
  selectedColor: string;
  onColorChange: (color: string) => void;
}

export default function HighlightTip({
  onOpen,
  onConfirm,
  selectedColor,
  onColorChange,
}: HighlightTipProps) {
  const [expanded, setExpanded] = useState(false);
  const [note, setNote] = useState("");

  const handleHighlight = () => {
    setExpanded(true);
    onOpen();
  };

  const handleConfirm = () => {
    onConfirm({ text: note, emoji: "" });
    setNote("");
    setExpanded(false);
  };

  if (!expanded) {
    return (
      <div
        className="flex items-center gap-2 rounded-xl px-3 py-2 animate-fade-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          boxShadow: "var(--shadow-xl)",
        }}
      >
        {/* Color swatches */}
        <div className="flex gap-1">
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => onColorChange(c.value)}
              className="w-4 h-4 rounded-full transition-transform hover:scale-125"
              style={{
                background: c.value,
                border: `1.5px solid ${c.border}`,
                outline: selectedColor === c.value ? "2px solid var(--accent-primary)" : "none",
                outlineOffset: 1,
              }}
              title={c.label}
            />
          ))}
        </div>

        <div className="w-px h-4" style={{ background: "var(--border-color)" }} />

        {/* Highlight button */}
        <button
          onClick={handleHighlight}
          className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-lg transition-all hover:scale-105"
          style={{
            background: selectedColor,
            color: "var(--text-primary)",
          }}
        >
          <Highlighter size={12} />
          Highlight
        </button>
      </div>
    );
  }

  return (
    <div
      className="rounded-xl p-3 animate-fade-up w-64"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        boxShadow: "var(--shadow-xl)",
      }}
    >
      <p className="text-xs font-medium mb-2" style={{ color: "var(--text-secondary)" }}>
        Add a note (optional)
      </p>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Your thoughts about this passage…"
        className="input-field resize-none text-xs mb-2"
        rows={3}
        style={{ fontSize: "12px" }}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.metaKey) handleConfirm();
          if (e.key === "Escape") { setExpanded(false); }
        }}
      />
      <div className="flex gap-2">
        <button onClick={handleConfirm} className="btn-primary flex-1 py-1.5 text-xs justify-center">
          <Check size={12} /> Save
        </button>
        <button
          onClick={() => setExpanded(false)}
          className="btn-ghost py-1.5 px-3 text-xs"
        >
          <X size={12} />
        </button>
      </div>
      <p className="text-xs mt-1.5 text-center" style={{ color: "var(--text-muted)" }}>
        ⌘ + Enter to save
      </p>
    </div>
  );
}
