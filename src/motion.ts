// Single source of truth for motion.
//   full   : everything moves, including the 3D scene's own physics and pointer reactions
//   calm   : the story still moves with scroll, but nothing plays by itself (default when the OS asks for reduced motion)
//   static : still pictures, no animation
// Effective level = visitor override ?? device preference. It is mirrored on <html data-motion="full|calm|static">.
import { readPref, writePref } from "./lib/prefs";

export type MotionLevel = "full" | "calm" | "static";
export type MotionOverride = MotionLevel | null;
export type MotionState = { level: MotionLevel; reduced: boolean; staticMode: boolean; osReduced: boolean; override: MotionOverride };

const KEY = "khalid-motion";
const query = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
const listeners = new Set<() => void>();
let fallback = false;

function normalize(value: string | null): MotionOverride {
  if (value === "full" || value === "on") return "full";
  if (value === "calm") return "calm";
  if (value === "static" || value === "off") return "static";
  return null;
}

function build(): MotionState {
  const osReduced = !!query?.matches;
  const override = normalize(readPref(KEY));
  const level: MotionLevel = fallback ? "static" : override ?? (osReduced ? "calm" : "full");
  return { level, reduced: level !== "full", staticMode: level === "static", osReduced, override };
}

let state = build();

function publish() {
  const next = build();
  const changed = next.level !== state.level || next.osReduced !== state.osReduced || next.override !== state.override;
  state = next;
  document.documentElement.dataset.motion = state.level;
  if (changed) listeners.forEach(listener => listener());
}

document.documentElement.dataset.motion = state.level;
query?.addEventListener("change", publish);
addEventListener("storage", event => { if (event.key === KEY) publish(); });

export const motion = {
  get: () => state,
  /** True for calm and static: no autonomous motion. */
  isReduced: () => state.reduced,
  isStatic: () => state.staticMode,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  setOverride(value: MotionOverride) {
    writePref(KEY, value);
    publish();
  },
  /** Used when WebGL cannot start: switches to the still-picture layout without saving anything. */
  setFallback(value: boolean) {
    if (fallback === value) return;
    fallback = value;
    publish();
  },
};
