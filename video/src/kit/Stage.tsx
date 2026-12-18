import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { Clipboard, Rule } from "./Clipboard";
import { FaceProps } from "./Face";
import { useCartoonFont } from "./Fonts";
import { blinkAt, clamp, easeOutBack, lerp, lookAt, mouthAt, ramp, recentSpeaker, smoothed, Timeline } from "./util";

export type FaceIn = Omit<FaceProps, "id" | "lidColor">;
export type Mood = { lid: number; brow: number; browLift: number; smile: number; pupil: number };
export type MoodKeys = [number, Partial<Mood>][];

/** Blend through mood keyframes: each key fades in over 0.2 s from its time. */
export const mood = (t: number, base: Mood, keys: MoodKeys): Mood => {
  const m = { ...base };
  for (const [k, v] of keys) {
    const a = ramp(t, k, 0.2);
    (Object.keys(v) as (keyof Mood)[]).forEach((p) => { m[p] = lerp(m[p], v[p] as number, a); });
  }
  return m;
};

/** Where an actor is at time t. (fx, fy) = its face in world coordinates (camera + eye-lines use it). */
export type Pose = { x: number; y: number; fx: number; fy: number; s?: number; rot?: number; show?: boolean; squash?: number };

export type Actor = {
  id: string;                 // unique (blink seed)
  voice?: string;             // speaker id in the timeline (defaults to id)
  pose: (t: number) => Pose;
  base: Mood;
  keys?: MoodKeys;
  /** where the pupils point while this actor talks (else it looks at whoever is talking) */
  talkLook?: { x: number; y: number };
  draw: (p: Pose, face: FaceIn, squash: number, t: number, frame: number) => React.ReactNode;
};

export type StageProps = {
  tl: Timeline;
  audio: string;
  actors: Actor[];
  /** world layers: background(t) behind actors, fx(t) in front of actors (still inside the camera) */
  background: (t: number, frame: number) => React.ReactNode;
  under?: (t: number, frame: number) => React.ReactNode;
  over?: (t: number, frame: number) => React.ReactNode;
  clip: { at: number; title: string; footer: string; rules: Rule[]; titleSize?: number;
    /** narrator in the top-right corner of the clipboard, outro character peeking bottom-right */
    corner: (t: number, frame: number, y: number, pop: number) => React.ReactNode;
    peek?: { at: number; draw: (t: number, frame: number, x: number, pop: number) => React.ReactNode } };
  captionColors: Record<string, string>;
  captionY?: number;
  zoom?: number;
  restFocus?: { x: number; y: number; s: number };
  bg?: string;
};

/** Shared episode engine: camera push-in on the speaker, eye-lines, blinks, lip sync, idle bob, end clipboard. */
export const Stage: React.FC<StageProps> = ({ tl, audio, actors, background, under, over, clip, captionColors, captionY = 1250,
  zoom = 1.13, restFocus = { x: 540, y: 760, s: 1.04 }, bg = "#BFE7EF" }) => {
  useCartoonFont();
  const frame = useCurrentFrame();
  const FPS = tl.fps;
  const t = frame / FPS;
  const byVoice = (v: string | null) => actors.find((a) => (a.voice ?? a.id) === v && a.pose(t).show !== false);

  const focusAt = (f: number) => {
    const tt = f / FPS;
    if (tt > clip.at - 0.2) return { x: 540, y: 960, s: 1 };
    const who = recentSpeaker(tl, f, 18);
    const a = actors.find((x) => (x.voice ?? x.id) === who);
    if (!a) return restFocus;
    const p = a.pose(tt);
    return { x: clamp(p.fx, 470, 610), y: clamp(p.fy, 560, 1100), s: zoom };
  };
  const cam = { x: smoothed(frame, (f) => focusAt(f).x, 16), y: smoothed(frame, (f) => focusAt(f).y, 16), s: smoothed(frame, (f) => focusAt(f).s, 16) };

  const who = recentSpeaker(tl, frame, 30);
  const talker = byVoice(who);
  const target = talker ? talker.pose(t) : null;

  const actorNodes = actors.map((a, i) => {
    const p = a.pose(t);
    if (p.show === false) return null;
    const v = a.voice ?? a.id;
    const m = mood(t, a.base, a.keys ?? []);
    const talking = who === v;
    const look = talking ? (a.talkLook ?? { x: 0, y: 0.3 }) : target ? lookAt(p.fx, p.fy, target.fx, target.fy) : { x: 0, y: 0.3 };
    const mouth = mouthAt(tl, frame, v);
    const squash = (p.squash ?? 1) + 0.05 * mouth + 0.02 * Math.sin(t * 4.5 + i * 1.7);
    return <React.Fragment key={a.id}>{a.draw(p, { ...m, blink: blinkAt(frame, a.id), mouth, lookX: look.x, lookY: look.y }, squash, t, frame)}</React.Fragment>;
  });

  const cb = clamp((t - clip.at) / 0.6);
  const cbY = lerp(1500, 0, easeOutBack(cb));
  const pop = easeOutBack(clamp((t - clip.at - 0.3) / 0.5));
  const peekPop = clip.peek ? easeOutBack(clamp((t - clip.peek.at + 0.35) / 0.5)) : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <Html5Audio src={staticFile(audio)} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          {background(t, frame)}
          {under?.(t, frame)}
          {actorNodes}
          {over?.(t, frame)}
        </g>
        {cb > 0 && (
          <g>
            <rect x={0} y={0} width={1080} height={1920} fill="#1B1020" opacity={0.45 * cb} />
            <Clipboard t={t} y={cbY} title={clip.title} footer={clip.footer} rules={clip.rules} titleSize={clip.titleSize} />
            {pop > 0 && clip.corner(t, frame, cbY, pop)}
            {peekPop > 0 && clip.peek!.draw(t, frame, lerp(1250, 985, peekPop), peekPop)}
          </g>
        )}
      </svg>
      <Captions tl={tl} t={t} frame={frame} centerY={t >= clip.at ? 1450 : captionY} colors={captionColors} />
    </AbsoluteFill>
  );
};

/** Pop-in / pop-out helper: 0 before `inAt`, overshoots to 1 over `dur`, back to 0 after `outAt`. */
export const popIn = (t: number, inAt: number, dur = 0.45, outAt = 1e9, outDur = 0.4) =>
  easeOutBack(clamp((t - inAt) / dur)) * (1 - ramp(t, outAt, outDur));
/** Damped wobble after an impact at `at` (for squash). */
export const boing = (t: number, at: number, amt = 0.15, freq = 18, decay = 6) =>
  t > at ? amt * Math.exp(-(t - at) * decay) * Math.cos((t - at) * freq) : 0;
