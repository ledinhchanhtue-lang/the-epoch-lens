"use client";

import { useSyncExternalStore } from "react";

export type Theme = "dark" | "light";
import { THEME_KEY } from "./theme-key";
const EVT = "tel-theme-change";

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  return () => window.removeEventListener(EVT, cb);
}

/** Giao diện hiện tại (đọc từ <html data-theme>, đã được script đầu trang đặt sẵn) */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, read, () => "dark");
}

export function setTheme(t: Theme) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* trình duyệt chặn lưu trữ — vẫn đổi được trong phiên này */
  }
  window.dispatchEvent(new Event(EVT));
}
