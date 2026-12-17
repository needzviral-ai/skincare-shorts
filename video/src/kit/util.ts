import { random } from "remotion";

export type Word = { w: string; start: number; end: number };
export type Line = { i: number; id: string; char: string; text: string; start: number; end: number; words: Word[] };
export type Timeline = {
  fps: number; durationInFrames: number; duration: number; lines: Line[];
  events: Record<string, number>; speaker: (string | null)[]; mouth: number[];
};

export const OUTLINE = "#2B1B1E";
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOutBack = (x: number) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0 before t0, eased to 1 over dur seconds. */
export const ramp = (t: number, t0: number, dur: number, fn = easeInOut) => fn(clamp((t - t0) / dur));
/** 1 inside [a,b] with soft edges of `soft` seconds. */
export const window_ = (t: number, a: number, b: number, soft = 0.25) => ramp(t, a - soft / 2, soft) * (1 - ramp(t, b - soft / 2, soft));

export const mouthAt = (tl: Timeline, frame: number, char: string) => {
  const m = (f: number) => (tl.speaker[f] === char ? tl.mouth[f] ?? 0 : 0);
  return clamp(0.6 * m(frame) + 0.4 * m(Math.max(0, frame - 1)));
};
export const speakingNow = (tl: Timeline, frame: number, char: string) => tl.speaker[frame] === char;

/** Deterministic blink 0..1 for a character. */
export const blinkAt = (frame: number, seed: string) => {
  const period = 75 + Math.floor(random(seed) * 70);
  const phase = (frame + Math.floor(random(seed + "p") * period)) % period;
  return phase < 6 ? 1 - Math.abs(phase - 3) / 3 : 0;
};

/** Average of fn over the previous `win` frames: cheap deterministic smoothing. */
export const smoothed = (frame: number, fn: (f: number) => number, win = 14) => {
  let s = 0, n = 0;
  for (let f = frame - win; f <= frame; f++) { s += fn(Math.max(0, f)); n++; }
  return s / n;
};

/** Normalised look vector from a face toward a point. */
export const lookAt = (fx: number, fy: number, tx: number, ty: number) => {
  const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
};

/** Last speaker at or before frame (within `back` frames). */
export const recentSpeaker = (tl: Timeline, frame: number, back = 20) => {
  for (let f = frame; f >= Math.max(0, frame - back); f--) if (tl.speaker[f]) return tl.speaker[f] as string;
  return null;
};
