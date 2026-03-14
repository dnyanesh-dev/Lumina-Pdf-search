// src/components/pdf/HighlightPopup.tsx
"use client";

import { useState } from "react";
import { Trash2, Edit3, Check, X, Loader2 } from "lucide-react";
import { Highlight, HIGHLIGHT_COLORS } from "@/types";
import { truncate } from "@/lib/utils";

interface HighlightPopupProps {
  highlight: Highlight;
  onUpdated: (h: Highlight) => void;
  onDeleted: (id: string) => void;
  hideTip: () => void;
}

export default function HighlightPopup({
  highlight,
  onUpdated,
  onDeleted,
  hideTip,
}: HighlightPopupProps) {
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState(highlight?.note || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!highlight) return null;

  const colorMeta = HIGHLIGHT_COLORS.find((c) => c.value === highlight.color) || HIGHLIGHT_COLORS[0];

  const saveNote = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/highlights/${highlight.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note }),
      });
      if (res.ok) {
        const updated = await res.json();
        onUpdated(updated);
        setEditingNote(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await fetch(`/api/highlights/${highlight.id}`, { method: "DELETE" });
      onDeleted(highlight.id);
      hideTip();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="rounded-xl p-3 animate-fade-up"
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-color)",
        boxShadow: "var(--shadow-xl)",
        minWidth: 220,
        maxWidth: 280,
      }}
    >
      {/* Color indicator + page */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-full inline-block"
            style={{ background: highlight.color, border: `1.5px solid ${colorMeta.border}` }}
          />
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            Page {highlight.pageNumber}
          </span>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setEditingNote(true)}
            className="btn-ghost p-1"
            title="Edit note"
          >
            <Edit3 size={12} />
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-ghost p-1 hover:text-red-500"
            title="Delete highlight"
          >
            {deleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
          </button>
        </div>
      </div>

      {/* Quote */}
      <p
        className="text-xs leading-relaxed mb-2 rounded-md px-2 py-1.5"
        style={{ background: highlight.color, color: "var(--text-primary)" }}
      >
        {truncate(highlight.quote, 100)}
      </p>

      {/* Tags */}
      {highlight.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {highlight.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs px-1.5 py-0.5 rounded-full"
              style={{ background: "var(--accent-soft)", color: "var(--accent-secondary)" }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Note */}
      {editingNote ? (
        <div className="space-y-2">
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="input-field resize-none text-xs"
            rows={2}
            style={{ fontSize: "12px" }}
            autoFocus
          />
          <div className="flex gap-1">
            <button onClick={saveNote} disabled={saving} className="btn-primary py-1 px-2 text-xs flex-1 justify-center">
              {saving ? <Loader2 size={11} className="animate-spin" /> : <><Check size={11} /> Save</>}
            </button>
            <button onClick={() => setEditingNote(false)} className="btn-ghost py-1 px-2 text-xs">
              <X size={11} />
            </button>
          </div>
        </div>
      ) : highlight.note ? (
        <p className="text-xs italic" style={{ color: "var(--text-secondary)" }}>
          {truncate(highlight.note, 80)}
        </p>
      ) : null}
    </div>
  );
}
