"use client";

import { useEffect } from "react";

type ThemeChoice = "system" | "light" | "dark";
const STORAGE_KEY = "clyrion-theme";

function readChoice(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" || value === "system" ? value : "system";
  } catch {
    return "system";
  }
}

function applyTheme(choice: ThemeChoice) {
  const effective = choice === "system"
    ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : choice;
  document.documentElement.dataset.theme = effective;
  document.documentElement.style.colorScheme = effective;
}

export default function ThemeController() {
  useEffect(() => {
    let choice = readChoice();
    applyTheme(choice);

    const onThemeChange = (event: Event) => {
      const requested = (event as CustomEvent<ThemeChoice>).detail;
      if (requested === "system" || requested === "light" || requested === "dark") choice = requested;
      else choice = readChoice();
      applyTheme(choice);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        choice = readChoice();
        applyTheme(choice);
      }
    };
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const onSystemChange = () => { if (choice === "system") applyTheme("system"); };

    window.addEventListener("clyrion-theme-change", onThemeChange);
    window.addEventListener("storage", onStorage);
    media.addEventListener("change", onSystemChange);
    return () => {
      window.removeEventListener("clyrion-theme-change", onThemeChange);
      window.removeEventListener("storage", onStorage);
      media.removeEventListener("change", onSystemChange);
    };
  }, []);

  return null;
}
