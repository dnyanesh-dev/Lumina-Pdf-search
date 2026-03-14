// src/types/index.ts

export interface Note {
  id: string;
  documentId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Document {
  id: string;
  title: string;
  filename: string;
  filepath: string;
  filesize: number;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
  highlights?: Highlight[];
  _count?: { highlights: number };
}

export interface HighlightPosition {
  boundingRect: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width: number;
    height: number;
    pageNumber?: number;
  };
  rects: Array<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width: number;
    height: number;
    pageNumber?: number;
  }>;
  pageNumber: number;
}

export interface Highlight {
  id: string;
  documentId: string;
  color: string;
  quote: string;
  note?: string | null;
  tags: string[];
  pageNumber: number;
  position: HighlightPosition;
  createdAt: string;
  updatedAt: string;
}

export interface CreateHighlightDto {
  color: string;
  quote: string;
  note?: string;
  tags?: string[];
  pageNumber: number;
  position: HighlightPosition;
}

export interface UpdateHighlightDto {
  color?: string;
  note?: string;
  tags?: string[];
}

export const HIGHLIGHT_COLORS = [
  { label: "Yellow", value: "#FFF176", border: "#F9A825" },
  { label: "Green", value: "#C8E6C9", border: "#388E3C" },
  { label: "Blue", value: "#BBDEFB", border: "#1565C0" },
  { label: "Pink", value: "#F8BBD0", border: "#C2185B" },
  { label: "Orange", value: "#FFE0B2", border: "#E65100" },
  { label: "Purple", value: "#E1BEE7", border: "#7B1FA2" },
];
