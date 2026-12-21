"use client";

import { useEffect } from "react";
import { useLabStore } from "@/store/useLabStore";

export function ThemeSync() {
  const theme = useLabStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  return null;
}
