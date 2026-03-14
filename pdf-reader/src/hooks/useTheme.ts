// src/hooks/useTheme.ts
"use client";

import { useState, useEffect } from "react";

type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // Read from localStorage or system preference
    const stored = localStorage.getItem("lumina-theme") as Theme | null;
    const preferred =
      stored ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    applyTheme(preferred);
  }, []);

  const applyTheme = (t: Theme) => {
    setTheme(t);
    document.documentElement.classList.toggle("dark", t === "dark");
    localStorage.setItem("lumina-theme", t);
  };

  const toggle = () => applyTheme(theme === "light" ? "dark" : "light");

  return { theme, toggle };
}
