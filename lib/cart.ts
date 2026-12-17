"use client";

import { useSyncExternalStore } from "react";
import type { Selections } from "./pricing";

export type CartLine = { key: string; slug: string; qty: number; options: Selections };

const STORAGE_KEY = "tel-cart-v1";
const EMPTY: CartLine[] = [];
const listeners = new Set<() => void>();
let lines: CartLine[] = EMPTY;
let loaded = false;

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    lines = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    lines = EMPTY;
  }
}

function ensureLoaded() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  read();
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      read();
      emit();
    }
  });
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: CartLine[]) {
  lines = next;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  emit();
}

/** Cùng sản phẩm + cùng lựa chọn = cùng một dòng giỏ */
export function lineKey(slug: string, options: Selections) {
  const clean = Object.entries(options)
    .map(([k, v]) => [k, v.trim()] as const)
    .filter(([, v]) => v)
    .sort(([a], [b]) => a.localeCompare(b));
  return `${slug}|${JSON.stringify(clean)}`;
}

export const cart = {
  add(slug: string, options: Selections, qty = 1) {
    ensureLoaded();
    const key = lineKey(slug, options);
    const found = lines.find((l) => l.key === key);
    commit(
      found
        ? lines.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l))
        : [...lines, { key, slug, qty, options }],
    );
  },
  setQty(key: string, qty: number) {
    ensureLoaded();
    commit(lines.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l)));
  },
  remove(key: string) {
    ensureLoaded();
    commit(lines.filter((l) => l.key !== key));
  },
  clear() {
    ensureLoaded();
    commit(EMPTY);
  },
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useCart(): CartLine[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      ensureLoaded();
      return lines;
    },
    () => EMPTY,
  );
}

export function useCartCount() {
  return useCart().reduce((s, l) => s + l.qty, 0);
}
