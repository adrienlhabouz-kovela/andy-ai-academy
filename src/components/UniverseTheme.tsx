"use client";

import { useEffect } from "react";

import { UNIVERSES } from "@/content/universes";
import { useAppState } from "@/store/AppStateProvider";

/**
 * Applies the chosen universe's accent as CSS variables. One design system,
 * five moods — no per-universe stylesheet.
 */
export function UniverseTheme() {
  const { state } = useAppState();
  const universeId = state.child.universeId;

  useEffect(() => {
    if (!universeId) return;
    const universe = UNIVERSES[universeId];
    const root = document.documentElement;
    root.style.setProperty("--accent", universe.accent);
    root.style.setProperty("--accent-deep", universe.accentDeep);
    root.style.setProperty("--accent-wash", universe.accentWash);
  }, [universeId]);

  return null;
}
