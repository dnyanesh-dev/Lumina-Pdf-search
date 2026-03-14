"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  X,
  Plus,
  FileText,
  Trash2,
  Eye,
  Edit3,
  Loader2,
  Type,
  List,
  Heading1,
  Bold,
  Italic,
  GripVertical,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Note } from "@/types";
import { cn, formatDate } from "@/lib/utils";

interface NotesPanelProps {
  documentId: string | null;
  documentTitle?: string;
  isOpen: boolean;
  onClose: () => void;
}

function insertAtCursor(
  textarea: HTMLTextAreaElement | null,
  before: string,
  after: string = ""
) {
  if (!textarea) return;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const text = textarea.value;
  const newText = text.slice(0, start) + before + text.slice(start, end) + after + text.slice(end);
  textarea.value = newText;
  textarea.focus();
  textarea.setSelectionRange(start + before.length, start + before.length + (end - start));
  return newText;
}

export default function NotesPanel({
  documentId,
  documentTitle,
  isOpen,
  onClose,
}: NotesPanelProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [previewMode, setPreviewMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement | null>(null);
  const [position, setPosition] = useState({ x: 24, y: 80 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const selectedNote = notes.find((n) => n.id === selectedId);

  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  }, [position]);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: MouseEvent) => {
      const maxX = Math.max(0, (typeof window !== "undefined" ? window.innerWidth : 800) - 420);
      const maxY = Math.max(0, (typeof window !== "undefined" ? window.innerHeight : 600) - 400);
      setPosition({
        x: Math.min(maxX, Math.max(0, e.clientX - dragStart.current.x)),
        y: Math.min(maxY, Math.max(0, e.clientY - dragStart.current.y)),
      });
    };
    const onUp = () => setIsDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [isDragging]);

  const fetchNotes = useCallback(async () => {
    if (!documentId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/documents/${documentId}/notes`);
      if (res.ok) {
        const data = await res.json();
        setNotes(data);
        setSelectedId(data.length > 0 ? data[0].id : null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [documentId]);

  useEffect(() => {
    if (isOpen && documentId) fetchNotes();
  }, [isOpen, documentId, fetchNotes]);

  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content);
    } else {
      setTitle("");
      setContent("");
    }
  }, [selectedNote?.id, selectedNote?.title, selectedNote?.content]);

  const saveNote = useCallback(
    async (updates: { title?: string; content?: string }) => {
      if (!selectedId || !documentId) return;
      setSaving(true);
      try {
        const res = await fetch(`/api/notes/${selectedId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });
        if (res.ok) {
          const updated = await res.json();
          setNotes((prev) => prev.map((n) => (n.id === selectedId ? updated : n)));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setSaving(false);
      }
    },
    [selectedId, documentId]
  );

  const handleCreateNote = async () => {
    if (!documentId) return;
    try {
      const res = await fetch(`/api/documents/${documentId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Untitled note", content: "" }),
      });
      if (res.ok) {
        const created = await res.json();
        setNotes((prev) => [created, ...prev]);
        setSelectedId(created.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteNote = async () => {
    if (!selectedId || !confirm("Delete this note?")) return;
    try {
      const res = await fetch(`/api/notes/${selectedId}`, { method: "DELETE" });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== selectedId));
        const next = notes.find((n) => n.id !== selectedId);
        setSelectedId(next?.id ?? null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (!selectedId) return;
    const t = setTimeout(() => saveNote({ title, content }), 600);
    return () => clearTimeout(t);
  }, [title, content, selectedId, saveNote]);

  const format = (before: string, after = "") => {
    const next = insertAtCursor(contentRef.current, before, after);
    if (next !== undefined) setContent(next);
  };

  const handlePreviewToggle = useCallback(() => {
    setPreviewMode((v) => !v);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed z-50 flex flex-col rounded-xl shadow-2xl animate-fade-up"
        style={{
        left: position.x,
        top: position.y,
        width: 420,
        maxWidth: "95vw",
        height: 520,
        maxHeight: "85vh",
        background: "var(--bg-sidebar)",
        border: "1px solid var(--border-color)",
        userSelect: isDragging ? "none" : undefined,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0 border-b"
        style={{ borderColor: "var(--border-color)" }}
      >
        <div
          onMouseDown={handleDragStart}
          className="flex items-center gap-2 min-w-0 flex-1 cursor-grab active:cursor-grabbing select-none"
        >
          <GripVertical size={14} className="shrink-0 opacity-50" style={{ color: "var(--text-muted)" }} />
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: "var(--accent-soft)" }}
          >
            <FileText size={16} style={{ color: "var(--accent-primary)" }} />
          </div>
          <div className="min-w-0">
            <h2
              className="font-serif text-base truncate"
              style={{ color: "var(--text-primary)" }}
            >
              Notes
            </h2>
            <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
              {documentTitle || "Select a document"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0" onMouseDown={(e) => e.stopPropagation()}>
          <button
            onClick={handleCreateNote}
            disabled={!documentId || loading}
            className="btn-primary py-2 px-3 text-xs"
            title="New note"
          >
            <Plus size={14} /> New
          </button>
          <button
            onClick={onClose}
            className="btn-ghost p-2"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0">
        {/* Note list */}
        <div
          className="w-36 shrink-0 border-r flex flex-col overflow-hidden"
          style={{ borderColor: "var(--border-color)" }}
        >
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin" style={{ color: "var(--accent-primary)" }} />
            </div>
          ) : notes.length === 0 && documentId ? (
            <div className="p-4 text-center">
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                No notes yet
              </p>
              <button
                onClick={handleCreateNote}
                className="mt-2 text-xs font-medium"
                style={{ color: "var(--accent-primary)" }}
              >
                Create one
              </button>
            </div>
          ) : !documentId ? (
            <div className="p-4 text-center">
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Open a document to take notes
              </p>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {notes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setSelectedId(n.id)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-lg transition-all text-sm",
                    selectedId === n.id
                      ? "ring-1"
                      : "hover:bg-[var(--bg-hover)]"
                  )}
                  style={{
                    background: selectedId === n.id ? "var(--accent-soft)" : undefined,
                    ...(selectedId === n.id && { ringColor: "var(--accent-primary)" }),
                  }}
                >
                  <p
                    className="font-medium truncate"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {n.title || "Untitled"}
                  </p>
                  <p
                    className="text-xs mt-0.5 truncate"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {formatDate(n.updatedAt)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedNote ? (
            <>
              {/* Toolbar */}
              <div
                className="flex items-center gap-1 px-3 py-2 border-b shrink-0"
                style={{ borderColor: "var(--border-color)" }}
              >
                <button
                  onClick={() => format("**", "**")}
                  className="btn-ghost p-1.5 rounded"
                  title="Bold"
                >
                  <Bold size={14} />
                </button>
                <button
                  onClick={() => format("_", "_")}
                  className="btn-ghost p-1.5 rounded"
                  title="Italic"
                >
                  <Italic size={14} />
                </button>
                <button
                  onClick={() => format("# ", "")}
                  className="btn-ghost p-1.5 rounded"
                  title="Heading"
                >
                  <Heading1 size={14} />
                </button>
                <button
                  onClick={() => format("- ", "")}
                  className="btn-ghost p-1.5 rounded"
                  title="Bullet list"
                >
                  <List size={14} />
                </button>
                <div className="w-px h-4 ml-1" style={{ background: "var(--border-color)" }} />
                <button
                  type="button"
                  onClick={handlePreviewToggle}
                  className={cn("btn-ghost p-1.5 rounded text-xs flex items-center gap-1", previewMode && "bg-[var(--bg-hover)]")}
                  title={previewMode ? "Edit" : "Preview"}
                >
                  {previewMode ? <Edit3 size={12} /> : <Eye size={12} />}
                  {previewMode ? "Edit" : "Preview"}
                </button>
                {saving && (
                  <Loader2 size={12} className="animate-spin ml-1" style={{ color: "var(--text-muted)" }} />
                )}
                <div className="flex-1" />
                <button
                  onClick={handleDeleteNote}
                  className="btn-ghost p-1.5 rounded hover:text-red-600"
                  title="Delete note"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              {/* Title + Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title"
                  className="input-field text-lg font-serif border-0 border-b rounded-none px-0 focus:ring-0 focus:shadow-none"
                  style={{ background: "transparent" }}
                />
                {previewMode ? (
                  <div
                    className="prose prose-sm min-w-0 max-w-none min-h-[180px]"
                    style={{
                      color: "var(--text-primary)",
                      fontFamily: "'DM Sans', sans-serif",
                    }}
                  >
                    <ReactMarkdown
                      components={{
                        h1: ({ children }) => (
                          <h1 className="font-serif text-xl mt-4 mb-2" style={{ color: "var(--text-primary)" }}>
                            {children}
                          </h1>
                        ),
                        h2: ({ children }) => (
                          <h2 className="font-serif text-lg mt-3 mb-2" style={{ color: "var(--text-primary)" }}>
                            {children}
                          </h2>
                        ),
                        p: ({ children }) => (
                          <p className="leading-relaxed mb-3" style={{ color: "var(--text-secondary)" }}>
                            {children}
                          </p>
                        ),
                        ul: ({ children }) => (
                          <ul className="list-disc pl-5 mb-3 space-y-1" style={{ color: "var(--text-secondary)" }}>
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="list-decimal pl-5 mb-3 space-y-1" style={{ color: "var(--text-secondary)" }}>
                            {children}
                          </ol>
                        ),
                        strong: ({ children }) => (
                          <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
                            {children}
                          </strong>
                        ),
                        em: ({ children }) => (
                          <em style={{ color: "var(--text-secondary)" }}>{children}</em>
                        ),
                        blockquote: ({ children }) => (
                          <blockquote
                            className="border-l-2 pl-4 my-3 italic"
                            style={{ borderColor: "var(--accent-primary)", color: "var(--text-muted)" }}
                          >
                            {children}
                          </blockquote>
                        ),
                        code: ({ children }) => (
                          <code
                            className="px-1.5 py-0.5 rounded text-sm"
                            style={{ background: "var(--bg-hover)", color: "var(--accent-primary)" }}
                          >
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {content || "*No content yet*"}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <textarea
                    ref={contentRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Start writing… Use **bold**, _italic_, # headings, - lists"
                    className="flex-1 w-full min-h-[200px] p-0 resize-none outline-none text-sm leading-relaxed"
                    style={{
                      background: "transparent",
                      color: "var(--text-secondary)",
                    }}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8">
              <div className="text-center">
                <Type size={32} className="mx-auto mb-3 opacity-30" style={{ color: "var(--text-muted)" }} />
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {documentId && notes.length === 0
                    ? "Create your first note"
                    : "Select a note or create one"}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
