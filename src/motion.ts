// Single source of truth for "reduce motion".
// Effective value = user override (localStorage "khalid-motion": "on" | "off") ?? the OS preference.
// It also mirrors the result onto <html data-motion="reduced|normal"> so CSS can follow the same decision.
export type MotionOverride = "on" | "off" | null;
export type MotionState = { reduced: boolean; osReduced: boolean; override: MotionOverride };

const KEY = "khalid-motion";
const query = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
const listeners = new Set<() => void>();

function readOverride(): MotionOverride {
  try {
    const value = localStorage.getItem(KEY);
    return value === "on" || value === "off" ? value : null;
  } catch {
    return null;
  }
}

function build(): MotionState {
  const osReduced = !!query?.matches;
  const override = readOverride();
  return { reduced: override === "on" ? false : override === "off" ? true : osReduced, osReduced, override };
}

let state = build();

function publish() {
  const next = build();
  const changed = next.reduced !== state.reduced || next.osReduced !== state.osReduced || next.override !== state.override;
  state = next;
  document.documentElement.dataset.motion = state.reduced ? "reduced" : "normal";
  if (changed) listeners.forEach(listener => listener());
}

document.documentElement.dataset.motion = state.reduced ? "reduced" : "normal";
query?.addEventListener("change", publish);
addEventListener("storage", event => { if (event.key === KEY) publish(); });

export const motion = {
  get: () => state,
  isReduced: () => state.reduced,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  setOverride(value: MotionOverride) {
    try {
      if (value) localStorage.setItem(KEY, value);
      else localStorage.removeItem(KEY);
    } catch { /* Session-only: the choice still applies until reload. */ }
    publish();
  },
};
