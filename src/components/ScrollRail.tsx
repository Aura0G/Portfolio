import { useEffect, useRef, useState } from "react";
import { pickActive } from "../lib/sections";

/** Page order. Entries 0 and 1 are driven by the pinned 3D story; the rest are real sections found by id. */
export const RAIL_SECTIONS: { label: string; short: string; id?: string }[] = [
  { label: "Intro", short: "Intro" },
  { label: "Approach", short: "Approach" },
  { label: "Work", short: "Work", id: "work" },
  { label: "About", short: "About", id: "about" },
  { label: "How we’d work together", short: "Process", id: "process" },
  { label: "Technology", short: "Technology", id: "stack" },
  { label: "Contact", short: "Contact", id: "contact" },
];
const CIRCLE = 131.95; // circumference of r = 21

/** A bottom navigation bar: numbers by default, the current section opens up to show its name. The ring shows scroll progress. */
export function ScrollRail({ chapter, onJump, onTop }: { chapter: number; onJump: (index: number) => void; onTop: () => void }) {
  const root = useRef<HTMLElement>(null), percent = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef(chapter), refresh = useRef<() => void>(() => {});
  const [active, setActive] = useState(0);
  chapterRef.current = chapter;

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
      if (shown !== lastShown) { lastShown = shown; if (percent.current) percent.current.textContent = `${shown}%`; }
      const line = Math.min(innerHeight * .4, 240);
      const tops = RAIL_SECTIONS.map(section => section.id ? document.getElementById(section.id)?.getBoundingClientRect().top ?? null : null);
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 6;
      const next = pickActive(tops, line, chapterRef.current, atBottom);
      setActive(previous => previous === next ? previous : next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    refresh.current = schedule;
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    update();
    return () => { removeEventListener("scroll", schedule); removeEventListener("resize", schedule); cancelAnimationFrame(frame); };
  }, []);

  useEffect(() => { refresh.current(); }, [chapter]); // Re-evaluate when the pinned story changes chapter.

  return <nav className="dock" ref={root} data-visible="false" aria-label="Page sections">
    <button type="button" className="dock-ring" onClick={onTop} aria-label="Back to top">
      <svg viewBox="0 0 46 46" aria-hidden="true"><circle className="dock-ring-track" cx="23" cy="23" r="21" /><circle className="dock-ring-fill" cx="23" cy="23" r="21" style={{ strokeDasharray: CIRCLE }} /></svg>
      <span className="dock-percent" ref={percent} aria-hidden="true">0%</span>
    </button>
    <ol className="dock-items">
      {RAIL_SECTIONS.map((section, index) => <li key={section.label}>
        <button type="button" className="dock-item" aria-current={index === active ? "true" : undefined} aria-label={section.label} title={section.label} onClick={() => onJump(index)}>
          <span className="dock-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <span className="dock-label" aria-hidden="true"><span className="dock-full">{section.label}</span><span className="dock-short">{section.short}</span></span>
        </button>
      </li>)}
    </ol>
  </nav>;
}
