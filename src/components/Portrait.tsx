import { person } from "../data/person";

// Until a real photo is set in src/data/person.ts, this on-brand drawing stands in: a head made of the same loops as the hero,
// with the "point" at its centre. It says "photo coming soon" so it is never mistaken for a real portrait.
const LOOPS = Array.from({ length: 16 }, (_, i) => ({ rotate: i * 11.25, ry: 52 + ((i * 37) % 30) }));

function Placeholder() {
  return <svg className="portrait-art" viewBox="0 0 400 500" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke">
    {LOOPS.map((loop, i) => <ellipse key={i} cx="200" cy="205" rx="84" ry={loop.ry} opacity={.22 + (i % 4) * .1} transform={`rotate(${loop.rotate} 200 205)`} />)}
    {[0, 1, 2, 3, 4].map(i => <path key={i} d={`M${64 + i * 16} 500 Q200 ${318 + i * 14} ${336 - i * 16} 500`} opacity={.55 - i * .08} />)}
    <circle cx="200" cy="205" r="6" fill="var(--accent)" stroke="none" />
  </svg>;
}

export function Portrait() {
  const photo: string = person.photo;
  return <figure className="portrait" data-placeholder={photo ? undefined : "true"}>
    <div className="portrait-frame">
      {photo
        ? <img src={photo} alt={`Portrait of ${person.full}`} width={800} height={1000} loading="lazy" decoding="async" />
        : <Placeholder />}
    </div>
    <figcaption className="label">{person.full}{photo ? "" : " · photo coming soon"}</figcaption>
  </figure>;
}
