// src/components/pdf/PdfHighlighterBundle.tsx
// This file is loaded client-side only (via dynamic import in PDFViewer)
// It wraps react-pdf-highlighter which relies on PDF.js browser APIs

"use client";

import {
  PdfHighlighter,
  PdfLoader,
  Highlight as PdfHL,
  AreaHighlight,
  Popup,
  type IHighlight,
  type ScaledPosition,
} from "react-pdf-highlighter";
import { Highlight } from "@/types";
import HighlightTip from "./HighlightTip";
import HighlightPopup from "./HighlightPopup";

interface Props {
  pdfUrl: string;
  highlights: Highlight[];
  zoom: number;
  selectedColor: string;
  onColorChange: (color: string) => void;
  onAddHighlight: (content: any, position: any, comment: any) => void;
  onUpdateHighlight: (h: Highlight) => void;
  onDeleteHighlight: (id: string) => void;
  scrollRef: (fn: (h: IHighlight) => void) => void;
}

function toIHighlight(h: Highlight): IHighlight & { color: string } {
  return {
    id: h.id,
    position: h.position as ScaledPosition,
    content: { text: h.quote },
    comment: { text: h.note || "", emoji: "" },
    color: h.color,
  };
}

export default function PdfHighlighterBundle({
  pdfUrl,
  highlights,
  zoom,
  selectedColor,
  onColorChange,
  onAddHighlight,
  onUpdateHighlight,
  onDeleteHighlight,
  scrollRef,
}: Props) {
  const viewerHighlights = highlights.map(toIHighlight);
  // Use absolute URL for PDF.js (required for cross-origin/correct loading)
  const absolutePdfUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${pdfUrl.startsWith("/") ? "" : "/"}${pdfUrl}`
      : pdfUrl;

  return (
    <PdfLoader
      url={absolutePdfUrl}
      beforeLoad={
        <div className="flex items-center justify-center h-full">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Loading PDF…
          </p>
        </div>
      }
    >
      {(pdfDocument) => (
    <PdfHighlighter
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      pdfDocument={pdfDocument as any}
      pdfScaleValue={String(zoom)}
      enableAreaSelection={(e: MouseEvent) => e.altKey}
      onScrollChange={() => {}}
      scrollRef={scrollRef}
      onSelectionFinished={(
        position: ScaledPosition,
        content: { text?: string; image?: string },
        hideTipAndSelection: () => void,
        transformSelection: () => void
      ) => (
        <HighlightTip
          onOpen={transformSelection}
          onConfirm={(comment) => {
            onAddHighlight(content, position, comment);
            hideTipAndSelection();
          }}
          selectedColor={selectedColor}
          onColorChange={onColorChange}
        />
      )}
      highlightTransform={(
        highlight: IHighlight & { color?: string },
        index: number,
        setTip: (h: IHighlight, cb: (h: IHighlight) => JSX.Element) => void,
        hideTip: () => void,
        _viewportToScaled: any,
        _screenshot: any,
        isScrolledTo: boolean
      ) => {
        const isText = !highlight.content?.image;
        const appHighlight = highlights.find((h) => h.id === highlight.id);
        const color = highlight.color || selectedColor;

        const rendered = isText ? (
          <PdfHL
            isScrolledTo={isScrolledTo}
            // @ts-expect-error - library type mismatch between ScaledPosition and ViewportPosition
            position={highlight.position}
            comment={highlight.comment}
            style={{
              background: color,
              opacity: isScrolledTo ? 0.85 : 0.45,
              mixBlendMode: "multiply",
            }}
          />
        ) : (
          <AreaHighlight
            isScrolledTo={isScrolledTo}
            // @ts-expect-error - library type mismatch for ViewportHighlight
            highlight={highlight}
            onChange={() => {}}
          />
        );

        return (
          <Popup
            key={index}
            popupContent={
              appHighlight ? (
                <HighlightPopup
                  highlight={appHighlight}
                  onUpdated={onUpdateHighlight}
                  onDeleted={onDeleteHighlight}
                  hideTip={hideTip}
                />
              ) : (
                <span />
              )
            }
            onMouseOver={(content) => setTip(highlight, () => content as JSX.Element)}
            onMouseOut={hideTip}
          >
            {rendered}
          </Popup>
        );
      }}
      highlights={viewerHighlights}
    />
      )}
    </PdfLoader>
  );
}
