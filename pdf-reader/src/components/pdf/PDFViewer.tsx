// src/components/pdf/PDFViewer.tsx
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Document, Highlight, HIGHLIGHT_COLORS } from "@/types";
import HighlightTip from "./HighlightTip";
import HighlightPopup from "./HighlightPopup";
import { Loader2 } from "lucide-react";
import dynamic from "next/dynamic";

// Dynamically import the highlighter to avoid SSR issues with PDF.js
const PdfHighlighterBundle = dynamic(() => import("./PdfHighlighterBundle"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-full">
      <Loader2 size={20} className="animate-spin" style={{ color: "var(--accent-primary)" }} />
    </div>
  ),
});

interface PDFViewerProps {
  document: Document;
  highlights: Highlight[];
  zoom: number;
  onHighlightsLoaded: (highlights: Highlight[]) => void;
  onHighlightAdded: (highlight: Highlight) => void;
  onHighlightUpdated: (highlight: Highlight) => void;
  onHighlightDeleted: (id: string) => void;
  jumpToHighlight: Highlight | null;
}

export default function PDFViewer({
  document,
  highlights,
  zoom,
  onHighlightsLoaded,
  onHighlightAdded,
  onHighlightUpdated,
  onHighlightDeleted,
  jumpToHighlight,
}: PDFViewerProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(HIGHLIGHT_COLORS[0].value);
  const scrollToRef = useRef<((h: any) => void) | null>(null);

  useEffect(() => {
    setLoading(true);
    setPdfUrl(`/api/uploads/${document.filename}`);

    fetch(`/api/documents/${document.id}/highlights`)
      .then((r) => r.json())
      .then((data: Highlight[]) => onHighlightsLoaded(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [document.id]);

  useEffect(() => {
    if (jumpToHighlight && scrollToRef.current) {
      scrollToRef.current({
        id: jumpToHighlight.id,
        position: jumpToHighlight.position,
        content: { text: jumpToHighlight.quote },
        comment: { text: jumpToHighlight.note || "", emoji: "" },
        color: jumpToHighlight.color,
      });
    }
  }, [jumpToHighlight]);

  const handleAddHighlight = useCallback(
    async (content: any, position: any, comment: any) => {
      try {
        const res = await fetch(`/api/documents/${document.id}/highlights`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            color: selectedColor,
            quote: content.text || "",
            note: comment?.text || "",
            tags: [],
            pageNumber: position.pageNumber,
            position,
          }),
        });
        if (res.ok) {
          const saved: Highlight = await res.json();
          onHighlightAdded(saved);
        }
      } catch (e) {
        console.error("Failed to save highlight:", e);
      }
    },
    [document.id, selectedColor, onHighlightAdded]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={24} className="animate-spin" style={{ color: "var(--accent-primary)" }} />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Loading PDF…
          </p>
        </div>
      </div>
    );
  }

  if (!pdfUrl) return null;

  return (
    <div className="relative h-full flex flex-col">
      {/* Color Picker Toolbar */}
      <div
        className="flex items-center gap-3 px-4 py-2 border-b shrink-0"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-color)" }}
      >
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          Highlight color:
        </span>
        <div className="flex gap-1.5">
          {HIGHLIGHT_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setSelectedColor(c.value)}
              title={c.label}
              className="w-5 h-5 rounded-full transition-transform hover:scale-110 focus:outline-none"
              style={{
                background: c.value,
                border: `2px solid ${c.border}`,
                outline:
                  selectedColor === c.value ? "2px solid var(--accent-primary)" : "none",
                outlineOffset: 2,
              }}
            />
          ))}
        </div>
        <span className="text-xs ml-auto hidden sm:block" style={{ color: "var(--text-muted)" }}>
          Select text to highlight · Alt+drag for area selection
        </span>
      </div>

      {/* PDF Canvas Area */}
      <div className="flex-1 overflow-hidden pdf-container relative">
        <PdfHighlighterBundle
          key={`${document.id}-${zoom}`}
          pdfUrl={pdfUrl}
          highlights={highlights}
          zoom={zoom}
          selectedColor={selectedColor}
          onColorChange={setSelectedColor}
          onAddHighlight={handleAddHighlight}
          onUpdateHighlight={onHighlightUpdated}
          onDeleteHighlight={onHighlightDeleted}
          scrollRef={(fn) => { scrollToRef.current = fn; }}
        />
      </div>
    </div>
  );
}
