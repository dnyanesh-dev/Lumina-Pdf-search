// src/components/sidebar/DocumentSidebar.tsx
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  Upload, Search, FileText, Trash2, Loader2, BookOpen, X
} from "lucide-react";
import DropZone from "../ui/DropZone";
import { Document } from "@/types";
import { formatFileSize, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface DocumentSidebarProps {
  selectedDocumentId?: string;
  onDocumentSelect: (doc: Document) => void;
}

export default function DocumentSidebar({
  selectedDocumentId,
  onDocumentSelect,
}: DocumentSidebarProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = useCallback(async (q = "") => {
    try {
      const res = await fetch(`/api/documents${q ? `?search=${encodeURIComponent(q)}` : ""}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setDocuments(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments(search);
  }, [search, fetchDocuments]);

  const handleUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      alert("Only PDF files are supported.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/documents", { method: "POST", body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const doc = await res.json();
      setDocuments((prev) => [doc, ...prev]);
      onDocumentSelect(doc);
    } catch (e) {
      console.error(e);
      alert("Upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (e: React.MouseEvent, doc: Document) => {
    e.stopPropagation();
    if (!confirm(`Delete "${doc.title}"? This will remove all highlights.`)) return;

    setDeletingId(doc.id);
    try {
      await fetch(`/api/documents/${doc.id}`, { method: "DELETE" });
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      if (selectedDocumentId === doc.id) {
        // parent will handle deselect via reload
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <aside className="sidebar-panel">
      {/* Header */}
      <div
        className="p-3 border-b"
        style={{ borderColor: "var(--border-color)" }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Library
          </span>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="btn-primary py-1.5 px-3 text-xs"
          >
            {uploading ? (
              <Loader2 size={12} className="animate-spin" />
            ) : (
              <Upload size={12} />
            )}
            {uploading ? "Uploading…" : "Upload PDF"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); if (fileInputRef.current) fileInputRef.current.value = ""; }}
            className="hidden"
          />
        </div>

        {/* Search */}
        <div className="relative">
          <Search
            size={12}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="text"
            placeholder="Search documents…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-7 py-1.5"
            style={{ fontSize: "12px" }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            >
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Document List */}
      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="space-y-2 p-1">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-16 rounded-lg" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 py-12 px-4 text-center">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: "var(--bg-hover)" }}
            >
              <BookOpen size={20} style={{ color: "var(--text-muted)" }} />
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--text-secondary)" }}>
                {search ? "No results found" : "No documents yet"}
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                {search ? "Try a different search" : "Upload a PDF to get started"}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {documents.map((doc) => (
              <DocumentCard
                key={doc.id}
                doc={doc}
                isSelected={doc.id === selectedDocumentId}
                isDeleting={deletingId === doc.id}
                onSelect={() => onDocumentSelect(doc)}
                onDelete={(e) => handleDelete(e, doc)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Drop Zone */}
      <div className="px-2 pb-2">
        <DropZone onFile={handleUpload} disabled={uploading} />
      </div>

      {/* Footer */}
      <div
        className="px-3 py-2 border-t text-xs"
        style={{ borderColor: "var(--border-color)", color: "var(--text-muted)" }}
      >
        {documents.length} document{documents.length !== 1 ? "s" : ""}
      </div>
    </aside>
  );
}

function DocumentCard({
  doc,
  isSelected,
  isDeleting,
  onSelect,
  onDelete,
}: {
  doc: Document;
  isSelected: boolean;
  isDeleting: boolean;
  onSelect: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "group relative p-3 rounded-lg cursor-pointer transition-all duration-150 animate-fade-up",
        isSelected
          ? "ring-1 ring-[var(--accent-primary)]"
          : "hover:bg-[var(--bg-hover)]"
      )}
      style={{
        background: isSelected ? "var(--accent-soft)" : undefined,
      }}
    >
      <div className="flex gap-2.5 items-start">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
          style={{
            background: isSelected ? "var(--accent-primary)" : "var(--bg-hover)",
          }}
        >
          <FileText
            size={14}
            style={{ color: isSelected ? "white" : "var(--text-muted)" }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <p
            className="text-xs font-medium leading-tight truncate"
            style={{ color: "var(--text-primary)" }}
            title={doc.title}
          >
            {doc.title}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {formatFileSize(doc.filesize)} · {doc._count?.highlights ?? 0} highlights
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {formatDate(doc.createdAt)}
          </p>
        </div>

        <button
          onClick={onDelete}
          disabled={isDeleting}
          className={cn(
            "opacity-0 group-hover:opacity-100 p-1 rounded transition-all",
            "hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/30",
            isDeleting && "opacity-100"
          )}
          style={{ color: "var(--text-muted)" }}
          title="Delete document"
        >
          {isDeleting ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Trash2 size={13} />
          )}
        </button>
      </div>
    </div>
  );
}
