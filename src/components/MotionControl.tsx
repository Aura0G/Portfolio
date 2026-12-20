import type { MotionLevel, MotionOverride } from "../motion";

const OPTIONS: { value: MotionLevel; label: string; hint: string }[] = [
  { value: "full", label: "Full", hint: "Everything moves, including the 3D scene on its own." },
  { value: "calm", label: "Calm", hint: "The story moves only as you scroll. Nothing plays by itself." },
  { value: "static", label: "Off", hint: "Still pictures and no animation." },
];

type Props = { level: MotionLevel; osReduced: boolean; override: MotionOverride; onLevel: (level: MotionLevel) => void; onReset: () => void };

export function MotionControl({ level, osReduced, override, onLevel, onReset }: Props) {
  const current = OPTIONS.find(option => option.value === level) ?? OPTIONS[0];
  return <div className="motion-control" role="group" aria-label="Motion">
    <span className="motion-label">Motion</span>
    <div className="motion-options">
      {OPTIONS.map(option => <button key={option.value} type="button" className="motion-option" aria-pressed={level === option.value} onClick={() => onLevel(option.value)}>{option.label}</button>)}
    </div>
    <p className="motion-hint" aria-live="polite">
      {current.hint}{osReduced && override === null ? " Chosen because your device asks for less motion." : ""}
      {override !== null && <> <button type="button" className="underline-link" onClick={onReset}>Use device setting</button></>}
    </p>
  </div>;
}
