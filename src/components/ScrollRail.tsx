import { useEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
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
const DWELL_MS = 900;  // how long the pointer must rest on the rail before it wakes up
const LEAVE_MS = 450;

/**
 * A slim rail on the right edge. Asleep it is only dots and a progress ring; it wakes after a long hover
 * (or on keyboard focus, or a tap on touch screens) into a numbered nav bar where the current section shows its name.
 */
export function ScrollRail({ chapter, onJump, onTop }: { chapter: number; onJump: (index: number) => void; onTop: () => void }) {
  const root = useRef<HTMLElement>(null), percent = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef(chapter), refresh = useRef<() => void>(() => {}), timer = useRef(0), pointerKind = useRef("mouse");
  const [active, setActive] = useState(0), [awake, setAwake] = useState(false);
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
    if (!awake) return;
    const outside = (event: Event) => { if (!root.current?.contains(event.target as Node)) setAwake(false); };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setAwake(false); };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", key); };
  }, [awake]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const later = (value: boolean, delay: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setAwake(value), delay); };
  const focusIn = (event: FocusEvent<HTMLElement>) => { if ((event.target as HTMLElement).matches(":focus-visible")) { window.clearTimeout(timer.current); setAwake(true); } };
  const focusOut = (event: FocusEvent<HTMLElement>) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setAwake(false); };
  const track = (event: PointerEvent<HTMLElement>) => { pointerKind.current = event.pointerType; };

  return <nav className="rail" ref={root} data-visible="false" data-awake={awake} aria-label="Page sections"
    onPointerEnter={event => { track(event); if (event.pointerType === "mouse") later(true, DWELL_MS); }}
    onPointerLeave={event => { if (event.pointerType === "mouse") later(false, LEAVE_MS); }}
    onPointerDown={track}
    onClick={() => { if (!awake && pointerKind.current !== "mouse") setAwake(true); }}
    onFocus={focusIn} onBlur={focusOut}>
    <ol className="rail-items">
      {RAIL_SECTIONS.map((section, index) => <li key={section.label}>
        <button type="button" className="rail-item" aria-current={index === active ? "true" : undefined} aria-label={section.label} title={section.label}
          onClick={event => { event.stopPropagation(); onJump(index); setAwake(false); }}>
          <span className="rail-label" aria-hidden="true"><span className="rail-full">{section.label}</span><span className="rail-short">{section.short}</span></span>
          <span className="rail-num" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <span className="rail-dot" aria-hidden="true" />
        </button>
      </li>)}
    </ol>
    <button type="button" className="rail-ring" aria-label="Back to top"
      onClick={event => { if (!awake && pointerKind.current !== "mouse") return; event.stopPropagation(); onTop(); setAwake(false); }}>
      <svg viewBox="0 0 46 46" aria-hidden="true"><circle className="rail-ring-track" cx="23" cy="23" r="21" /><circle className="rail-ring-fill" cx="23" cy="23" r="21" style={{ strokeDasharray: CIRCLE }} /></svg>
      <span className="rail-percent" ref={percent} aria-hidden="true">0%</span>
    </button>
  </nav>;
}
