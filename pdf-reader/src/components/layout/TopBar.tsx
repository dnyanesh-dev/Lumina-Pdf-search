// src/components/layout/TopBar.tsx
"use client";

import { signOut } from "next-auth/react";
import { Sun, Moon, ZoomIn, ZoomOut, Search, BookOpen, LogOut, StickyNote } from "lucide-react";
import { cn } from "@/lib/utils";

interface TopBarProps {
  theme: "light" | "dark";
  onToggleTheme: () => void;
  documentTitle?: string;
  highlightSearch: string;
  onHighlightSearchChange: (v: string) => void;
  zoom: number;
  onZoomChange: (v: number) => void;
  notesOpen: boolean;
  onToggleNotes: () => void;
}

const ZOOM_LEVELS = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0];

export default function TopBar({
  theme,
  onToggleTheme,
  documentTitle,
  highlightSearch,
  onHighlightSearchChange,
  zoom,
  onZoomChange,
  notesOpen,
  onToggleNotes,
}: TopBarProps) {
  const zoomIn = () => {
    const next = ZOOM_LEVELS.find((z) => z > zoom);
    if (next) onZoomChange(next);
  };

  const zoomOut = () => {
    const prev = [...ZOOM_LEVELS].reverse().find((z) => z < zoom);
    if (prev) onZoomChange(prev);
  };

  const resetZoom = () => onZoomChange(1.0);

  return (
    <header
      className="flex items-center gap-3 px-4 border-b transition-theme shrink-0"
      style={{
        height: "var(--topbar-height)",
        background: "var(--bg-card)",
        borderColor: "var(--border-color)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {/* Logo + Title */}
      <div className="flex items-center gap-2.5 w-[var(--sidebar-width)] shrink-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: "var(--accent-primary)" }}
        >
          <BookOpen size={14} color="white" strokeWidth={2.5} />
        </div>
        <span className="font-serif text-base font-normal" style={{ color: "var(--text-primary)" }}>
          Lumina
        </span>
      </div>

      {/* Document Title */}
      <div className="flex-1 min-w-0 mx-2">
        {documentTitle ? (
          <h1
            className="text-sm font-medium truncate"
            style={{ color: "var(--text-primary)" }}
            title={documentTitle}
          >
            {documentTitle}
          </h1>
        ) : (
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            No document open
          </span>
        )}
      </div>

      {/* Highlight Search */}
      <div className="relative w-56 shrink-0">
        <Search
          size={13}
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: "var(--text-muted)" }}
        />
        <input
          type="text"
          placeholder="Search highlights…"
          value={highlightSearch}
          onChange={(e) => onHighlightSearchChange(e.target.value)}
          className="input-field pl-8 py-1.5 text-xs"
          style={{ fontSize: "12px" }}
        />
      </div>

      {/* Divider */}
      <div className="w-px h-5 shrink-0" style={{ background: "var(--border-color)" }} />

      {/* Zoom Controls */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={zoomOut}
          disabled={zoom <= ZOOM_LEVELS[0]}
          className="btn-ghost p-1.5 disabled:opacity-30"
          title="Zoom out"
        >
          <ZoomOut size={15} />
        </button>

        <button
          onClick={resetZoom}
          className="px-2 py-1 rounded text-xs font-mono transition-colors hover:bg-[var(--bg-hover)]"
          style={{ color: "var(--text-secondary)", minWidth: 48 }}
          title="Reset zoom"
        >
          {Math.round(zoom * 100)}%
        </button>

        <button
          onClick={zoomIn}
          disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
          className="btn-ghost p-1.5 disabled:opacity-30"
          title="Zoom in"
        >
          <ZoomIn size={15} />
        </button>
      </div>

      {/* Divider */}
      <div className="w-px h-5 shrink-0" style={{ background: "var(--border-color)" }} />

      {/* Notes Toggle */}
      <button
        onClick={onToggleNotes}
        className={cn("btn-ghost p-2 shrink-0", notesOpen && "bg-[var(--accent-soft)]")}
        title={notesOpen ? "Close notes" : "Open notes"}
      >
        <StickyNote size={15} style={{ color: notesOpen ? "var(--accent-primary)" : undefined }} />
      </button>

      {/* Theme Toggle */}
      <button
        onClick={onToggleTheme}
        className="btn-ghost p-2 shrink-0"
        title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
      >
        {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
      </button>

      {/* Logout */}
      <button
        onClick={() => signOut({ callbackUrl: "/auth/login" })}
        className="btn-ghost p-2 shrink-0"
        title="Sign out"
      >
        <LogOut size={15} />
      </button>
    </header>
  );
}
