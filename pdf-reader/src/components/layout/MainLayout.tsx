// src/components/layout/MainLayout.tsx
"use client";

import { useState, useCallback } from "react";
import TopBar from "./TopBar";
import DocumentSidebar from "../sidebar/DocumentSidebar";
import HighlightsSidebar from "../sidebar/HighlightsSidebar";
import PDFViewer from "../pdf/PDFViewer";
import EmptyState from "../ui/EmptyState";
import NotesPanel from "../notes/NotesPanel";
import { Document, Highlight } from "@/types";
import { useTheme } from "@/hooks/useTheme";

export default function MainLayout() {
  const { theme, toggle: toggleTheme } = useTheme();
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [highlightSearch, setHighlightSearch] = useState("");
  const [zoom, setZoom] = useState(1.0);
  const [jumpToHighlight, setJumpToHighlight] = useState<Highlight | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);

  const handleDocumentSelect = useCallback((doc: Document) => {
    setSelectedDocument(doc);
    setHighlights([]);
    setJumpToHighlight(null);
  }, []);

  const handleHighlightsLoaded = useCallback((hl: Highlight[]) => {
    setHighlights(hl);
  }, []);

  const handleHighlightAdded = useCallback((hl: Highlight) => {
    setHighlights((prev) => [...prev, hl]);
  }, []);

  const handleHighlightUpdated = useCallback((updated: Highlight) => {
    setHighlights((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
  }, []);

  const handleHighlightDeleted = useCallback((id: string) => {
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  }, []);

  const handleJumpToHighlight = useCallback((hl: Highlight) => {
    setJumpToHighlight(hl);
    setTimeout(() => setJumpToHighlight(null), 500);
  }, []);

  const filteredHighlights = highlights.filter((h) => {
    if (!highlightSearch) return true;
    const q = highlightSearch.toLowerCase();
    return (
      h.quote.toLowerCase().includes(q) ||
      (h.note && h.note.toLowerCase().includes(q)) ||
      h.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex flex-col h-screen overflow-hidden transition-theme">
      <TopBar
        theme={theme}
        onToggleTheme={toggleTheme}
        documentTitle={selectedDocument?.title}
        highlightSearch={highlightSearch}
        onHighlightSearchChange={setHighlightSearch}
        zoom={zoom}
        onZoomChange={setZoom}
        notesOpen={notesOpen}
        onToggleNotes={() => setNotesOpen((o) => !o)}
      />
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <DocumentSidebar
          selectedDocumentId={selectedDocument?.id}
          onDocumentSelect={handleDocumentSelect}
        />

        {/* Center PDF Viewer */}
        <main className="flex-1 overflow-hidden bg-[var(--bg-secondary)]">
          {selectedDocument ? (
            <PDFViewer
              document={selectedDocument}
              highlights={highlights}
              zoom={zoom}
              onHighlightsLoaded={handleHighlightsLoaded}
              onHighlightAdded={handleHighlightAdded}
              onHighlightUpdated={handleHighlightUpdated}
              onHighlightDeleted={handleHighlightDeleted}
              jumpToHighlight={jumpToHighlight}
            />
          ) : (
            <EmptyState />
          )}
        </main>

        {/* Right Sidebar */}
        <NotesPanel
          documentId={selectedDocument?.id ?? null}
          documentTitle={selectedDocument?.title}
          isOpen={notesOpen}
          onClose={() => setNotesOpen(false)}
        />
        <HighlightsSidebar
          document={selectedDocument}
          highlights={filteredHighlights}
          onHighlightClick={handleJumpToHighlight}
          onHighlightUpdated={handleHighlightUpdated}
          onHighlightDeleted={handleHighlightDeleted}
          searchQuery={highlightSearch}
        />
      </div>
    </div>
  );
}
