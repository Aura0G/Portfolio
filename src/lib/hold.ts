// Hold-to-start progress: fills in HOLD_MS while pressed, drains in RELEASE_MS when let go.
export const HOLD_MS = 1000;
export const RELEASE_MS = 450;
export function holdStep(progress: number, holding: boolean, dt: number) {
  return holding ? Math.min(1, progress + dt / HOLD_MS) : Math.max(0, progress - dt / RELEASE_MS);
}
/** Maps the page chapter (0 intro, 1-2 approach, 3 work, 4 about, 5 contact) to a rail tick. */
export function chapterToTick(chapter: number) {
  return chapter <= 0 ? 0 : chapter <= 2 ? 1 : chapter - 1;
}
