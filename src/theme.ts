import { readPref, writePref } from "./lib/prefs";

export type Theme = "light" | "dark";
const KEY = "khalid-theme";

export function savedTheme(): Theme | null {
  const value = readPref(KEY);
  return value === "dark" || value === "light" ? value : null;
}
export function initialTheme(): Theme {
  return savedTheme() ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}
export function saveTheme(theme: Theme) { writePref(KEY, theme); }
