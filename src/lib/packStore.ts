import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const keyOf = (slug: string) => `bygga:pack:${slug}`;
let cache: { slug: string; raw: string | null; value: Record<string, boolean> } | null = null;

function read(slug: string): Record<string, boolean> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(keyOf(slug));
  } catch {}
  if (cache && cache.slug === slug && cache.raw === raw) return cache.value;
  let value: Record<string, boolean> = {};
  try {
    value = raw ? JSON.parse(raw) : {};
  } catch {}
  cache = { slug, raw, value };
  return value;
}

const EMPTY: Record<string, boolean> = {};

/** Ticked-off fittings for one product's take-apart, kept on the device so a reload mid-move loses nothing. */
export function usePack(slug: string) {
  const checked = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => read(slug),
    () => EMPTY,
  );
  const toggle = (id: string) => {
    const next = { ...read(slug), [id]: !read(slug)[id] };
    if (!next[id]) delete next[id];
    try {
      localStorage.setItem(keyOf(slug), JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  };
  const reset = () => {
    try {
      localStorage.removeItem(keyOf(slug));
    } catch {}
    listeners.forEach((l) => l());
  };
  return { checked, toggle, reset };
}
