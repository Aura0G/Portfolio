import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
export type StageInput = { progress: number; yaw: number; pitch: number; px: number; py: number; preview: number };

export function mountStaircase(canvas: HTMLCanvasElement, input: StageInput, marker: HTMLElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(41, 1, .1, 65);
  const fog = new T.Fog(new T.Color(), 10, 36);
  scene.fog = fog;
  const uTangle = { value: 1 };
  const uProject = { value: 0 };
  const ink = new T.Color(), accent = new T.Color();
  const material = new T.MeshBasicMaterial({ fog: true });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTangle = uTangle;
    shader.uniforms.uProject = uProject;
    shader.vertexShader = `uniform float uTangle;
      uniform float uProject;
      attribute float aPhase;
      vec3 drift(vec3 p, float s) {
        return vec3(sin(p.y*1.36+s)*cos(p.z*.78+s),
          sin(p.x*1.1+s)*cos(p.z*.74+s), cos(p.y*1.16+s)*sin(p.x*.84+s));
      }\n` + shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\ntransformed += uTangle * (drift(position, aPhase)*1.35 + drift(position*2.2, aPhase*.8)*.23);\ntransformed.y *= mix(1.0, 0.025, uProject);");
  };
  const mesh = new T.Mesh(new T.BufferGeometry(), material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const dot = new T.Mesh(new T.SphereGeometry(.095, 12, 8), new T.MeshBasicMaterial());
  scene.add(dot);
  const mobile = matchMedia("(width < 600px)");
  const pointOnHelix = (t: number, radius: number, phase = 0) =>
    new T.Vector3(radius * Math.cos(t * Math.PI * 4 + phase), (t - .5) * 9, radius * Math.sin(t * Math.PI * 4 + phase));
  function build() {
    const count = mobile.matches ? 12 : 24;
    const parts: T.BufferGeometry[] = [];
    const add = (part: T.BufferGeometry, phase: number) => {
      part.setAttribute("aPhase", new T.BufferAttribute(new Float32Array(part.attributes.position.count).fill(phase), 1));
      parts.push(part);
    };
    for (let i = 0; i < count; i++) {
      const phase = i * Math.PI * 2 / count;
      const radius = 1.18 + i / (count - 1) * 1.3;
      const path = new T.CatmullRomCurve3(Array.from({ length: 53 }, (_, n) => pointOnHelix(n / 52, radius, phase)));
      add(new T.TubeGeometry(path, mobile.matches ? 100 : 144, i % 6 === 0 ? .024 : .013, 4), phase);
    }
    for (let i = 0; i < 36; i++) {
      const t = i / 35, angle = t * Math.PI * 4;
      const step = new T.BoxGeometry(1.55, .043, .105, 6, 1, 1);
      step.rotateY(-angle);
      step.translate(1.72 * Math.cos(angle), (t - .5) * 9, 1.72 * Math.sin(angle));
      add(step, angle);
    }
    const geometry = mergeGeometries(parts);
    parts.forEach((part) => part.dispose());
    mesh.geometry.dispose();
    mesh.geometry = geometry;
  }
  build();
  const orbit = new T.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => {
    const t = i / 13, radius = 7.5 - t * 3, angle = .72 + t * 5.5;
    return new T.Vector3(Math.cos(angle) * radius, 10 - t * 20, Math.sin(angle) * radius);
  }));
  const axis = new T.Vector3(0, -14, .001), target = new T.Vector3(), vector = new T.Vector3();
  let visible = false, frame = 0, lastProgress = input.progress, disposed = false;
  function draw(time: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    lastProgress += (input.progress - lastProgress) * .08;
    if (Math.abs(input.progress - lastProgress) < .00035) lastProgress = input.progress;
    const p = lastProgress, hero = p < .15;
    const elapsed = hero && input.preview ? time - input.preview : -1;
    const preview = elapsed < 0 ? 0 : elapsed < 700 ? smooth(elapsed / 700) :
      elapsed < 1600 ? 1 : 1 - smooth((elapsed - 1600) / 700);
    const resolve = Math.max(smooth((p - .41) / .205), preview);
    const swing = smooth((p - .405) / .21);
    uTangle.value = 1 - resolve;
    uProject.value = Math.max(smooth((swing - .65) / .35), preview);
    material.color.copy(ink).lerp(accent, resolve);
    dot.material.color.copy(accent);
    dot.visible = resolve > .985 && swing > .98;
    orbit.getPoint(clamp(p / .615), camera.position);
    if (hero) {
      camera.position.applyAxisAngle(T.Object3D.DEFAULT_UP, (input.yaw + input.px * 3) * Math.PI / 180);
      camera.position.y += (input.pitch + input.py * 3) * .105;
      camera.position.lerp(vector.set(0, 14, .001), preview);
    }
    camera.position.lerp(axis, swing);
    target.set(0, 0, 0);
    camera.lookAt(target);
    const narrow = canvas.clientWidth < 720;
    const heroShift = 1 - smooth((p - .14) / .25);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.setViewOffset(w, h, narrow ? 0 : -w * .205 * heroShift, narrow ? h * .17 * heroShift : 0, w, h);
    renderer.render(scene, camera);
    marker.style.opacity = dot.visible ? "1" : "0";
    marker.inert = !dot.visible;
    if (lastProgress !== input.progress || (elapsed >= 0 && elapsed < 2300)) wake();
  }
  function wake() {
    if (!frame && visible && !document.hidden && !disposed) frame = requestAnimationFrame(draw);
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile.matches ? 1.25 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 600 ? 52 : 41;
    camera.updateProjectionMatrix();
    wake();
  }
  function theme() {
    const tokens = getComputedStyle(canvas);
    ink.set(tokens.getPropertyValue("--ink").trim());
    accent.set(tokens.getPropertyValue("--accent").trim());
    fog.color.set(tokens.getPropertyValue("--paper").trim());
    wake();
  }
  function rebuild() { build(); size(); }
  const resize = new ResizeObserver(size);
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
  intersection.observe(canvas);
  const observer = new MutationObserver(theme);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  mobile.addEventListener("change", rebuild);
  document.addEventListener("visibilitychange", wake);
  size(); theme();
  return {
    wake,
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect(); intersection.disconnect(); observer.disconnect();
      mobile.removeEventListener("change", rebuild);
      document.removeEventListener("visibilitychange", wake);
      mesh.geometry.dispose(); material.dispose();
      dot.geometry.dispose(); dot.material.dispose(); renderer.dispose();
    },
  };
}
