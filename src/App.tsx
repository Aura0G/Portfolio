import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { SiCss, SiExpress, SiFigma, SiFlutter, SiGit, SiGithub, SiHtml5, SiJavascript, SiMysql, SiNextdotjs, SiNodedotjs, SiPostgresql, SiReact, SiSwagger, SiTailwindcss, SiTypescript, SiWebgl } from "react-icons/si";
import type { IconType } from "react-icons";
import { stackEntries, type StackEntry } from "./data/stack";
import { person } from "./data/person";
import { usePressTilt } from "./hooks/usePressTilt";
import { motion } from "./motion";
import { useMotionState } from "./hooks/useMotionState";
import { readableBrand } from "./lib/contrast";
import { StartGate } from "./components/StartGate";
import { ScrollRail, RAIL_SECTIONS } from "./components/ScrollRail";
import { SceneArt } from "./components/SceneArt";
import { Portrait } from "./components/Portrait";
import { MotionControl } from "./components/MotionControl";
import { initialTheme, savedTheme, saveTheme, type Theme } from "./theme";
import type { MotionLevel } from "./motion";
import type { StageInput } from "./staircase";
import "./portfolio.css";

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const reduce = () => motion.isReduced();
const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce();
const formEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT;
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL ?? person.contactEmail;
function initialGate(): "open" | "closed" {
  try { if (sessionStorage.getItem("khalid-gate") || new URLSearchParams(location.search).has("skip")) return "closed"; } catch { return "closed"; }
  return "open";
}
const beats = [
  { name: "Look", at: .40, copy: "Step back until I can see the whole problem, not just the symptom you walked in with." },
  { name: "Turn", at: .50, copy: "Walk around it. Question what everyone assumed. Stop where the mess lines up." },
  { name: "Build", at: .615, copy: "Ship the simple answer, designed and built from database to interface, so it feels obvious in hindsight." },
];
const process = [
  ["Unpack", "You show me the tangle. I ask the awkward questions."],
  ["Reframe", "We find the angle and agree on what solved means."],
  ["Make", "I design and build it end to end and explain every decision."],
];
const projects = [
  {
    no: "01",
    title: "This portfolio",
    status: "Live",
    stack: ["React", "TypeScript", "Vite", "Three.js"],
    problem: "A portfolio needed to show how I think, not only list what I can use.",
    angle: "Turn the thinking process into a visual journey: look, turn, build.",
    built: "A responsive Three.js staircase, scroll-led narrative, and accessible project-story flow.",
    story: "How do you show someone how you think?",
    repo: "https://github.com/Aura0G/Portfolio",
  },
  {
    no: "02",
    title: "Booking system for local businesses",
    status: "Pilot in progress",
    stack: [] as string[],
    problem: "Local businesses need a clearer way to manage bookings.",
    angle: "Design the scheduling flow around the people using it every day.",
    built: "The booking concept is currently being piloted.",
  },
  {
    no: "03",
    title: "Developer recall tool",
    status: "In progress",
    stack: [] as string[],
    problem: "Developers need a faster way to retrieve and reuse what they have learned.",
    angle: "Make recall part of the regular development workflow.",
    built: "The tool is currently being developed.",
  },
];
type Project = typeof projects[number];

const move = (e: PointerEvent<HTMLElement>) => {
  if (!fine() || e.pointerType !== "mouse") return;
  const el = e.currentTarget, box = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${clamp((e.clientX - box.left) / box.width * 2 - 1, -1, 1) * 6}px`);
  el.style.setProperty("--my", `${clamp((e.clientY - box.top) / box.height * 2 - 1, -1, 1) * 6}px`);
};
const resetMove = (e: PointerEvent<HTMLElement>) => {
  e.currentTarget.style.removeProperty("--mx"); e.currentTarget.style.removeProperty("--my");
};
const magnetic = { onPointerMove: move, onPointerLeave: resetMove };

function Glow({ className = "", children, id }: { className?: string; children: ReactNode; id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const motion = useRef({ frame: 0, x: 50, y: 50, tx: 50, ty: 50 });
  useEffect(() => () => cancelAnimationFrame(motion.current.frame), []);
  const track = (e: PointerEvent<HTMLElement>) => {
    if (!fine() || e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect(), m = motion.current;
    m.tx = (e.clientX - r.left) / r.width * 100; m.ty = (e.clientY - r.top) / r.height * 100;
    el.dataset.glow = "true";
    if (m.frame) return;
    const tick = () => {
      m.x += (m.tx - m.x) * .12; m.y += (m.ty - m.y) * .12;
      ref.current?.style.setProperty("--gx", `${m.x}%`); ref.current?.style.setProperty("--gy", `${m.y}%`);
      m.frame = Math.abs(m.tx - m.x) + Math.abs(m.ty - m.y) > .15 ? requestAnimationFrame(tick) : 0;
    };
    m.frame = requestAnimationFrame(tick);
  };
  return <section ref={ref} id={id} tabIndex={id ? -1 : undefined} className={`glow-area ${className}`} onPointerMove={track} onPointerLeave={e => delete e.currentTarget.dataset.glow}>{children}</section>;
}

function Story({ project, source, close }: { project: Project; source: HTMLButtonElement; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    closeRef.current?.focus();
    return () => {
      dialog.close();
      document.body.style.overflow = "";
      source.focus({ preventScroll: true });
    };
  }, [source]);
  return <dialog ref={ref} aria-modal="true" aria-labelledby="story-title" className="story" onCancel={e => { e.preventDefault(); close(); }}>
    <div className="shell story-inner">
      <div className="story-toolbar"><span /><button ref={closeRef} type="button" className="btn secondary" onClick={close}>Close <span aria-hidden="true">×</span></button></div>
      <div className="story-heading"><p className="label">{project.status}</p><h2 id="story-title" className="display story-title"><span>{project.title}</span></h2></div>
      {project.problem && <div className="story-field"><h3>Problem</h3><p>{project.problem}</p></div>}
      {project.angle && <div className="story-field"><h3>My angle</h3><p>{project.angle}</p></div>}
      {project.built && <div className="story-field"><h3>What I built so far</h3><p>{project.built}</p></div>}
      {project.status && <div className="story-field"><h3>Status</h3><p>{project.status}</p></div>}
      {project.stack.length > 0 && <div className="story-field"><h3>Stack</h3><p>{project.stack.join(" · ")}</p></div>}
      {"story" in project && project.story && <p className="story-link-label">Story: {project.story}</p>}
      {"repo" in project && project.repo && <a className="btn secondary" href={project.repo} target="_blank" rel="noreferrer">Source repository <span aria-hidden="true">↗</span></a>}
    </div>
  </dialog>;
}

function ProjectCard({ project, open }: { project: Project; open: (event: MouseEvent<HTMLButtonElement>) => void }) {
  const pressTilt = usePressTilt<HTMLElement>();
  return <article className="project-card press-tilt" {...pressTilt}>
    <div className="project-image"><div className="project-ring" aria-hidden="true" /><span className="status-pill">{project.status}</span></div>
    <h3 className="project-title">{project.title}</h3>
    {project.stack.length > 0 && <p className="project-stack">{project.stack.join(" · ")}</p>}
    <button type="button" aria-label={`Read the story: ${project.title}`} className="card-open underline-link" onClick={open}>Read the story <span aria-hidden="true">↗</span></button>
  </article>;
}

const stackIcons: Record<string, { Icon: IconType; brand: string }> = {
  html: { Icon: SiHtml5, brand: "#E34F26" },
  css: { Icon: SiCss, brand: "#264DE4" },
  javascript: { Icon: SiJavascript, brand: "#A47900" },
  react: { Icon: SiReact, brand: "#087EA4" },
  node: { Icon: SiNodedotjs, brand: "#3C873A" },
  express: { Icon: SiExpress, brand: "#17140F" },
  sql: { Icon: SiMysql, brand: "#00618A" },
  postgresql: { Icon: SiPostgresql, brand: "#336791" },
  git: { Icon: SiGit, brand: "#F05032" },
  github: { Icon: SiGithub, brand: "#17140F" },
  figma: { Icon: SiFigma, brand: "#A259FF" },
  rest: { Icon: SiSwagger, brand: "#397A08" },
  typescript: { Icon: SiTypescript, brand: "#3178C6" },
  next: { Icon: SiNextdotjs, brand: "#17140F" },
  tailwind: { Icon: SiTailwindcss, brand: "#087EA4" },
  webgl: { Icon: SiWebgl, brand: "#990000" },
  flutter: { Icon: SiFlutter, brand: "#087EA4" },
};

function StackTile({ entry, index, expanded, detailId, onToggle, theme }: { entry: StackEntry; index: number; expanded: boolean; detailId: string; onToggle: () => void; theme: string }) {
  const pressTilt = usePressTilt<HTMLButtonElement>("tile");
  const icon = stackIcons[entry.iconKey];
  const Icon = icon.Icon;
  const brandFit = readableBrand(icon.brand, theme === "dark" ? "#201C16" : "#FFFCF5");
  return <button
    type="button"
    className="stack-tile press-tilt"
    style={{ "--tile-index": index, "--brand": icon.brand, "--brand-fit": brandFit } as CSSProperties}
    aria-expanded={expanded}
    aria-controls={detailId}
    onClick={onToggle}
    {...pressTilt}
  >
    <Icon className="stack-icon" aria-hidden="true" />
    <span className="stack-name">{entry.name}</span>
  </button>;
}

function StackSection({ theme }: { theme: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [openName, setOpenName] = useState<string | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        section.dataset.visible = "true";
        observer.disconnect();
      }
    }, { threshold: .18 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!openName) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpenName(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [openName]);

  const renderGroup = (title: string, blurb: string, tier: StackEntry["tier"]) => {
    const entries = stackEntries.filter(entry => entry.tier === tier);
    return <section className="stack-group" aria-labelledby={`stack-${tier}`}>
      <div className="stack-group-head"><h3 id={`stack-${tier}`} className="stack-group-title">{title}</h3><p className="stack-group-blurb">{blurb}</p></div>
      <div className="stack-grid">{entries.map((entry, index) => {
        const open = openName === entry.name;
        const panelId = `stack-detail-${entry.iconKey}`;
        return <StackTile
          key={entry.name}
          entry={entry}
          index={index}
          expanded={open}
          detailId={panelId}
          theme={theme}
          onToggle={() => setOpenName(open ? null : entry.name)}
        />;
      })}</div>
    </section>;
  };

  const detail = openName ? stackEntries.find(entry => entry.name === openName && entry.usedFor) : undefined;

  return <section id="stack" ref={sectionRef} className="stack-section" aria-labelledby="stack-title">
    <div className="shell stack-inner">
      <p className="label">Technology</p>
      <h2 id="stack-title" className="display section-title">Tools with a <em>point.</em></h2>
      <p className="stack-subline">My focus is the modern JavaScript stack: React, Next.js, TypeScript and Node. I’m now moving toward 3D on the web.</p>
      <div className="stack-groups">
        {renderGroup("I build with", "The tools I use to ship real work.", "build")}
        {renderGroup("Where I’m heading", "What I’m learning next, on the way to 3D on the web.", "heading")}
      </div>
      {detail && <div id={`stack-detail-${detail.iconKey}`} className="stack-detail" role="region" aria-live="polite">
        <p className="label">{detail.name}</p>
        {detail.usedFor && <div><h3>What I use it for</h3><p>{detail.usedFor}</p></div>}
        {detail.usedIn && <div><h3>Where I’ve used it</h3><a className="underline-link" href="#work">{detail.usedIn} <span aria-hidden="true">↗</span></a></div>}
      </div>}
    </div>
  </section>;
}

function Poster() {
  const [mobile, setMobile] = useState(() => matchMedia("(width < 600px)").matches);
  useEffect(() => {
    const q = matchMedia("(width < 600px)");
    const sync = () => setMobile(q.matches);
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  const count = mobile ? 6 : 10;
  const curves = useMemo(() => Array.from({ length: count }, (_, i) => {
    const phase = i * .39;
    return Array.from({ length: 110 }, (_, n) => {
      const t = n / 109, a = t * Math.PI * 4.5 + phase;
      const r = 93 + (i / count) * 72 + 19 * Math.sin(13 * t + phase * 4);
      const x = 230 + r * Math.cos(a) + 25 * Math.sin(21 * t + phase);
      const y = 49 + t * 410 + r * .32 * Math.sin(a) + 23 * Math.sin(t * 18 + phase * 2);
      return `${n ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  }), [count]);
  return <svg className="stage-poster" viewBox="0 0 460 510" aria-hidden="true" fill="none">
    <g className="poster-tangle" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke">{curves.map((d, i) => <path key={i} d={d} opacity={.25 + (i % 5) * .1125} />)}</g>

  </svg>;
}

export default function App() {
  const narrative = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), marker = useRef<HTMLButtonElement>(null);
  const contactHeading = useRef<HTMLHeadingElement>(null), firstContactInput = useRef<HTMLInputElement>(null);
  const meter = useRef<HTMLSpanElement>(null), message = useRef<HTMLSpanElement>(null);
  const input = useRef<StageInput>({ progress: 0, yaw: 0, pitch: 0, px: 0, py: 0, preview: 0, sceneTextHeight: 0, intro: initialGate() === "open" ? "hold" : "off", introStart: 0 });
  const engine = useRef<{ wake: () => void; dispose: () => void } | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const raf = useRef(0), armed = useRef(true), themeChosen = useRef(false);
  const [chapter, setChapter] = useState(0), [beat, setBeat] = useState(0);
  const [ready, setReady] = useState(false);
  const { level, staticMode, osReduced, override: motionOverride } = useMotionState();
  const [chipDismissed, setChipDismissed] = useState(false);
  const [gate, setGate] = useState<"open" | "closing" | "closed">(initialGate);
  const [sceneSettled, setSceneSettled] = useState(false), [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    void document.fonts?.ready.then(() => setFontsReady(true));
    const fallback = window.setTimeout(() => { setFontsReady(true); setSceneSettled(true); }, 7000);
    return () => window.clearTimeout(fallback);
  }, []);
  useEffect(() => {
    if (gate !== "open") return;
    const root = document.documentElement, previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = previous; };
  }, [gate]);
  const startSite = () => {
    try { sessionStorage.setItem("khalid-gate", "1"); } catch { /* The intro simply shows again next visit. */ }
    window.scrollTo(0, 0);
    input.current.intro = "play"; input.current.introStart = performance.now(); engine.current?.wake();
    setGate("closing");
    window.setTimeout(() => { setGate("closed"); document.getElementById("top")?.focus({ preventScroll: true }); }, 1000);
  };
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error" | "unconfigured">("idle");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; message?: string }>({});
  const [pointActive, setPointActive] = useState(false);
  const [contactCopied, setContactCopied] = useState(false);
  const [story, setStory] = useState<{ project: Project; source: HTMLButtonElement } | null>(null);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#15120E" : "#F4EFE4");
  }, [theme]);
  useEffect(() => {
    const q = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => { if (themeChosen.current || savedTheme()) return; setTheme(q.matches ? "dark" : "light"); };
    q.addEventListener("change", sync); return () => q.removeEventListener("change", sync);
  }, []);
  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    themeChosen.current = true;
    saveTheme(next);
    setTheme(next);
  };
  const setLevel = (value: MotionLevel) => motion.setOverride(value);
  useEffect(() => {
    if (staticMode || !canvas.current || !marker.current) return;
    let stopped = false;
    const load = () => void import("./staircase").then(({ mountStaircase }) => {
      if (stopped || !canvas.current || !marker.current) return;
      try { engine.current = mountStaircase(canvas.current, input.current, marker.current); setReady(true); } catch { setReady(false); motion.setFallback(true); }
      setSceneSettled(true);
    }).catch(() => { if (!stopped) { setReady(false); setSceneSettled(true); motion.setFallback(true); } });
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); load(); } });
    const node = canvas.current;
    observer.observe(node);
    const lost = (e: Event) => { e.preventDefault(); engine.current?.dispose(); engine.current = null; setReady(false); };
    node.addEventListener("webglcontextlost", lost);
    return () => { stopped = true; observer.disconnect(); node.removeEventListener("webglcontextlost", lost); engine.current?.dispose(); engine.current = null; };
  }, [staticMode]);
  useEffect(() => {
    const stageNode = stage.current;
    if (!stageNode) return;
    const measure = () => {
      const activeCopy = stageNode.querySelector<HTMLElement>(".scene.active .hero-copy, .scene.active .why-copy, .scene.active .how-copy");
      input.current.sceneTextHeight = activeCopy?.getBoundingClientRect().height ?? 0;
      stageNode.style.setProperty("--scene-copy-height", `${input.current.sceneTextHeight}px`);
      engine.current?.wake();
    };
    const resize = new ResizeObserver(measure);
    stageNode.querySelectorAll<HTMLElement>(".hero-copy, .why-copy, .how-copy").forEach(node => resize.observe(node));
    const mutation = new MutationObserver(measure);
    mutation.observe(stageNode, { subtree: true, attributes: true, attributeFilter: ["class"] });
    measure();
    return () => { resize.disconnect(); mutation.disconnect(); };
  }, []);
  useEffect(() => {
    let frame = 0, lastChapter = -1, lastBeat = -1, lastPointActive = false;
    const update = () => {
      frame = 0;
      if (!narrative.current || !stage.current) return;
      const rect = narrative.current.getBoundingClientRect();
      const distance = Math.max(1, rect.height - stage.current.clientHeight);
      const p = clamp(-rect.top / distance * .685, 0, .615);
      input.current.progress = p;
      engine.current?.wake();
      const activeBeat = p < .45 ? 0 : p < .55 ? 1 : 2;
      if (activeBeat !== lastBeat) { lastBeat = activeBeat; setBeat(activeBeat); }
      const line = Math.min(innerHeight * .4, 240);
      const passed = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line;
      const pointActive = !staticMode && p >= .6 && activeBeat === 2 && !passed("work");
      if (pointActive !== lastPointActive) { lastPointActive = pointActive; setPointActive(pointActive); }
      const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 6;
      const chapter = atBottom || passed("contact") ? 5 : passed("about") ? 4 : passed("work") ? 3 : staticMode ? (passed("how") ? 2 : passed("why") ? 1 : 0) : p < .15 ? 0 : p < .35 ? 1 : 2;
      if (chapter !== lastChapter) { lastChapter = chapter; setChapter(chapter); }
      const max = document.documentElement.scrollHeight - innerHeight;
      if (meter.current) meter.current.style.transform = `scaleX(${max ? clamp(scrollY / max) : 0})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule); window.addEventListener("pageshow", schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); window.removeEventListener("pageshow", schedule); };
  }, [staticMode]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const to = (id: string, smooth = false) => {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: smooth && !reduce() ? "smooth" : "instant" });
    target?.focus({ preventScroll: true });
  };
  const jump = (at: number) => {
    if (motion.isStatic() || !stage.current || !narrative.current) { setBeat(at < .45 ? 0 : at < .55 ? 1 : 2); return; }
    const r = narrative.current.getBoundingClientRect();
    window.scrollTo({ top: Math.ceil(scrollY + r.top + (r.height - stage.current.clientHeight) * (at / .685)), behavior: "smooth" });
  };
  const nav = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); to(id); };
  const goTop = () => { window.scrollTo({ top: 0, behavior: reduce() ? "instant" : "smooth" }); document.getElementById("top")?.focus({ preventScroll: true }); };
  const railJump = (index: number) => { if (index === 0) goTop(); else if (index === 1) { if (staticMode) to("why", true); else jump(.46); } else to(RAIL_SECTIONS[index].id ?? "top", true); };
  const pointToContact = () => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    contact.scrollIntoView({ behavior: reduce() ? "instant" : "smooth", block: "start" });
    contactHeading.current?.focus({ preventScroll: true });
    if (reduce()) requestAnimationFrame(() => firstContactInput.current?.focus({ preventScroll: true }));
    else window.setTimeout(() => firstContactInput.current?.focus({ preventScroll: true }), 700);
  };
  const preview = (guided: boolean) => {
    cancelAnimationFrame(raf.current);
    if (reduce()) { if (message.current) message.current.textContent = "There it is."; return; }
    const s = input.current, start = performance.now(), fromX = s.pitch, fromY = s.yaw;
    if (message.current) message.current.textContent = "";
    const tick = (now: number) => {
      if (s.progress >= .15) { if (message.current) message.current.textContent = ""; stage.current?.removeAttribute("data-preview"); return; }
      const align = guided ? clamp((now - start) / 300) : 1;
      if (guided) { const ease = 1 - (1 - align) ** 4; s.pitch = fromX + (6 - fromX) * ease; s.yaw = fromY * (1 - ease); engine.current?.wake(); }
      if (align === 1 && !started) { started = true; s.preview = now; engine.current?.wake(); }
      const elapsed = started ? now - s.preview : -1;
      const hold = elapsed >= 700 && elapsed < 1600;
      if (message.current && message.current.textContent !== (hold ? "There it is." : "")) message.current.textContent = hold ? "There it is." : "";
      stage.current?.toggleAttribute("data-preview", elapsed > 450 && elapsed < 1750);
      if (elapsed < 2300) raf.current = requestAnimationFrame(tick);
      else { s.preview = 0; engine.current?.wake(); }
    };
    let started = false;
    raf.current = requestAnimationFrame(tick);
  };
  const rotate = (x: number, y: number) => {
    const s = input.current;
    s.pitch = clamp(s.pitch + x, -36, 40); s.yaw = clamp(s.yaw + y, -72, 72);
    engine.current?.wake();
    const aligned = Math.hypot(s.pitch - 6, s.yaw) <= 6;
    if (aligned && armed.current && !s.preview) { armed.current = false; preview(false); }
    if (!aligned) armed.current = true;
  };
  const release = (e: PointerEvent<HTMLCanvasElement>) => {
    if (drag.current?.id === e.pointerId) drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget, data = new FormData(form);
    const emailInput = form.elements.namedItem("email") as HTMLInputElement;
    const errors: { name?: string; email?: string; message?: string } = {};
    if (!String(data.get("name")).trim()) errors.name = "Enter your name.";
    if (!String(data.get("email")).trim()) errors.email = "Enter your email address.";
    else if (!emailInput.validity.valid) errors.email = "Enter a valid email address.";
    if (!String(data.get("message")).trim()) errors.message = "Tell me what you’d like to work on.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setFormStatus("error");
      requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    if (!formEndpoint) { setFormStatus("unconfigured"); return; }
    setFormStatus("sending");
    try {
      const response = await fetch(formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Form submission failed");
      setFormStatus("success"); setFieldErrors({}); form.reset();
    } catch {
      setFormStatus("error");
    }
  };
  return <>
    <div className="page" data-gate={gate} inert={gate === "open"}>
    <a className="skip-link" href="#work" onClick={nav("work")}>Skip to my work</a>
    <header className="topbar">
      <div className="shell header-inner">
        <a className="wordmark underline-link" href="#top" onClick={nav("top")}><span className="brand-icon" aria-hidden="true">↳</span> Khalid<span className="brand-period">.</span></a>
        {chapter !== 0 && <nav className="mini-nav" aria-label="Portfolio sections">{[["work", "Work", 3], ["about", "About", 4], ["contact", "Contact", 5]].map(([id, text, active]) => <a key={id} href={`#${id}`} onClick={nav(String(id))} aria-current={chapter === active ? "location" : undefined} className="underline-link">{text}</a>)}</nav>}
        <div className="header-actions">
          <button className="theme-button" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={toggleTheme} {...magnetic}>{theme === "dark" ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/></svg> : <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20 15.2A8.7 8.7 0 0 1 8.8 4 8.7 8.7 0 1 0 20 15.2Z"/></svg>}</button>
          <a className="talk underline-link" href="#contact" onClick={nav("contact")}>Let’s talk <span aria-hidden="true">↗</span></a>
        </div>
      </div>
      <div className="page-progress" aria-hidden="true"><span ref={meter} /></div>
    </header>
    <main>
      <div id="top" tabIndex={-1} className="narrative" ref={narrative}>
        <div className={`stage ${ready && !staticMode ? "webgl-ready" : ""}`} ref={stage} data-chapter={Math.min(chapter, 2)}>
          <Poster />
          <canvas ref={canvas} className="stage-canvas" tabIndex={chapter === 0 && ready && !staticMode ? 0 : -1} aria-label="Interactive spiral staircase. Drag or use arrow keys to orbit."
            onPointerDown={e => { if (!ready || staticMode || input.current.progress >= .15 || e.button !== 0 || drag.current) return; e.currentTarget.setPointerCapture(e.pointerId); drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }; }}
            onPointerMove={e => {
              if (input.current.progress >= .15) return;
              const d = drag.current;
              if (d?.id === e.pointerId) { rotate((e.clientY - d.y) * -.18, (e.clientX - d.x) * .24); d.x = e.clientX; d.y = e.clientY; }
              else if (fine() && e.pointerType === "mouse") { input.current.px = e.clientX / innerWidth * 2 - 1; input.current.py = e.clientY / innerHeight * 2 - 1; engine.current?.wake(); }
            }} onPointerLeave={() => { input.current.px = input.current.py = 0; engine.current?.wake(); }} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={() => { drag.current = null; }}
            onKeyDown={e => { const delta = { ArrowLeft: [0, -5], ArrowRight: [0, 5], ArrowUp: [5, 0], ArrowDown: [-5, 0] }[e.key]; if (delta && input.current.progress < .15 && !staticMode) { e.preventDefault(); rotate(delta[0], delta[1]); } }} />
          <button type="button" className="point-link" ref={marker} aria-label="Your point: show me your tangle" disabled={!pointActive} inert={!pointActive} onClick={pointToContact}><span className="point-dot" aria-hidden="true" /></button>
          <section className={`shell scene hero ${chapter === 0 ? "active" : ""}`} inert={!staticMode && chapter !== 0} aria-label="Introduction">
            <div className="hero-copy">
              <p className="hero-identity"><span>Hi, I’m </span><strong>{person.full.split(" ")[0]}</strong><span aria-hidden="true">.</span></p>
              <h1 className="display"><span>Same</span><span>problem.</span><span>Different</span><span><em>angle.</em></span></h1>
              <p className="hero-deck"><strong>{person.role}.</strong> I turn messy problems into simple products.</p>
              <div className="flex flex-wrap gap-2.5"><a href="#how" onClick={nav("how")} className="btn primary" {...magnetic}>How I work <span aria-hidden="true">↗</span></a><button className="btn secondary" {...magnetic} onClick={() => preview(true)}>Find the angle <span aria-hidden="true">↻</span></button></div>
              {gate === "closed" && osReduced && motionOverride === null && !chipDismissed && <p className="motion-chip" role="status"><span>Your device asks for less motion, so the story is in Calm mode.</span><button type="button" className="underline-link" onClick={() => motion.setOverride("full")}>Switch to full motion</button><button type="button" className="motion-chip-close" aria-label="Dismiss this message" onClick={() => setChipDismissed(true)}>×</button></p>}
              <div className="hero-utility"><button className="underline-link" onClick={() => to("work", true)}>Skip to my work <span aria-hidden="true">↓</span></button><span ref={message} aria-live="polite" className="angle-message" /></div>
            </div>
            {staticMode && <SceneArt kind="tangle" />}
          </section>
          <section id="why" className={`shell scene why ${chapter === 1 ? "active" : ""}`} inert={!staticMode && chapter !== 1}>
            <div className="why-copy paper-copy"><h2 className="display">Most problems aren’t hard. They’re just seen from the <em>wrong side.</em></h2><p><strong>I don’t think problems are hard.</strong> I think they’re badly framed. Change where you stand and the solution gets simpler, faster, cheaper to build, and easier to use. That’s most of the job.</p></div>
            {staticMode && <SceneArt kind="loosen" />}
          </section>
          <section id="how" className={`shell scene how ${chapter === 2 ? "active" : ""}`} inert={!staticMode && chapter !== 2}>
            {staticMode ? <div className="how-static">
              <div className="how-head paper-copy"><h2 className="display">Change the <em>question.</em></h2></div>
              <ol className="how-steps">{beats.map((item, i) => <li key={item.name} className="how-step">
                <div className="how-step-copy"><span className="label">0{i + 1}</span><h3>{item.name}</h3><p>{item.copy}</p></div>
                <SceneArt kind={i === 0 ? "stairs" : i === 1 ? "turn" : "ring"} />
              </li>)}</ol>
            </div> : <div className="how-copy">
              <div className="how-head paper-copy"><h2 className="display">Change the <em>question.</em></h2></div>
              <div className="beats" role="group" aria-label="Look, Turn, Build">{beats.map((item, i) => <button key={item.name} type="button" className={`beat ${beat === i ? "current" : ""}`} aria-pressed={beat === i} onClick={() => { setBeat(i); jump(item.at); }} {...magnetic}><span className="label">0{i+1}</span><strong>{item.name}</strong></button>)}</div>
              <p className="beat-copy" aria-live="polite">{beats[beat].copy}</p>
            </div>}
          </section>
        </div>
      </div>
      <section id="work" tabIndex={-1} className="section-block shell">
        <p className="label">Work</p><h2 className="display section-title">Built, piloting, <em>or in progress.</em></h2>
        <div className="project-track">{projects.map(project => <ProjectCard key={project.no} project={project} open={event => setStory({ project, source: event.currentTarget })} />)}</div>
      </section>
      <Glow id="about" className="about-section">
        <div className="shell section-block about-layout">
          <div><p className="label">About</p><h2 className="display section-title">The person behind the <em>turn.</em></h2><p className="body-copy">I’m {person.full}, a full-stack developer and UI/UX designer based in Ethiopia. I’ve spent 2+ years learning and working across design and development, turning messy ideas into practical, well-crafted products.</p><p className="body-copy mt-6">My foundations come from hands-on learning through freeCodeCamp and The Odin Project, strengthened by real UI/UX design work in Figma. Tell me what’s tangled.</p><a className="btn secondary mt-6" href="https://github.com/Aura0G" target="_blank" rel="noreferrer">View GitHub <span aria-hidden="true">↗</span></a></div>
          <Portrait />
        </div>
      </Glow>
      <section id="process" tabIndex={-1} className="process-strip"><div className="shell process-inner"><h2 className="display section-title">How we’d work together</h2><ol>{process.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol></div></section>
      <StackSection theme={theme} />
      <Glow id="contact">
        <div className="shell section-block contact-layout">
          <div><h2 ref={contactHeading} tabIndex={-1} className="display section-title">Got a tangled one?<br />Show <em>me.</em></h2><p className="mb-2 body-copy">Tell me what’s tangled.</p>{contactEmail && <div className="contact-actions"><a className="btn secondary" href={`mailto:${contactEmail}`}>Email me <span aria-hidden="true">↗</span></a><button type="button" className="btn secondary copy-email" onClick={async () => { try { await navigator.clipboard.writeText(contactEmail); setContactCopied(true); window.setTimeout(() => setContactCopied(false), 1800); } catch { setContactCopied(false); } }}><span>{contactCopied ? "Copied" : "Copy email"}</span></button><span className="contact-copied" role="status" aria-live="polite">{contactCopied ? "Copied" : ""}</span></div>}<div className="contact-links">{person.github && <a className="underline-link" href={person.github} target="_blank" rel="noreferrer">GitHub ↗</a>} {person.linkedin && <a className="underline-link" href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>}</div></div>
          <form onSubmit={submit} noValidate className="contact-form" aria-busy={formStatus === "sending"} onInput={() => { if (formStatus !== "idle" && formStatus !== "sending") setFormStatus("idle"); setFieldErrors({}); }}>
            <p className="required-note">* Required</p>
            <label><span className="label">Your name *</span><input ref={firstContactInput} required name="name" autoComplete="name" placeholder="Enter your name" aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "name-error" : undefined} />{fieldErrors.name && <span id="name-error" className="field-error" role="alert" aria-live="polite">{fieldErrors.name}</span>}</label>
            <label><span className="label">Your email *</span><input required type="email" name="email" autoComplete="email" placeholder="name@example.com" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} />{fieldErrors.email && <span id="email-error" className="field-error" role="alert" aria-live="polite">{fieldErrors.email}</span>}</label>
            <label><span className="label">What’s tangled? *</span><textarea required name="message" placeholder="Tell me about the problem" rows={3} aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? "message-error" : undefined} />{fieldErrors.message && <span id="message-error" className="field-error" role="alert" aria-live="polite">{fieldErrors.message}</span>}</label>
            <button type="submit" className="btn primary" disabled={formStatus === "sending"} {...magnetic}>{formStatus === "sending" ? "Sending…" : "Send it my way"} <span aria-hidden="true">↗</span></button>
            <p className="form-status" role="status" aria-live="polite">{formStatus === "success" ? "Thanks, your message has been sent. I’ll be in touch." : formStatus === "error" ? "Your message couldn’t be sent. Please try again later." : formStatus === "unconfigured" ? "The contact form isn’t configured yet, so your message wasn’t sent." : formStatus === "sending" ? "Sending your message…" : formEndpoint ? "Your message will be sent securely." : "The contact form isn’t configured yet."}</p>
          </form>
        </div>
      </Glow>
    </main>
    <footer><div className="shell footer-inner"><span className="label">© {new Date().getFullYear()} {person.full}</span><span>Same problem. Different angle.</span><MotionControl level={level} osReduced={osReduced} override={motionOverride} onLevel={setLevel} onReset={() => motion.setOverride(null)} /></div></footer>
    {story && <Story {...story} close={() => setStory(null)} />}
    <ScrollRail chapter={chapter} onJump={railJump} onTop={goTop} />
    </div>
    {gate !== "closed" && <StartGate state={gate} loaded={(sceneSettled || staticMode) && fontsReady} onStart={startSite} theme={theme} onTheme={toggleTheme} level={level} osReduced={osReduced} override={motionOverride} onLevel={setLevel} onResetMotion={() => motion.setOverride(null)} />}
  </>;
}
