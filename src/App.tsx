import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent, type MouseEvent, type ReactNode } from "react";
import type { StageInput } from "./staircase";
import "./portfolio.css";

const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches && !reduce();
const formEndpoint = import.meta.env.VITE_FORMSPREE_ENDPOINT;
const person = { full: "Khalid [Surname]", email: "[YOUR EMAIL]", cv: "[CV FILE]", github: "[GITHUB LINK]", linkedin: "[LINKEDIN LINK]", photo: "[YOUR PHOTO]" };
const beats = [
  { name: "Look", at: .40, copy: "Step back until I can see the whole problem, not just the symptom you came in with." },
  { name: "Turn", at: .50, copy: "Move around it. Question what everyone assumed. Find the angle where the mess lines up." },
  { name: "Build", at: .615, copy: "Ship the simple answer, from database to design, so it feels obvious in hindsight." },
];
const process = [
  ["Unpack", "You show me the tangle. I ask the awkward questions."],
  ["Reframe", "We find the angle and agree on what solved means."],
  ["Make", "I build it end to end and explain every decision."],
];
const projects = ["[PRODUCT / ENGINEERING]", "[PLATFORM / SYSTEMS]", "[EXPERIMENT / TOOL]"].map((tag, i) => ({
  no: `0${i + 1}`, title: "[PROJECT TITLE]", tag, year: "[YEAR]", image: "[PROJECT IMAGE]",
  context: { role: "[ROLE]", timeline: "[TIMELINE]", team: "[SOLO OR TEAM]" },
  problemLooksLike: "[X]", itWasReally: "[Y]", myAngle: "[MY ANGLE]", whatIBuilt: "[WHAT I BUILT]",
  result: "[RESULT / METRIC]", stack: "[STACK]", liveLink: "[LIVE LINK]", codeLink: "[CODE LINK]",
  builtDuringCourse: i === 2 ? "[COURSE NAME]" : undefined,
}));
type Project = typeof projects[number];
const isPlaceholder = (value: string) => value.startsWith("[");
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

function Resource({ value, children, download, email, className = "" }: { value: string; children: ReactNode; download?: boolean; email?: boolean; className?: string }) {
  return isPlaceholder(value)
    ? <span className={`resource ${className}`} aria-disabled="true" title="Placeholder — not yet available">{children}{children !== value && <small>{value}</small>}</span>
    : <a className={`resource underline-link ${className}`} {...magnetic} href={email ? `mailto:${value}` : value} download={download}>{children}</a>;
}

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

function Poster() {
  const [mobile, setMobile] = useState(() => matchMedia("(width < 600px)").matches);
  useEffect(() => {
    const q = matchMedia("(width < 600px)");
    const sync = () => setMobile(q.matches);
    q.addEventListener("change", sync);
    return () => q.removeEventListener("change", sync);
  }, []);
  const count = mobile ? 8 : 14;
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
    <g className="poster-rings" stroke="var(--accent)">{Array.from({ length: count }, (_, i) => <circle key={i} cx="230" cy="255" r={64 + (97 / (count - 1)) * i} />)}<circle cx="230" cy="255" r="4" fill="var(--accent)" /></g>
  </svg>;
}

function Story({ project, source, close }: { project: Project; source: HTMLElement; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const previous = document.body.style.overflow;
    const rect = source.closest("article")?.getBoundingClientRect() ?? source.getBoundingClientRect();
    dialog.style.setProperty("--origin", `${rect.x + rect.width / 2}px ${rect.y + rect.height / 2}px`);
    document.body.style.overflow = "hidden";
    dialog.showModal(); closeRef.current?.focus();
    return () => { dialog.close(); document.body.style.overflow = previous; source.focus({ preventScroll: true }); };
  }, [source]);
  return <dialog ref={ref} aria-modal="true" aria-labelledby="story-title" className="story" onCancel={e => { e.preventDefault(); close(); }} onKeyDown={e => {
    if (e.key !== "Tab") return;
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>("button, a[href]")];
    const first = all[0], last = all.at(-1);
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
  }}>
    <Glow><div className="shell story-inner">
      <div className="flex items-center justify-between gap-4"><p className="label">Case file / {project.no}</p><button ref={closeRef} className="btn secondary" {...magnetic} onClick={close}>Close <span aria-hidden="true">×</span></button></div>
      <div className="mt-12 border-b border-[var(--hairline)] pb-8"><p className="label">{project.tag} · {project.year}</p><h2 id="story-title" className="display story-title"><span>{project.title}</span></h2><p className="mt-5">Role: {project.context.role} · Timeline: {project.context.timeline} · {project.context.team}</p>{project.builtDuringCourse && <p className="label mt-3">Built during {project.builtDuringCourse}</p>}</div>
      <p className="story-lede my-10">The problem looked like {project.problemLooksLike}.<br /><em>It was really {project.itWasReally}.</em></p>
      <div className="grid gap-4 md:grid-cols-3">{[["My angle", project.myAngle], ["What I built", project.whatIBuilt], ["The result", project.result]].map(([title, text]) => <div className="border-t border-[var(--hairline)] py-5" key={title}><h3 className="text-xl font-extrabold">{title}</h3><p className="mt-2">{text}</p></div>)}</div>
      <p className="mt-5"><strong>Stack:</strong> {project.stack}</p><div className="mt-4 flex flex-wrap gap-x-6"><Resource value={project.liveLink}>Live project ↗</Resource><Resource value={project.codeLink}>Source code ↗</Resource></div>
    </div></Glow>
  </dialog>;
}

function ProjectCard({ project, open }: { project: Project; open: (e: MouseEvent<HTMLButtonElement>) => void }) {
  return <article className="project-card" onPointerMove={e => {
    if (!fine() || e.pointerType !== "mouse") return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 8}deg`);
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 8}deg`);
  }} onPointerLeave={e => { e.currentTarget.style.removeProperty("--rx"); e.currentTarget.style.removeProperty("--ry"); }}>
    <div className="project-image"><div className="project-ring" data-number={project.no} /><span className="label">{project.image}</span></div>
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><span className="label">{project.tag}</span><span className="label">{project.year}</span></div>
    <h3 className="mt-3 text-2xl font-extrabold">{project.title}</h3>
    <p className="mt-2">The problem looked like {project.problemLooksLike}.<br />It was really {project.itWasReally}.</p>
    <button type="button" aria-label={`Read the story, project ${project.no}`} className="card-open underline-link" onClick={open}>Read the story <span aria-hidden="true">↗</span></button>
  </article>;
}

export default function App() {
  const narrative = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), marker = useRef<HTMLAnchorElement>(null);
  const meter = useRef<HTMLSpanElement>(null), readout = useRef<HTMLSpanElement>(null), message = useRef<HTMLSpanElement>(null);
  const input = useRef<StageInput>({ progress: 0, yaw: 0, pitch: 0, px: 0, py: 0, preview: 0 });
  const engine = useRef<{ wake: () => void; dispose: () => void } | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const raf = useRef(0), armed = useRef(true), themeChosen = useRef(false);
  const [chapter, setChapter] = useState(0), [beat, setBeat] = useState(0);
  const [ready, setReady] = useState(false), [staticMode, setStaticMode] = useState(reduce);
  const [story, setStory] = useState<{ project: Project; source: HTMLElement } | null>(null);
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error" | "unconfigured">("idle");
  const [theme, setTheme] = useState(() => {
    try { const saved = localStorage.getItem("khalid-theme"); if (saved === "dark" || saved === "light") return saved; } catch { /* Session-only fallback */ }
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#15120E" : "#F4EFE4");
  }, [theme]);
  useEffect(() => {
    const q = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => { if (themeChosen.current) return; try { if (localStorage.getItem("khalid-theme")) return; } catch { /* Use the OS preference */ } setTheme(q.matches ? "dark" : "light"); };
    q.addEventListener("change", sync); return () => q.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStaticMode(q.matches);
    q.addEventListener("change", sync); return () => q.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (staticMode || !canvas.current || !marker.current) return;
    let stopped = false;
    const load = () => void import("./staircase").then(({ mountStaircase }) => {
      if (stopped || !canvas.current || !marker.current) return;
      try { engine.current = mountStaircase(canvas.current, input.current, marker.current); setReady(true); } catch { setReady(false); }
    }).catch(() => { if (!stopped) setReady(false); });
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { observer.disconnect(); load(); } });
    const node = canvas.current;
    observer.observe(node);
    const lost = (e: Event) => { e.preventDefault(); engine.current?.dispose(); engine.current = null; setReady(false); };
    node.addEventListener("webglcontextlost", lost);
    return () => { stopped = true; observer.disconnect(); node.removeEventListener("webglcontextlost", lost); engine.current?.dispose(); engine.current = null; };
  }, [staticMode]);
  useEffect(() => {
    let frame = 0, lastChapter = -1, lastBeat = -1;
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
      const chapter = passed("contact") ? 5 : passed("about") ? 4 : passed("work") ? 3 : staticMode ? (passed("how") ? 2 : passed("why") ? 1 : 0) : p < .15 ? 0 : p < .35 ? 1 : 2;
      if (chapter !== lastChapter) { lastChapter = chapter; setChapter(chapter); }
      const max = document.documentElement.scrollHeight - innerHeight;
      if (meter.current) meter.current.style.transform = `scaleX(${max ? clamp(scrollY / max) : 0})`;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update(); window.addEventListener("scroll", schedule, { passive: true }); window.addEventListener("resize", schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [staticMode]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const to = (id: string, smooth = false) => {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: smooth && !reduce() ? "smooth" : "instant" });
    target?.focus({ preventScroll: true });
  };
  const jump = (at: number) => {
    if (reduce() || !stage.current || !narrative.current) { setBeat(at < .45 ? 0 : at < .55 ? 1 : 2); return; }
    const r = narrative.current.getBoundingClientRect();
    window.scrollTo({ top: Math.ceil(scrollY + r.top + (r.height - stage.current.clientHeight) * (at / .685)), behavior: "smooth" });
  };
  const nav = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); to(id); };
  const syncAngle = () => {
    const s = input.current;
    if (readout.current) readout.current.textContent = `X ${Math.round(s.pitch)}° / Y ${Math.round(s.yaw)}°`;
    engine.current?.wake();
  };
  const preview = (guided: boolean) => {
    cancelAnimationFrame(raf.current);
    if (reduce()) { if (message.current) message.current.textContent = "There it is."; return; }
    const s = input.current, start = performance.now(), fromX = s.pitch, fromY = s.yaw;
    if (message.current) message.current.textContent = "";
    const tick = (now: number) => {
      if (s.progress >= .15) { if (message.current) message.current.textContent = ""; stage.current?.removeAttribute("data-preview"); return; }
      const align = guided ? clamp((now - start) / 300) : 1;
      if (guided) { const ease = 1 - (1 - align) ** 4; s.pitch = fromX + (6 - fromX) * ease; s.yaw = fromY * (1 - ease); syncAngle(); }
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
    syncAngle();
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
    if (!form.checkValidity() || !String(data.get("name")).trim() || !String(data.get("message")).trim()) {
      setFormStatus("error");
      (form.querySelector<HTMLElement>(":invalid") ?? form.querySelector<HTMLElement>(!String(data.get("name")).trim() ? "[name=name]" : "[name=message]"))?.focus();
      return;
    }
    if (!formEndpoint) { setFormStatus("unconfigured"); return; }
    setFormStatus("sending");
    try {
      const response = await fetch(formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Form submission failed");
      setFormStatus("success"); form.reset();
    } catch {
      setFormStatus("error");
    }
  };
  return <>
    <header className="topbar">
      <div className="shell header-inner">
        <a className="wordmark underline-link" href="#top" onClick={nav("top")}><span className="brand-icon" aria-hidden="true">↳</span> Khalid<span className="brand-period">.</span></a>
        {chapter === 0 ? <div className="availability label"><span />Available for [select projects]</div> : <nav className="mini-nav" aria-label="Portfolio sections">{[["work", "Work", 3], ["about", "About", 4], ["contact", "Contact", 5]].map(([id, text, active]) => <a key={id} href={`#${id}`} onClick={nav(String(id))} aria-current={chapter === active ? "location" : undefined} className="underline-link">{text}</a>)}</nav>}
        <div className="header-actions">
          <button className="theme-button" aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} onClick={() => {
            const next = theme === "dark" ? "light" : "dark";
            themeChosen.current = true;
            try { localStorage.setItem("khalid-theme", next); } catch { /* Session-only fallback */ }
            setTheme(next);
          }} {...magnetic}>{theme === "dark" ? <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/></svg> : <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M20 15.2A8.7 8.7 0 0 1 8.8 4 8.7 8.7 0 1 0 20 15.2Z"/></svg>}</button>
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
          <a className="point-link underline-link" ref={marker} href="#contact" onClick={nav("contact")} inert={!ready || staticMode}><span>Your point</span><span>Let’s talk ↗</span></a>
          <section className={`shell scene hero ${chapter === 0 ? "active" : ""}`} inert={!staticMode && chapter !== 0} aria-label="Introduction">
            <div className="hero-copy">
              <p className="label hero-label">{person.full} portfolio</p>
              <div className="hero-greeting"><figure className="hero-portrait">{isPlaceholder(person.photo) ? <span className="hero-portrait-placeholder">{person.photo}</span> : <img src={person.photo} alt="Khalid" />}</figure><p>Hi, I’m Khalid.</p></div>
              <h1 className="display"><span>Same</span><span>problem.</span><span>Different</span><span><em>angle.</em></span></h1>
              <p className="hero-deck"><strong>Full-stack developer.</strong> I turn messy problems into simple products.</p>
              <div className="flex flex-wrap gap-2.5"><a href="#work" onClick={nav("work")} className="btn primary" {...magnetic}>View my work <span aria-hidden="true">↗</span></a><button className="btn secondary" {...magnetic} onClick={() => preview(true)}>Find the angle <span aria-hidden="true">↻</span></button></div>
              <div className="hero-utility"><button className="underline-link" onClick={() => to("work")}>Skip the intro <span aria-hidden="true">↓</span></button><span ref={message} aria-live="polite" className="angle-message" /></div>
            </div>
            <div className="hero-foot label" aria-hidden="true"><span ref={readout}>X 0° / Y 0°</span></div>
          </section>
          <section id="why" className={`shell scene why ${chapter === 1 ? "active" : ""}`} inert={!staticMode && chapter !== 1}>
            <div className="paper-copy"><p className="label">Why</p><h2 className="display">Most problems aren’t hard. They’re just seen from the <em>wrong side.</em></h2><p>I don’t think problems are hard so much as badly framed. Change where you stand and the solution gets simpler, faster, and cheaper to build.</p></div>
          </section>
          <section id="how" className={`shell scene how ${chapter === 2 ? "active" : ""}`} inert={!staticMode && chapter !== 2}>
            <div className="how-head paper-copy"><p className="label">How</p><h2 className="display">Change the <em>question.</em></h2></div>
            <div className="beats">{beats.map((item, i) => <div key={item.name} className={`beat ${beat === i ? "current" : ""}`}><button type="button" aria-pressed={beat === i} onClick={() => jump(item.at)} {...magnetic}><span className="label">0{i+1}</span><strong>{item.name}</strong><span aria-hidden="true">↗</span></button><p>{item.copy}</p></div>)}</div>
          </section>
        </div>
      </div>
      <section id="work" tabIndex={-1} className="section-block shell">
        <p className="label">Selected work</p><h2 className="display section-title">Angles that <em>worked.</em></h2>
        <div className="project-track">{projects.map(project => <ProjectCard key={project.no} project={project} open={e => setStory({ project, source: e.currentTarget })}/>)}</div>
      </section>
      <Glow id="about" className="about-section">
        <div className="shell section-block about-layout">
          <figure className="about-photo">{isPlaceholder(person.photo) ? <><span className="label">{person.photo}</span><span className="label absolute bottom-4 left-4">4:5 / Portrait</span></> : <img src={person.photo} alt="Khalid" loading="lazy" />}</figure>
          <div><p className="label">About</p><h2 className="display section-title">The person behind the <em>turn.</em></h2><p className="body-copy">I’m Khalid, a full-stack developer who turns messy ideas into products that work. I care about the whole thing: how it’s built, how it feels, and whether it solves the right problem. Tell me what’s tangled.</p>
          <div className="facts label"><span>[BASED IN — CITY]</span><span>[EXPERIENCE — 00 YEARS]</span><span>[OFFLINE — YOUR THING]</span></div>
          <p className="mt-6"><strong>Tools I reach for:</strong> [TOOLS / STACK]</p><div className="training"><span className="label">Training</span><Resource value="[freeCodeCamp certificate link]">freeCodeCamp</Resource><Resource value="[Udacity program link]">Udacity</Resource></div></div>
        </div>
      </Glow>
      <section className="process-strip"><div className="shell process-inner"><h2 className="label">How we’d work together</h2><ol>{process.map(([title, text], i) => <li key={title}><span className="label">0{i+1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol></div></section>
      <Glow id="contact">
        <div className="shell section-block contact-layout">
          <div><p className="label">Your turn</p><h2 className="display section-title">Got a tangled one?<br />Show <em>me.</em></h2><p className="mb-2 body-copy">Start a conversation with Khalid.</p><Resource value={person.email} email>{person.email}</Resource><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2"><Resource value={person.cv} download className="btn secondary">Download CV ↓</Resource><Resource value={person.github}>GitHub ↗</Resource><Resource value={person.linkedin}>LinkedIn ↗</Resource></div></div>
          <form onSubmit={submit} noValidate className="contact-form" aria-busy={formStatus === "sending"} onInput={() => { if (formStatus !== "idle" && formStatus !== "sending") setFormStatus("idle"); }}>
            <label><span className="label">Your name</span><input required name="name" autoComplete="name" placeholder="[NAME]" /></label>
            <label><span className="label">Your email</span><input required type="email" name="email" autoComplete="email" placeholder="[EMAIL@ADDRESS.COM]" /></label>
            <label><span className="label">What’s tangled?</span><textarea required name="message" placeholder="[TELL ME ABOUT THE PROBLEM]" rows={3} /></label>
            <button type="submit" className="btn primary" disabled={formStatus === "sending"} {...magnetic}>{formStatus === "sending" ? "Sending…" : "Send it my way"} <span aria-hidden="true">↗</span></button>
            <p className="form-status" role="status" aria-live="polite">{formStatus === "success" ? "Thanks, your message has been sent. I’ll be in touch." : formStatus === "error" ? "Your message couldn’t be sent. Please try again later." : formStatus === "unconfigured" ? "The contact form isn’t configured yet, so your message wasn’t sent." : formStatus === "sending" ? "Sending your message…" : formEndpoint ? "Your message will be sent securely." : "The contact form isn’t configured yet."}</p>
          </form>
        </div>
      </Glow>
    </main>
    <footer><div className="shell footer-inner"><span className="label">© [YEAR] {person.full}</span><span>Same problem. Different angle.</span><a className="underline-link" href="#top" onClick={nav("top")}>Back to top ↑</a></div></footer>
    {story && <Story {...story} close={() => setStory(null)} />}
  </>;
}
