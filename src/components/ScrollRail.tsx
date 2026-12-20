import { useEffect, useRef, useState, type FocusEvent } from "react";
import { pickActive } from "../lib/sections";

/** Page order. Entries 0 and 1 are driven by the pinned 3D story; the rest are real sections found by id. */
export const RAIL_SECTIONS: { label: string; id?: string }[] = [
  { label: "Intro" },
  { label: "Approach" },
  { label: "Work", id: "work" },
  { label: "About", id: "about" },
  { label: "How we’d work together", id: "process" },
  { label: "Technology", id: "stack" },
  { label: "Contact", id: "contact" },
];
const RING = 138.2; // circumference of r = 22

export function ScrollRail({ chapter, onJump, onTop }: { chapter: number; onJump: (index: number) => void; onTop: () => void }) {
  const root = useRef<HTMLDivElement>(null), percent = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef(chapter), timer = useRef(0), refresh = useRef<() => void>(() => {});
  const [open, setOpen] = useState(false), [active, setActive] = useState(0);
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

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); root.current?.querySelector<HTMLElement>(".rail-button")?.focus(); } };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", key); };
  }, [open]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const later = (value: boolean, delay: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(value), delay); };
  const choose = (action: () => void) => { action(); setOpen(false); };
  const focusIn = (event: FocusEvent<HTMLDivElement>) => { if ((event.target as HTMLElement).matches(":focus-visible")) setOpen(true); };
  const focusOut = (event: FocusEvent<HTMLDivElement>) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false); };

  return <div className="rail" ref={root} data-visible="false" data-open={open}
    onPointerEnter={event => { if (event.pointerType === "mouse") later(true, 180); }}
    onPointerLeave={event => { if (event.pointerType === "mouse") later(false, 320); }}
    onFocus={focusIn} onBlur={focusOut}>
    <nav id="rail-panel" className="rail-panel" aria-label="Page sections" inert={!open}>
      <ol>
        {RAIL_SECTIONS.map((section, index) => <li key={section.label}>
          <button type="button" className="rail-item" aria-current={index === active ? "true" : undefined} onClick={() => choose(() => onJump(index))}>
            <span className="rail-dot" aria-hidden="true" />{section.label}
          </button>
        </li>)}
      </ol>
      <button type="button" className="rail-item rail-up" onClick={() => choose(onTop)}>Back to top <span aria-hidden="true">↑</span></button>
    </nav>
    <button type="button" className="rail-button" aria-expanded={open} aria-controls="rail-panel" aria-label="Page sections and scroll progress" onClick={() => { window.clearTimeout(timer.current); setOpen(value => !value); }}>
      <svg viewBox="0 0 52 52" aria-hidden="true"><circle className="rail-ring-track" cx="26" cy="26" r="22" /><circle className="rail-ring" cx="26" cy="26" r="22" style={{ strokeDasharray: RING }} /></svg>
      <span className="rail-percent" ref={percent} aria-hidden="true">0%</span>
    </button>
  </div>;
}
