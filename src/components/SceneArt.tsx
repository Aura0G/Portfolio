import { useMemo } from "react";

export type ArtKind = "tangle" | "loosen" | "stairs" | "turn" | "ring";
const W = 460, H = 510;

// One still picture per story step, used when motion is off: the same story as the 3D scene, frame by frame.
function strands(count: number, amp: number) {
  return Array.from({ length: count }, (_, i) => {
    const phase = i * .39;
    return Array.from({ length: 110 }, (_, n) => {
      const t = n / 109, a = t * Math.PI * 4.5 + phase;
      const r = 93 + (i / count) * 72 + 19 * amp * Math.sin(13 * t + phase * 4);
      const x = 230 + r * Math.cos(a) + 25 * amp * Math.sin(21 * t + phase);
      const y = 49 + t * 410 + r * .32 * Math.sin(a) + 23 * amp * Math.sin(t * 18 + phase * 2);
      return `${n ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  });
}

function stairs(tilt: number, span: number) {
  const steps = 18, turns = 3, outer = 125, inner = 58, mid = H / 2;
  const point = (t: number, radius: number) => {
    const a = t * turns * Math.PI * 2, y = mid + (t - .5) * 360 * span;
    return [230 + radius * Math.cos(a), y + radius * tilt * Math.sin(a)] as const;
  };
  const rail = (radius: number) => Array.from({ length: 90 }, (_, n) => { const [x, y] = point(n / 89, radius); return `${n ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
  const treads = Array.from({ length: steps }, (_, i) => { const t = i / (steps - 1), [x1, y1] = point(t, outer), [x2, y2] = point(t, inner); return { d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`, o: .3 + t * .5 }; });
  return { rails: [rail(outer), rail(inner)], treads };
}

export function SceneArt({ kind }: { kind: ArtKind }) {
  const curves = useMemo(() => kind === "tangle" ? strands(10, 1.15) : kind === "loosen" ? strands(10, .4) : [], [kind]);
  const stair = useMemo(() => kind === "stairs" ? stairs(.28, 1) : kind === "turn" ? stairs(.62, .55) : null, [kind]);
  return <svg className={`scene-art art-${kind}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" fill="none">
    {curves.length > 0 && <g stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke">{curves.map((d, i) => <path key={i} d={d} opacity={.25 + (i % 5) * .11} />)}</g>}
    {stair && <g stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke">
      {stair.rails.map((d, i) => <path key={i} d={d} opacity=".5" />)}
      {stair.treads.map((tread, i) => <path key={i} d={tread.d} opacity={tread.o} strokeWidth={i === stair.treads.length - 1 ? 3 : 1.25} stroke={i === stair.treads.length - 1 ? "var(--accent)" : "currentColor"} />)}
    </g>}
    {kind === "ring" && <g><circle cx="230" cy="255" r="140" stroke="var(--accent)" strokeWidth="3" /><circle cx="230" cy="255" r="6" fill="var(--accent)" /></g>}
  </svg>;
}
