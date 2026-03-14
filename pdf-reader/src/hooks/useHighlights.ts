// src/hooks/useHighlights.ts
"use client";

import { useState, useCallback } from "react";
import { Highlight, CreateHighlightDto, UpdateHighlightDto } from "@/types";

export function useHighlights(documentId: string | null) {
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHighlights = useCallback(
    async (params?: { search?: string; tag?: string; page?: number }) => {
      if (!documentId) return [];
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams();
        if (params?.search) query.set("search", params.search);
        if (params?.tag) query.set("tag", params.tag);
        if (params?.page) query.set("page", String(params.page));
        const url = `/api/documents/${documentId}/highlights${query.toString() ? `?${query}` : ""}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch highlights");
        const data: Highlight[] = await res.json();
        setHighlights(data);
        return data;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [documentId]
  );

  const createHighlight = useCallback(
    async (dto: CreateHighlightDto): Promise<Highlight | null> => {
      if (!documentId) return null;
      try {
        const res = await fetch(`/api/documents/${documentId}/highlights`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        });
        if (!res.ok) throw new Error("Failed to create highlight");
        const highlight: Highlight = await res.json();
        setHighlights((prev) => [...prev, highlight]);
        return highlight;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        return null;
      }
    },
    [documentId]
  );

  const updateHighlight = useCallback(
    async (id: string, dto: UpdateHighlightDto): Promise<Highlight | null> => {
      try {
        const res = await fetch(`/api/highlights/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dto),
        });
        if (!res.ok) throw new Error("Failed to update highlight");
        const updated: Highlight = await res.json();
        setHighlights((prev) => prev.map((h) => (h.id === id ? updated : h)));
        return updated;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error";
        setError(msg);
        return null;
      }
    },
    []
  );

  const deleteHighlight = useCallback(async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/highlights/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete highlight");
      setHighlights((prev) => prev.filter((h) => h.id !== id));
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      return false;
    }
  }, []);

  return {
    highlights,
    loading,
    error,
    fetchHighlights,
    createHighlight,
    updateHighlight,
    deleteHighlight,
    setHighlights,
  };
}
