import { useSyncExternalStore } from "react";

const themeEvent = "northstar-theme-change";
const themeStorageKey = "northstar-theme";

function subscribeTheme(callback) {
  window.addEventListener(themeEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(themeEvent, callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot() {
  try {
    return window.localStorage.getItem(themeStorageKey) === "dark";
  } catch {
    return document.documentElement.dataset.theme === "dark";
  }
}

function getServerThemeSnapshot() {
  return false;
}

export function setThemeMode(isDark) {
  const theme = isDark ? "dark" : "light";
  try {
    window.localStorage.setItem(themeStorageKey, theme);
  } catch {}
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(themeEvent));
}

export function useThemeMode() {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerThemeSnapshot);
}
