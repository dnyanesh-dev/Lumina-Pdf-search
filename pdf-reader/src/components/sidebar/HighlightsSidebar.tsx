// src/components/sidebar/HighlightsSidebar.tsx
"use client";

import { useState } from "react";
import {
  MessageSquare, Tag, ChevronDown, ChevronUp, Trash2,
  Loader2, StickyNote, Filter, X
} from "lucide-react";
import { Document, Highlight, HIGHLIGHT_COLORS } from "@/types";
import { cn, truncate, formatDate } from "@/lib/utils";

interface HighlightsSidebarProps {
  document: Document | null;
  highlights: Highlight[];
  onHighlightClick: (h: Highlight) => void;
  onHighlightUpdated: (h: Highlight) => void;
  onHighlightDeleted: (id: string) => void;
  searchQuery: string;
}

export default function HighlightsSidebar({
  document,
  highlights,
  onHighlightClick,
  onHighlightUpdated,
  onHighlightDeleted,
  searchQuery,
}: HighlightsSidebarProps) {
  const [filterTag, setFilterTag] = useState("");
  const [filterPage, setFilterPage] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const allTags = Array.from(new Set(highlights.flatMap((h) => h.tags))).sort();

  const filtered = highlights.filter((h) => {
    if (filterTag && !h.tags.includes(filterTag)) return false;
    if (filterPage && h.pageNumber !== parseInt(filterPage)) return false;
    return true;
  });

  const clearFilters = () => {
    setFilterTag("");
    setFilterPage("");
  };

  const hasFilters = filterTag || filterPage;

  return (
    <aside className="sidebar-panel-right">
      {/* Header */}
      <div className="p-3 border-b" style={{ borderColor: "var(--border-color)" }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Highlights
          </span>
          <div className="flex items-center gap-1">
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="btn-ghost py-1 px-2 text-xs"
                style={{ color: "var(--accent-primary)" }}
              >
                <X size={11} /> Clear
              </button>
            )}
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={cn("btn-ghost p-1.5", showFilters && "bg-[var(--bg-hover)]")}
              title="Filter highlights"
            >
              <Filter size={13} />
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="space-y-2 mt-2 animate-fade-up">
            {/* Tag Filter */}
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="input-field py-1 text-xs"
              style={{ fontSize: "12px" }}
            >
              <option value="">All tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>

            {/* Page Filter */}
            <input
              type="number"
              placeholder="Filter by page…"
              value={filterPage}
              onChange={(e) => setFilterPage(e.target.value)}
              className="input-field py-1 text-xs"
              style={{ fontSize: "12px" }}
              min={1}
            />
          </div>
        )}
      </div>

      {/* Highlights List */}
      <div className="flex-1 overflow-y-auto p-2">
        {!document ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 py-12 px-4 text-center">
            <StickyNote size={24} style={{ color: "var(--text-muted)" }} />
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Open a document to see its highlights
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-2 py-12 px-4 text-center">
            <MessageSquare size={24} style={{ color: "var(--text-muted)" }} />
            <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
              {searchQuery || hasFilters ? "No matching highlights" : "No highlights yet"}
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {searchQuery || hasFilters
                ? "Try adjusting your search or filters"
                : "Select text in the PDF to create highlights"}
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {filtered.map((h) => (
              <HighlightCard
                key={h.id}
                highlight={h}
                onClick={() => onHighlightClick(h)}
                onUpdated={onHighlightUpdated}
                onDeleted={() => onHighlightDeleted(h.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="px-3 py-2 border-t text-xs"
        style={{ borderColor: "var(--border-color)", color: "var(--text-muted)" }}
      >
        {filtered.length} highlight{filtered.length !== 1 ? "s" : ""}
        {hasFilters ? " (filtered)" : ""}
      </div>
    </aside>
  );
}

function HighlightCard({
  highlight,
  onClick,
  onUpdated,
  onDeleted,
}: {
  highlight: Highlight;
  onClick: () => void;
  onUpdated: (h: Highlight) => void;
  onDeleted: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [noteValue, setNoteValue] = useState(highlight.note || "");
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const colorMeta = HIGHLIGHT_COLORS.find((c) => c.value === highlight.color) || HIGHLIGHT_COLORS[0];

  const saveNote = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/highlights/${highlight.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteValue }),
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

  const addTag = async (tag: string) => {
    if (!tag.trim() || highlight.tags.includes(tag.trim())) return;
    const newTags = [...highlight.tags, tag.trim()];
    const res = await fetch(`/api/highlights/${highlight.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tags: newTags }),
    });
    if (res.ok) {
      const updated = await res.json();
      onUpdated(updated);
      setTagInput("");
    }
  };

  const removeTag = async (tag: string) => {
    const newTags = highlight.tags.filter((t) => t !== tag);
    const res = await fetch(`/api/highlights/${highlight.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tags: newTags }),
    });
    if (res.ok) {
      const updated = await res.json();
      onUpdated(updated);
    }
  };

  const changeColor = async (color: string) => {
    const res = await fetch(`/api/highlights/${highlight.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ color }),
    });
    if (res.ok) {
      const updated = await res.json();
      onUpdated(updated);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this highlight?")) return;
    setDeleting(true);
    try {
      await fetch(`/api/highlights/${highlight.id}`, { method: "DELETE" });
      onDeleted();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="card p-3 transition-all duration-150 animate-fade-up group"
      style={{ cursor: "default" }}
    >
      {/* Quote + Jump */}
      <div
        className="rounded-md px-2.5 py-2 mb-2 cursor-pointer hover:opacity-80 transition-opacity"
        style={{
          background: highlight.color,
          borderLeft: `3px solid ${colorMeta.border}`,
        }}
        onClick={onClick}
        title="Jump to highlight"
      >
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-primary)" }}>
          {truncate(highlight.quote, 140)}
        </p>
      </div>

      {/* Meta */}
      <div className="flex items-center justify-between mb-2">
        <span
          className="text-xs px-1.5 py-0.5 rounded font-medium"
          style={{ background: "var(--bg-hover)", color: "var(--text-muted)" }}
        >
          p. {highlight.pageNumber}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setExpanded((v) => !v)}
            className="btn-ghost p-1"
            title={expanded ? "Collapse" : "Expand"}
          >
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-ghost p-1 opacity-0 group-hover:opacity-100 hover:text-red-500 transition-all"
            title="Delete highlight"
          >
            {deleting ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={12} />}
          </button>
        </div>
      </div>

      {/* Tags */}
      {highlight.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {highlight.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full"
              style={{ background: "var(--accent-soft)", color: "var(--accent-secondary)" }}
            >
              #{tag}
              {expanded && (
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:opacity-70 transition-opacity"
                >
                  <X size={10} />
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Note preview */}
      {highlight.note && !expanded && (
        <p className="text-xs italic" style={{ color: "var(--text-secondary)" }}>
          {truncate(highlight.note, 80)}
        </p>
      )}

      {/* Expanded details */}
      {expanded && (
        <div className="space-y-3 mt-3 pt-3 border-t animate-fade-up" style={{ borderColor: "var(--border-color)" }}>
          {/* Color picker */}
          <div>
            <p className="text-xs mb-1.5" style={{ color: "var(--text-muted)" }}>Color</p>
            <div className="flex gap-1.5">
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => changeColor(c.value)}
                  className="w-5 h-5 rounded-full transition-transform hover:scale-110"
                  style={{
                    background: c.value,
                    border: `2px solid ${c.border}`,
                    outline: highlight.color === c.value ? `2px solid var(--accent-primary)` : "none",
                    outlineOffset: 1,
                  }}
                  title={c.label}
                />
              ))}
            </div>
          </div>

          {/* Note editor */}
          <div>
            <p className="text-xs mb-1.5" style={{ color: "var(--text-muted)" }}>Note</p>
            {editingNote ? (
              <div className="space-y-2">
                <textarea
                  value={noteValue}
                  onChange={(e) => setNoteValue(e.target.value)}
                  className="input-field text-xs resize-none"
                  rows={3}
                  style={{ fontSize: "12px" }}
                  placeholder="Add a note…"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={saveNote}
                    disabled={saving}
                    className="btn-primary py-1 px-2 text-xs"
                  >
                    {saving ? <Loader2 size={11} className="animate-spin" /> : "Save"}
                  </button>
                  <button
                    onClick={() => { setEditingNote(false); setNoteValue(highlight.note || ""); }}
                    className="btn-ghost py-1 px-2 text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setEditingNote(true)}
                className="text-xs rounded-md px-2.5 py-2 cursor-text min-h-[40px] transition-colors"
                style={{
                  background: "var(--bg-secondary)",
                  color: highlight.note ? "var(--text-secondary)" : "var(--text-muted)",
                  border: "1px dashed var(--border-color)",
                }}
              >
                {highlight.note || "Click to add a note…"}
              </div>
            )}
          </div>

          {/* Tag input */}
          <div>
            <p className="text-xs mb-1.5" style={{ color: "var(--text-muted)" }}>Tags</p>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                placeholder="Add tag…"
                className="input-field py-1 flex-1 text-xs"
                style={{ fontSize: "12px" }}
              />
              <button
                onClick={() => addTag(tagInput)}
                className="btn-ghost py-1 px-2 text-xs"
              >
                <Tag size={12} />
              </button>
            </div>
          </div>

          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            {formatDate(highlight.createdAt)}
          </p>
        </div>
      )}
    </div>
  );
}
