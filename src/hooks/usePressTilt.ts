import { useRef, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
import { motion } from "../motion";

type TiltValues = { rx: number; ry: number; lift: number; dz: number; scale: number; px: number; py: number };
type PressTiltHandlers<T extends HTMLElement> = {
  onPointerMove: (event: PointerEvent<T>) => void;
  onPointerDown: (event: PointerEvent<T>) => void;
  onPointerUp: (event: PointerEvent<T>) => void;
  onPointerLeave: (event: PointerEvent<T>) => void;
  onPointerCancel: (event: PointerEvent<T>) => void;
  onKeyDown: (event: KeyboardEvent<T>) => void;
  onKeyUp: (event: KeyboardEvent<T>) => void;
  onBlur: (event: FocusEvent<T>) => void;
};

const resting: TiltValues = { rx: 0, ry: 0, lift: 0, dz: 0, scale: 1, px: 50, py: 50 };
const clamp = (value: number) => Math.max(-1, Math.min(1, value));
const reducedMotion = () => motion.isReduced();
// Small tiles need much stronger angles than large cards to read as a dent.
const strengths = {
  card: { hoverTilt: 3.5, hoverLift: 3, press: 8, dz: -10, scale: .985 },
  tile: { hoverTilt: 7, hoverLift: 3, press: 16, dz: -12, scale: .94 },
};
const finePointer = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

export function usePressTilt<T extends HTMLElement>(kind: keyof typeof strengths = "card"): PressTiltHandlers<T> {
  const strength = strengths[kind];
  const current = useRef<TiltValues>({ ...resting });
  const target = useRef<TiltValues>({ ...resting });
  const frame = useRef(0);
  const releaseTimer = useRef(0);

  const apply = (element: T, values: TiltValues) => {
    element.style.setProperty("--rx", `${values.rx.toFixed(2)}deg`);
    element.style.setProperty("--ry", `${values.ry.toFixed(2)}deg`);
    element.style.setProperty("--lift", `${values.lift.toFixed(2)}px`);
    element.style.setProperty("--dz", `${values.dz.toFixed(2)}px`);
    element.style.setProperty("--s", values.scale.toFixed(3));
    element.style.setProperty("--px", `${values.px.toFixed(1)}%`);
    element.style.setProperty("--py", `${values.py.toFixed(1)}%`);
  };

  const animate = (element: T) => {
    if (frame.current) return;
    const tick = () => {
      let distance = 0;
      for (const key of ["rx", "ry", "lift", "dz", "scale"] as const) {
        const delta = target.current[key] - current.current[key];
        current.current[key] += delta * .24;
        distance = Math.max(distance, Math.abs(delta));
      }
      current.current.px = target.current.px;
      current.current.py = target.current.py;
      apply(element, current.current);
      if (distance > .025) frame.current = requestAnimationFrame(tick);
      else {
        current.current = { ...target.current };
        apply(element, current.current);
        frame.current = 0;
      }
    };
    frame.current = requestAnimationFrame(tick);
  };

  const clearRelease = () => {
    if (releaseTimer.current) window.clearTimeout(releaseTimer.current);
    releaseTimer.current = 0;
  };

  const press = (element: T, nx: number, ny: number) => {
    if (reducedMotion()) return;
    clearRelease();
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    delete element.dataset.tilting;
    delete element.dataset.releasing;
    element.dataset.interacting = "true";
    element.dataset.pressed = "true";
    element.style.willChange = "transform";
    target.current = { rx: -ny * strength.press, ry: nx * strength.press, lift: 0, dz: strength.dz, scale: strength.scale, px: (nx + 1) * 50, py: (ny + 1) * 50 };
    apply(element, target.current);
    current.current = { ...target.current };
  };

  const pressAt = (event: PointerEvent<T>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    press(event.currentTarget, clamp((event.clientX - rect.left) / rect.width * 2 - 1), clamp((event.clientY - rect.top) / rect.height * 2 - 1));
  };

  const release = (element: T) => {
    if (reducedMotion() || !element.dataset.interacting) return;
    clearRelease();
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    delete element.dataset.pressed;
    delete element.dataset.tilting;
    element.dataset.releasing = "true";
    target.current = { ...resting };
    current.current = { ...resting };
    apply(element, resting);
    releaseTimer.current = window.setTimeout(() => {
      delete element.dataset.releasing;
      delete element.dataset.interacting;
      element.style.willChange = "auto";
      releaseTimer.current = 0;
    }, 420);
  };

  return {
    onPointerMove(event) {
      if (reducedMotion()) return;
      const element = event.currentTarget;
      if (element.dataset.pressed) {
        pressAt(event);
        return;
      }
      if (event.pointerType !== "mouse" || !finePointer()) return;
      const rect = element.getBoundingClientRect();
      const nx = clamp((event.clientX - rect.left) / rect.width * 2 - 1);
      const ny = clamp((event.clientY - rect.top) / rect.height * 2 - 1);
      clearRelease();
      delete element.dataset.releasing;
      element.dataset.interacting = "true";
      element.dataset.tilting = "true";
      element.style.willChange = "transform";
      target.current = { rx: ny * strength.hoverTilt, ry: -nx * strength.hoverTilt, lift: -strength.hoverLift, dz: 0, scale: 1, px: (nx + 1) * 50, py: (ny + 1) * 50 };
      animate(element);
    },
    onPointerDown(event) {
      pressAt(event);
    },
    onPointerUp(event) {
      release(event.currentTarget);
    },
    onPointerLeave(event) {
      release(event.currentTarget);
    },
    onPointerCancel(event) {
      release(event.currentTarget);
    },
    onKeyDown(event) {
      if ((event.key === "Enter" || event.key === " ") && !event.repeat) press(event.currentTarget, 0, 0);
    },
    onKeyUp(event) {
      if (event.key === "Enter" || event.key === " ") release(event.currentTarget);
    },
    onBlur(event) {
      if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget as Node)) release(event.currentTarget);
    },
  };
}
