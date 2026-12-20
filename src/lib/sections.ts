/**
 * Which rail section is active.
 * tops[i] is the viewport-top of section i's element (null for the two scene-driven entries 0 and 1).
 * A section is "reached" once its top passes `line`; at the very bottom of the page the last one always wins.
 */
export function pickActive(tops: (number | null)[], line: number, narrativeChapter: number, atBottom: boolean) {
  let active = narrativeChapter === 0 ? 0 : 1;
  tops.forEach((top, index) => { if (index >= 2 && top !== null && top <= line) active = index; });
  return atBottom ? tops.length - 1 : active;
}
