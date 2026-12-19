import { useEffect, useRef } from "react";
import { chapterToTick } from "../lib/hold";

const LABELS = ["Intro", "Approach", "Work", "About", "Contact"];

export function ScrollRail({ chapter, onJump, onTop }: { chapter: number; onJump: (index: number) => void; onTop: () => void }) {
  const root = useRef<HTMLElement>(null), percent = useRef<HTMLSpanElement>(null), track = useRef<HTMLDivElement>(null);
  const active = chapterToTick(chapter);

  useEffect(() => {
    let frame = 0, lastShown = -1;
    const update = () => {
      frame = 0;
      const el = root.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      el.dataset.visible = scrollY > 160 ? "true" : "false";
      const shown = Math.round(p * 100);
      if (shown !== lastShown) {
        lastShown = shown;
        if (percent.current) percent.current.textContent = `${shown}%`;
        track.current?.setAttribute("aria-valuenow", String(shown));
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    update();
    return () => { removeEventListener("scroll", schedule); removeEventListener("resize", schedule); cancelAnimationFrame(frame); };
  }, []);

  return <nav className="scroll-rail" ref={root} data-visible="false" aria-label="Page progress">
    <ol className="rail-ticks">
      {LABELS.map((label, index) => <li key={label}>
        <button type="button" className="rail-tick" aria-current={index === active ? "true" : undefined} onClick={() => onJump(index)}>
          <span className="rail-label">{label}</span>
          <span className="rail-dot" aria-hidden="true" />
        </button>
      </li>)}
    </ol>
    <div className="rail-line" ref={track} role="progressbar" aria-label="Page scroll progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><i /></div>
    <span className="rail-percent" ref={percent} aria-hidden="true">0%</span>
    <button type="button" className="rail-top" onClick={onTop} aria-label="Back to top">
      <svg viewBox="0 0 44 44" aria-hidden="true"><circle className="rail-ring-track" cx="22" cy="22" r="19" /><circle className="rail-ring" cx="22" cy="22" r="19" /></svg>
      <span aria-hidden="true">↑</span>
    </button>
  </nav>;
}
