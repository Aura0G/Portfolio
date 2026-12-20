import { useEffect, useRef, useState, type PointerEvent } from "react";
import { holdStep } from "../lib/hold";
import { MotionControl } from "./MotionControl";
import type { MotionLevel, MotionOverride } from "../motion";

// Each loop is a rotated, squashed ring. Holding straightens them all into one clean circle.
const LOOPS = Array.from({ length: 14 }, (_, i) => ({ a: ((i * 37) % 180) - 90, k: .26 + (i % 5) * .13 }));

type Props = {
  state: "open" | "closing"; loaded: boolean; onStart: () => void;
  theme: "light" | "dark"; onTheme: () => void;
  level: MotionLevel; osReduced: boolean; override: MotionOverride; onLevel: (level: MotionLevel) => void; onResetMotion: () => void;
};

export function StartGate({ state, loaded, onStart, theme, onTheme, level, osReduced, override, onLevel, onResetMotion }: Props) {
  const root = useRef<HTMLDivElement>(null), hold = useRef<HTMLButtonElement>(null);
  const live = useRef({ p: 0, holding: false, done: false, raf: 0, last: 0, x: 0, y: 0, loaded });
  const [waiting, setWaiting] = useState(false);
  const coarse = typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches;

  const finish = (x?: number, y?: number) => {
    const s = live.current;
    if (s.done) return;
    s.done = true;
    cancelAnimationFrame(s.raf);
    const rect = hold.current?.getBoundingClientRect();
    const px = x ?? (rect ? rect.left + rect.width / 2 : innerWidth / 2), py = y ?? (rect ? rect.top + rect.height / 2 : innerHeight / 2);
    root.current?.style.setProperty("--x", `${px}px`);
    root.current?.style.setProperty("--y", `${py}px`);
    root.current?.style.setProperty("--p", "1");
    navigator.vibrate?.(14);
    onStart();
  };

  const tick = (now: number) => {
    const s = live.current;
    const dt = Math.min(now - s.last, 50);
    s.last = now;
    s.p = holdStep(s.p, s.holding, dt);
    root.current?.style.setProperty("--p", s.p.toFixed(4));
    if (s.p >= 1) {
      if (s.loaded) { finish(s.x, s.y); return; }
      setWaiting(true);
    }
    s.raf = s.holding || s.p > 0 ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    const s = live.current;
    if (!s.raf && !s.done) { s.last = performance.now(); s.raf = requestAnimationFrame(tick); }
  };

  useEffect(() => {
    live.current.loaded = loaded;
    if (loaded && live.current.p >= 1) finish(live.current.x, live.current.y);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  useEffect(() => {
    hold.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(live.current.raf);
  }, []);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || state !== "open") return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(live.current, { holding: true, x: e.clientX, y: e.clientY });
    run();
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => { if (live.current.holding) Object.assign(live.current, { x: e.clientX, y: e.clientY }); };
  const up = () => { live.current.holding = false; setWaiting(false); run(); };

  const status = waiting ? "Almost there…" : loaded ? "Ready" : "Loading the scene…";
  return <div className="gate" ref={root} role="dialog" aria-modal="true" aria-label="Start the portfolio" data-state={state}>
    <div className="gate-top">
      <span className="gate-brand">Khalid.</span>
      <button type="button" className="underline-link gate-skip" onClick={() => finish()}>Skip intro</button>
    </div>
    <div className="gate-center">
      <button type="button" className="gate-hold" ref={hold} aria-label="Hold to start. Press Enter to start right away."
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onClick={e => { if (e.detail === 0) finish(); }} onContextMenu={e => e.preventDefault()}>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <g className="gate-loops">{LOOPS.map((loop, i) => <ellipse key={i} cx="100" cy="100" rx="84" ry="84" style={{ "--a": loop.a, "--k": loop.k } as React.CSSProperties} />)}</g>
          <circle className="gate-track" cx="100" cy="100" r="96" />
          <circle className="gate-arc" cx="100" cy="100" r="96" />
          <circle className="gate-core" cx="100" cy="100" r="5" />
        </svg>
      </button>
      <p className="gate-title">{coarse ? "Touch and hold to find the " : "Hold to find the "}<em>angle.</em></p>
      <p className="gate-status" role="status" aria-live="polite">{status}</p>
    </div>
    <div className="gate-bottom">
      <div className="gate-prefs" role="group" aria-label="Display preferences">
        <button type="button" className="gate-pref" onClick={onTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}>{theme === "dark" ? "☀ Light theme" : "☾ Dark theme"}</button>
        <MotionControl level={level} osReduced={osReduced} override={override} onLevel={onLevel} onReset={onResetMotion} />
      </div>
      <p className="gate-foot">Same problem. Different angle.</p>
    </div>
  </div>;
}
