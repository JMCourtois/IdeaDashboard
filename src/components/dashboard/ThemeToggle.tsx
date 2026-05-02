"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => "dark");

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("startup-signal-theme", next);
    window.dispatchEvent(new Event("startup-signal-theme-change"));
  }

  const isLight = theme === "light";
  const Icon = isLight ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      title={`Switch to ${isLight ? "dark" : "light"} mode`}
      className="inline-flex h-9 items-center gap-2 rounded-md border border-accent-soft bg-accent-soft px-3 text-xs font-medium text-accent transition hover:opacity-80"
    >
      <Icon className="h-4 w-4" />
      <span className="hidden sm:inline">{isLight ? "Light" : "Dark"}</span>
    </button>
  );
}

function getThemeSnapshot(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("startup-signal-theme-change", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("startup-signal-theme-change", onStoreChange);
  };
}
