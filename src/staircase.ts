import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { motion } from "./motion";

export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
const smooth = (n: number) => { const t = clamp(n); return t * t * (3 - 2 * t); };
export type StageInput = { progress: number; yaw: number; pitch: number; px: number; py: number; preview: number; sceneTextHeight: number; intro: "off" | "hold" | "play"; introStart: number };

export function mountStaircase(canvas: HTMLCanvasElement, input: StageInput, marker: HTMLElement) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(41, 1, .1, 65);
  const fog = new T.Fog(new T.Color(), 8, 36);
  scene.fog = fog;
  const ink = new T.Color(), accent = new T.Color();
  const stepMaterial = new T.MeshBasicMaterial({ fog: true, transparent: true, depthWrite: false, opacity: .18 });
  const stepMesh = new T.Mesh(new T.BufferGeometry(), stepMaterial);
  stepMesh.frustumCulled = false;
  scene.add(stepMesh);
  const dot = new T.Mesh(new T.SphereGeometry(.095, 12, 8), new T.MeshBasicMaterial());
  scene.add(dot);
  dot.material.visible = false; // The HTML marker is the only visible dot; this mesh just anchors its position.
  const mobile = matchMedia("(width < 600px)");
  const canPoint = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let pointerEnabled = canPoint && !motion.isReduced();
  const pointOnHelix = (t: number, radius: number, phase = 0) =>
    new T.Vector3(radius * Math.cos(t * Math.PI * 4 + phase), (t - .5) * 9, radius * Math.sin(t * Math.PI * 4 + phase));

  type Rope = { positions: T.Vector3[]; previous: T.Vector3[]; tangleHome: T.Vector3[]; helixHome: T.Vector3[]; flat: number[]; geometry: LineGeometry; line: Line2 };
  let strands: Rope[] = [];
  let pointCount = mobile.matches ? 32 : 48;

  function tangleHome(strand: number, point: number) {
    const count = mobile.matches ? 6 : 10;
    const phase = strand * Math.PI * 2 / count;
    const seed = strand * 1.618 + 2.31;
    const t = point / (pointCount - 1);
    const angle = t * Math.PI * 5.5 + phase;
    const torus = t * Math.PI * 4 + seed;
    const radius = 1.45 + 0.48 * Math.cos(torus * 1.18 + phase);
    return new T.Vector3(
      radius * Math.cos(angle) + .34 * Math.sin(t * Math.PI * 7 + seed) + .18 * Math.sin(t * Math.PI * 15 + phase),
      (t - .5) * 9 + .72 * Math.sin(t * Math.PI * 5 + seed) + .22 * Math.cos(t * Math.PI * 11 + phase),
      radius * Math.sin(angle) + .34 * Math.cos(t * Math.PI * 7 + seed) + .18 * Math.cos(t * Math.PI * 13 + phase)
    );
  }

  function buildStrands() {
    strands.forEach(({ geometry, line }) => { scene.remove(line); line.geometry.dispose(); (line.material as LineMaterial).dispose(); geometry.dispose(); });
    strands = [];
    const strandCount = mobile.matches ? 6 : 10;
    for (let s = 0; s < strandCount; s++) {
      const positions: T.Vector3[] = [], previous: T.Vector3[] = [], tangle: T.Vector3[] = [], helix: T.Vector3[] = [];
      const phase = s * Math.PI * 2 / strandCount;
      const radius = 1.18 + s / (strandCount - 1) * 1.3;
      for (let p = 0; p < pointCount; p++) {
        const tHome = tangleHome(s, p);
        const hHome = pointOnHelix(p / (pointCount - 1), radius, phase);
        tangle.push(tHome);
        helix.push(hHome);
        positions.push(tHome.clone());
        previous.push(tHome.clone());
      }
      const geometry = new LineGeometry();
      const flat = Array<number>(pointCount * 3).fill(0);
      positions.forEach((position, p) => position.toArray(flat, p * 3));
      geometry.setPositions(flat);
      const material = new LineMaterial({ color: 0x17140f, linewidth: mobile.matches ? 1.2 : 1.35, transparent: true, opacity: .72, depthTest: true, worldUnits: false });
      material.resolution.set(canvas.clientWidth, canvas.clientHeight);
      const line = new Line2(geometry, material);
      line.frustumCulled = false;
      scene.add(line);
      strands.push({ positions, previous, tangleHome: tangle, helixHome: helix, flat, geometry, line });
    }
  }

  function buildSteps() {
    const parts: T.BufferGeometry[] = [];
    for (let i = 0; i < 24; i++) {
      const t = i / 23, angle = t * Math.PI * 4;
      const step = new T.BoxGeometry(1.25, .018, .06, 6, 1, 1);
      step.rotateY(-angle);
      step.translate(1.72 * Math.cos(angle), (t - .5) * 9, 1.72 * Math.sin(angle));
      parts.push(step);
    }
    const geometry = mergeGeometries(parts);
    parts.forEach(part => part.dispose());
    stepMesh.geometry.dispose();
    stepMesh.geometry = geometry;
  }

  buildSteps();
  buildStrands();
  const orbit = new T.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => {
    const t = i / 13, radius = 7.5 - t * 3, angle = .72 + t * 5.5;
    return new T.Vector3(Math.cos(angle) * radius, 10 - t * 20, Math.sin(angle) * radius);
  }));
  const axis = new T.Vector3(0, -14, .001), target = new T.Vector3(), vector = new T.Vector3();
  let visible = false, frame = 0, lastProgress = input.progress, disposed = false, sx = 0, sy = 0;
  let accumulator = 0, lastTime = performance.now(), slowFrames = 0, pointerTemporarilyOff = false;
  let simEnergy = 0, idle = true, degraded = false, goodStreak = 0, recoveries = 0;
  const frameTimes: number[] = [];

  function simulate(resolve: number, project: number, scrollVelocity: number) {
    const stiffness = .015 + resolve * .105;
    const turbulence = 1 - resolve;
    const gravity = .003 * turbulence;
    const pointerRadius = mobile.matches ? 2.4 : 3.2;
    let energy = 0;

    for (const rope of strands) {
      for (let p = 0; p < pointCount; p++) {
        const position = rope.positions[p], previous = rope.previous[p];
        const velocityX = (position.x - previous.x) * .985;
        const velocityY = (position.y - previous.y) * .985;
        const velocityZ = (position.z - previous.z) * .985;
        const home = rope.tangleHome[p].clone().lerp(rope.helixHome[p], smooth(resolve));
        let forceX = (home.x - position.x) * stiffness;
        let forceY = (home.y - position.y) * stiffness - gravity;
        let forceZ = (home.z - position.z) * stiffness;

        const seed = p * .19;
        forceX += Math.sin(position.y * 1.7 + seed + timeRef * .001) * .006 * turbulence;
        forceY += Math.cos(position.x * 1.4 + seed + timeRef * .0008) * .004 * turbulence;
        forceZ += Math.sin(position.x * 1.3 + position.y * .8 + seed + timeRef * .0006) * .006 * turbulence;

        if (p === 0 || p === pointCount - 1) {
          const impulse = clamp(Math.abs(scrollVelocity) * 18, 0, .12);
          forceY += impulse * (p === 0 ? 1 : -1);
        }

        if (pointerEnabled && heroRef && finePointer) {
          const pointerX = input.px * (mobile.matches ? 2.2 : 4.2);
          const pointerY = input.py * (mobile.matches ? 2.8 : 3.2);
          const dx = position.x - pointerX, dy = position.y - pointerY;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < pointerRadius) {
            const strength = (1 - distance / pointerRadius) * .018;
            forceX += dx * strength;
            forceY += dy * strength;
          }
        }

        previous.copy(position);
        position.x += velocityX + forceX;
        position.y += velocityY + forceY;
        position.z += velocityZ + forceZ;
        energy += (velocityX + forceX) ** 2 + (velocityY + forceY) ** 2 + (velocityZ + forceZ) ** 2;
      }

      for (let iteration = 0; iteration < 3; iteration++) {
        for (let p = 1; p < pointCount; p++) {
          const left = rope.positions[p - 1], right = rope.positions[p];
          const dx = right.x - left.x, dy = right.y - left.y, dz = right.z - left.z;
          const distance = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          const tangleLength = rope.tangleHome[p].distanceTo(rope.tangleHome[p - 1]);
          const helixLength = rope.helixHome[p].distanceTo(rope.helixHome[p - 1]);
          const target = T.MathUtils.lerp(tangleLength, helixLength, smooth(resolve));
          const correction = (distance - target) / distance * .5;
          const cx = dx * correction, cy = dy * correction, cz = dz * correction;
          left.x += cx; left.y += cy; left.z += cz;
          right.x -= cx; right.y -= cy; right.z -= cz;
        }
      }
    }
    simEnergy = energy / Math.max(1, strands.length * pointCount);
  }

  let timeRef = 0;
  let heroRef = true;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  function updateRopeLines(resolve: number, project: number) {
    for (const rope of strands) {
      for (let p = 0; p < pointCount; p++) {
        const position = rope.positions[p];
        const index = p * 3;
        rope.flat[index] = position.x;
        rope.flat[index + 1] = position.y * (1 - project * .975);
        rope.flat[index + 2] = position.z;
      }
      rope.geometry.setPositions(rope.flat);
      const material = rope.line.material as LineMaterial;
      material.opacity = .28 + resolve * .44;
      material.color.copy(ink).lerp(accent, resolve);
      material.needsUpdate = true;
    }
  }

  function draw(time: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const dtSmooth = Math.min((time - lastTime) / 1000, .05);
    lastProgress += (input.progress - lastProgress) * (1 - Math.exp(-dtSmooth * 5));
    sx += (input.px - sx) * (1 - Math.exp(-dtSmooth * 9));
    sy += (input.py - sy) * (1 - Math.exp(-dtSmooth * 9));
    if (Math.abs(input.progress - lastProgress) < .00035) lastProgress = input.progress;
    const p = lastProgress, hero = p < .15;
    const elapsed = hero && input.preview ? time - input.preview : -1;
    const preview = elapsed < 0 ? 0 : elapsed < 700 ? smooth(elapsed / 700) :
      elapsed < 1600 ? 1 : 1 - smooth((elapsed - 1600) / 700);
    // Start-gate continuity: the scene waits resolved (the ring you just formed), then unravels into the tangle as the page opens.
    let intro = 0;
    if (input.intro === "hold") intro = 1;
    else if (input.intro === "play") {
      const t = clamp((time - input.introStart - 150) / 2400);
      intro = 1 - smooth(t);
      if (t >= 1) input.intro = "off";
    }
    const resolve = Math.max(smooth((p - .41) / .205), preview, intro);
    const swing = smooth((p - .405) / .21);
    const project = Math.max(smooth((swing - .65) / .35), preview);
    stepMaterial.color.copy(ink).lerp(accent, resolve);
    stepMaterial.opacity = .18 + resolve * .72;
    dot.material.color.copy(accent);
    dot.visible = resolve > .985 && swing > .98;
    orbit.getPoint(clamp(p / .615), camera.position);
    if (hero) {
      camera.position.applyAxisAngle(T.Object3D.DEFAULT_UP, (input.yaw + sx * 3) * Math.PI / 180);
      camera.position.y += (input.pitch + sy * 3) * .105;
      camera.position.lerp(vector.set(0, 14, .001), preview);
    }
    camera.position.lerp(axis, swing);
    target.set(0, 0, 0);
    camera.lookAt(target);
    const narrow = canvas.clientWidth < 720;
    const compositionShift = 1 - smooth((p - .54) / .075);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const textHeight = Math.min(input.sceneTextHeight, h * .7);
    camera.setViewOffset(w, h, narrow ? 0 : -w * .2 * compositionShift, narrow ? textHeight * .5 : 0, w, h);
    heroRef = hero;
    timeRef = time;
    const frameStart = performance.now();
    const scrollVelocity = input.progress - p;
    const delta = Math.min((time - lastTime) / 1000, .05);
    lastTime = time;
    accumulator += delta;
    if (!motion.isReduced()) {
      while (accumulator >= 1 / 60) {
        simulate(resolve, project, scrollVelocity);
        accumulator -= 1 / 60;
      }
    } else {
      for (const rope of strands) {
        rope.positions.forEach((position, index) => {
          position.copy(rope.tangleHome[index].clone().lerp(rope.helixHome[index], smooth(resolve)));
          rope.previous[index].copy(position);
        });
      }
    }
    updateRopeLines(resolve, project);
    renderer.render(scene, camera);
    const frameCost = performance.now() - frameStart;
    frameTimes.push(frameCost);
    if (frameTimes.length > 30) frameTimes.shift();
    if (frameTimes.length === 30 && frameTimes.reduce((sum, value) => sum + value, 0) / 30 > 24 && pointCount > (mobile.matches ? 16 : 24) && !pointerTemporarilyOff) {
      pointerTemporarilyOff = true;
      pointerEnabled = false;
      pointCount = mobile.matches ? 16 : 24;
      degraded = true; goodStreak = 0;
      buildStrands();
    } else if (degraded && recoveries < 2 && frameCost < 9) {
      if (++goodStreak > 300) {
        degraded = false; pointerTemporarilyOff = false; recoveries++;
        pointerEnabled = canPoint && !motion.isReduced();
        pointCount = mobile.matches ? 32 : 48;
        frameTimes.length = 0;
        buildStrands();
      }
    } else goodStreak = 0;
    if (import.meta.env.DEV && frameTimes.length === 30) console.debug(`[staircase] sim frame ${frameCost.toFixed(2)}ms`);
    marker.style.opacity = dot.visible ? "1" : "0";
    marker.inert = !dot.visible;
    const settling = resolve < .985 || simEnergy > 1e-9 || input.intro === "play" || Math.abs(input.px - sx) > .002 || Math.abs(input.py - sy) > .002;
    if (settling || lastProgress !== input.progress || (elapsed >= 0 && elapsed < 2300)) wake();
    else idle = true;
  }
  function wake() {
    if (!frame && visible && !document.hidden && !disposed) {
      if (idle) { lastTime = performance.now(); accumulator = 0; idle = false; }
      frame = requestAnimationFrame(draw);
    }
  }
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile.matches ? 1.25 : 1.5));
    renderer.setSize(w, h, false);
    strands.forEach(({ line }) => (line.material as LineMaterial).resolution.set(w, h));
    camera.aspect = w / h;
    camera.fov = w < 600 ? 52 : 41;
    camera.zoom = w < 720 ? 1.3 : 1.12;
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
  function rebuild() { pointCount = mobile.matches ? 32 : 48; buildStrands(); buildSteps(); size(); }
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
      stepMesh.geometry.dispose(); stepMaterial.dispose();
      strands.forEach(({ geometry, line }) => { scene.remove(line); geometry.dispose(); (line.material as LineMaterial).dispose(); });
      dot.geometry.dispose(); dot.material.dispose(); renderer.dispose();
    },
  };
}
