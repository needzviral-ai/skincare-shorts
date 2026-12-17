import React from "react";
import { AbsoluteFill, Html5Audio, staticFile, useCurrentFrame } from "remotion";
import timelineJson from "../../public/001-toothpaste/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Captions } from "../kit/Captions";
import { Clipboard } from "../kit/Clipboard";
import { useCartoonFont } from "../kit/Fonts";
import {
  blinkAt, clamp, easeOutBack, lerp, lookAt, mouthAt, ramp, recentSpeaker, smoothed, Timeline, window_, OUTLINE,
} from "../kit/util";
import { Cell, Patch, Spot, Toothpaste } from "../characters";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));
const FPS = tl.fps;

type Mood = { lid: number; brow: number; browLift: number; smile: number; pupil: number };
/** Blend through mood keyframes: each key fades in over 0.2s from its time. */
const mood = (t: number, base: Mood, keys: [number, Partial<Mood>][]): Mood => {
  const m = { ...base };
  for (const [k, v] of keys) {
    const a = ramp(t, k, 0.2);
    (Object.keys(v) as (keyof Mood)[]).forEach((p) => { m[p] = lerp(m[p], v[p] as number, a); });
  }
  return m;
};

const TP_SCALE = 0.8;
const tpState = (t: number) => {
  const enter = easeOutBack(clamp((t - E.tp_enter) / 0.55));
  const sq = window_(t, E.squirt - 0.2, E.crack + 0.25, 0.4);
  const x = lerp(lerp(-260, 230, enter), 290, sq);
  const y = lerp(805, 700, sq) + Math.sin(t * 4) * 6;
  const tilt = lerp(0, -55, sq);
  return { x, y, tilt, faceX: x, faceY: y - 370 * TP_SCALE };
};
const patchState = (t: number) => {
  const enter = easeOutBack(clamp((t - E.patch_enter) / 0.6));
  const settle = ramp(t, E.patch_settle - 0.5, 0.5);
  const sink = ramp(t, E.shrink + 0.2, 0.6);
  const hx = lerp(1320, 790, enter), hy = lerp(260, 430, enter) + Math.sin(t * 3) * 10 * (1 - settle);
  const x = lerp(hx, 540, settle);
  const y = lerp(lerp(hy, 700, settle), 770, sink);
  const r = lerp(175, 212, settle);
  const faceY = lerp(0, -132, settle * (1 - sink));
  return { x, y, r, faceY, settle, rot: lerp(lerp(35, 0, enter) + Math.sin(t * 3.2) * 7, 0, settle), visible: t > E.patch_enter - 0.05 };
};
const spotSize = (t: number) => {
  const appear = easeOutBack(clamp((t - E.spot_pop) / 0.4));
  const grow = 0.3 * easeOutBack(clamp((t - E.grow) / 0.45));
  const calm = 0.12 * ramp(t, E.calm, 1.0);
  const leave = 1 - ramp(t, E.shrink, 0.6);
  return appear * (1 + grow - calm) * leave;
};

const focusAt = (f: number) => {
  const t = f / FPS;
  if (t > E.clipboard - 0.2) return { x: 540, y: 960, s: 1 };
  const who = recentSpeaker(tl, f, 18);
  const z = 1.13;
  if (who === "spot") return { x: 540, y: 720, s: z };
  if (who === "toothpaste") { const p = tpState(t); return { x: p.faceX, y: p.faceY, s: z }; }
  if (who === "cells") return { x: 540, y: 990, s: z };
  if (who === "patch") { const p = patchState(t); return { x: p.x, y: p.y + p.faceY, s: z }; }
  return { x: 540, y: 760, s: 1.04 };
};

export const Ep001Toothpaste: React.FC = () => {
  useCartoonFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // camera push-in on whoever is speaking (smoothed)
  const cam = {
    x: smoothed(frame, (f) => focusAt(f).x, 16), y: smoothed(frame, (f) => focusAt(f).y, 16),
    s: smoothed(frame, (f) => focusAt(f).s, 16),
  };

  const tp = tpState(t);
  const pt = patchState(t);
  const size = spotSize(t);
  const spotH = 180 * size;
  const spotFace = { x: 540, y: SURFACE_Y - spotH * 0.48 };
  const redness = clamp(ramp(t, E.crack - 0.2, 0.5) * (1 - ramp(t, E.calm, 1.4)));

  // who is talking -> where everyone looks
  const who = recentSpeaker(tl, frame, 30);
  const target = who === "toothpaste" ? { x: tp.faceX, y: tp.faceY } : who === "patch" ? { x: pt.x, y: pt.y + pt.faceY }
    : who === "cells" ? { x: 540, y: 990 } : spotFace;

  // ---------- Spot
  const sm = mood(t, { lid: 0.45, brow: 0.1, browLift: 0, smile: 0.15, pupil: 1 }, [
    [L.tp_enter.start, { brow: 0.35, smile: -0.1 }],
    [E.squirt, { lid: 0.85, brow: 0.7, smile: -0.6 }],
    [L.ow.start, { lid: 0.55, brow: 0.5, smile: -0.4 }],
    [L.irritated.start, { lid: 0.4, brow: 0.6, smile: -0.3 }],
    [E.grow, { lid: 0, brow: -0.6, browLift: 10, pupil: 0.75, smile: -0.5 }],
    [E.patch_settle, { lid: 0.3, brow: -0.2, browLift: 4, pupil: 1, smile: 0 }],
    [L.cosy.start, { lid: 0.6, brow: -0.3, smile: 0.6 }],
    [L.leaving.start, { lid: 0.5, brow: 0.35, smile: -0.25 }],
  ]);
  const spotLook = who === "spot" ? { x: 0, y: 0.3 } : lookAt(spotFace.x, spotFace.y, target.x, target.y);
  const spotSquash = 1 + 0.03 * Math.sin(t * 5) + 0.05 * mouthAt(tl, frame, "spot")
    - (t > E.splat ? 0.2 * Math.exp(-(t - E.splat) * 7) : 0) - (t > E.grow ? 0.15 * Math.exp(-(t - E.grow) * 6) * Math.cos((t - E.grow) * 20) : 0);

  // ---------- Toothpaste
  const tm = mood(t, { lid: 0.1, brow: -0.45, browLift: 10, smile: 0.8, pupil: 1 }, [
    [E.squirt - 0.2, { brow: 0.6, browLift: 0, lid: 0.25, smile: 0.5 }],
    [L.ow.start, { brow: -0.3, browLift: 8, lid: 0, smile: 0.6 }],
    [E.grow, { brow: -0.7, browLift: 14, lid: 0, smile: -0.4, pupil: 0.8 }],
    [E.calm, { brow: -0.6, browLift: 6, lid: 0.35, smile: -0.3, pupil: 1 }],
    [E.tp_sulk, { brow: -0.8, browLift: 0, lid: 0.5, smile: -0.7 }],
  ]);
  const tpLook = who === "toothpaste" ? { x: 0.5, y: 0.2 } : lookAt(tp.faceX, tp.faceY, target.x, target.y);
  const wave = window_(t, L.tp_enter.start, L.tp_enter.start + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16));
  const tpSquash = 1 + 0.06 * mouthAt(tl, frame, "toothpaste") - 0.12 * window_(t, E.squirt, E.splat + 0.1, 0.15)
    + 0.02 * Math.sin(t * 4.5);

  // ---------- Cells
  const panic = clamp(ramp(t, E.crack - 0.15, 0.3) * (1 - ramp(t, E.calm + 0.3, 1.0)));
  const cm = mood(t, { lid: 0.15, brow: -0.1, browLift: 0, smile: 0.4, pupil: 1 }, [
    [E.crack - 0.15, { lid: 0, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.65 }],
    [E.calm + 0.3, { lid: 0.5, brow: -0.3, browLift: 2, smile: 0.7, pupil: 1 }],
    [L.better.start, { lid: 0.7, brow: -0.4, smile: 0.9 }],
  ]);
  const cellPos = [[205, 965], [375, 1005], [705, 1005], [875, 965]];
  const cellMouth = mouthAt(tl, frame, "cells");
  const dingBounce = t > E.better_ding ? 0.12 * Math.exp(-(t - E.better_ding) * 5) * Math.sin((t - E.better_ding) * 22) : 0;

  // ---------- Patch
  const pm = mood(t, { lid: 0.2, brow: -0.25, browLift: 4, smile: 0.7, pupil: 1 }, []);
  const patchLook = who === "patch" ? { x: -0.2, y: 0.3 } : lookAt(pt.x, pt.y + pt.faceY, target.x, target.y);
  const patchSquash = (t > E.patch_settle ? 1 - 0.16 * Math.exp(-(t - E.patch_settle) * 7) * Math.cos((t - E.patch_settle) * 18) : 1)
    + 0.04 * mouthAt(tl, frame, "patch");

  // ---------- paste stream + blob
  const k = TP_SCALE, th = (tp.tilt * Math.PI) / 180;
  const nozzle = { x: tp.x - 280 * k * Math.sin(th), y: tp.y - 280 * k + 280 * k * Math.cos(th) };
  const spotTop = { x: 540, y: SURFACE_Y - spotH * 0.96 };
  const shoot = clamp((t - E.squirt) / 0.35), retract = clamp((t - E.splat - 0.05) / 0.3);
  const s0 = { x: lerp(nozzle.x, spotTop.x, retract), y: lerp(nozzle.y, spotTop.y, retract) };
  const s1 = { x: lerp(nozzle.x, spotTop.x, shoot), y: lerp(nozzle.y, spotTop.y, shoot) };
  const blobIn = easeOutBack(clamp((t - E.splat) / 0.3));
  const blobOff = ramp(t, E.patch_enter + 0.2, 0.5);

  // ---------- cracks
  const crackP = clamp((t - E.crack) / 0.4) * (1 - ramp(t, E.calm, 1.2));

  // ---------- clipboard scene
  const cb = clamp((t - E.clipboard) / 0.6);
  const cbY = lerp(1500, 0, easeOutBack(cb));
  const mini = easeOutBack(clamp((t - E.clipboard - 0.3) / 0.5));
  const tpOut = easeOutBack(clamp((t - E.tp_sulk + 0.35) / 0.5));

  return (
    <AbsoluteFill style={{ backgroundColor: "#BFE7EF" }}>
      <Html5Audio src={staticFile("001-toothpaste/mix.wav")} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          <Background redness={redness} />
          {cellPos.map(([x, y], i) => (
            <Cell key={i} id={`cell${i}`} x={x + Math.sin(frame * 1.9 + i * 2) * 6 * panic} y={y + Math.sin(t * 3 + i) * 5 + Math.cos(frame * 2.3 + i) * 3 * panic}
              r={64} dry={panic} panic={panic} squash={1 + 0.06 * cellMouth * Math.sin(t * 20 + i) + dingBounce}
              face={{
                ...cm, blink: blinkAt(frame, `cell${i}`), mouth: cellMouth * (0.8 + 0.2 * Math.sin(i * 3)),
                ...(() => { const l = lookAt(x, y, target.x, target.y); return { lookX: l.x, lookY: l.y }; })(),
              }} />
          ))}
          {crackP > 0 && (
            <g stroke={OUTLINE} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crackP}>
              <path d="M 380 818 l 20 18 l -14 22 l 22 20 M 700 818 l -18 20 l 16 18 l -20 26 M 300 818 l 10 26 M 780 818 l 14 24"
                strokeDasharray={400} strokeDashoffset={400 * (1 - clamp((t - E.crack) / 0.4))} />
            </g>
          )}
          {size > 0.01 && (
            <Spot x={540} y={SURFACE_Y} size={size} squash={spotSquash}
              face={{ ...sm, blink: blinkAt(frame, "spot"), mouth: mouthAt(tl, frame, "spot"), lookX: spotLook.x, lookY: spotLook.y }} />
          )}
          {t > E.squirt && t < E.splat + 0.4 && (
            <g strokeLinecap="round" fill="none">
              <line x1={s0.x} y1={s0.y} x2={s1.x} y2={s1.y} stroke={OUTLINE} strokeWidth={34} />
              <line x1={s0.x} y1={s0.y} x2={s1.x} y2={s1.y} stroke="#FFFFFF" strokeWidth={22} />
              <line x1={s0.x} y1={s0.y} x2={s1.x} y2={s1.y} stroke="#3FC7B0" strokeWidth={7} />
            </g>
          )}
          {t > E.splat && blobOff < 1 && size > 0.05 && (
            <g transform={`translate(${spotTop.x - 420 * blobOff} ${spotTop.y - 260 * blobOff + 600 * blobOff * blobOff}) rotate(${-200 * blobOff}) scale(${blobIn * (1 - 0.4 * blobOff)})`} opacity={1 - blobOff}>
              <path d="M -70 10 C -80 -30 -40 -50 -10 -40 C 10 -70 60 -50 55 -20 C 90 -10 80 30 50 30 C 20 45 -40 45 -70 10 Z" fill="#fff" stroke={OUTLINE} strokeWidth={8} />
              <path d="M -40 5 C -10 -15 20 -5 40 -10" stroke="#3FC7B0" strokeWidth={10} strokeLinecap="round" fill="none" />
            </g>
          )}
          <Toothpaste x={tp.x} y={tp.y} tilt={tp.tilt} scale={TP_SCALE} squash={tpSquash} wave={wave}
            face={{ ...tm, blink: blinkAt(frame, "tp"), mouth: mouthAt(tl, frame, "toothpaste"), lookX: tpLook.x, lookY: tpLook.y }} />
          {pt.visible && (
            <Patch x={pt.x} y={pt.y} r={pt.r} rot={pt.rot} squash={patchSquash} opacity={lerp(0.95, 0.6, pt.settle)} faceY={pt.faceY}
              face={{ ...pm, blink: blinkAt(frame, "patch"), mouth: mouthAt(tl, frame, "patch"), lookX: patchLook.x, lookY: patchLook.y }} />
          )}
        </g>
        {cb > 0 && (
          <g>
            <rect x={0} y={0} width={1080} height={1920} fill="#1B1020" opacity={0.45 * cb} />
            <Clipboard t={t} y={cbY} title="SPOT RULES" footer="Not clearing up? Ask a pharmacist or GP."
              rules={[
                { good: false, text: "TOOTHPASTE ON SPOTS", at: E.rule1 },
                { good: true, text: "WASH GENTLY 2X A DAY", at: E.rule2 },
                { good: true, text: "USE A SPOT PATCH", at: E.rule3 },
                { good: false, text: "POPPING IT", at: E.rule4 },
              ]} />
            {mini > 0 && (
              <Patch x={890} y={330 + cbY} r={105 * mini} rot={12} squash={1 + 0.05 * mouthAt(tl, frame, "patch") + 0.02 * Math.sin(t * 4)}
                face={{ ...pm, s: 0.5 * mini, blink: blinkAt(frame, "patch"), mouth: mouthAt(tl, frame, "patch"), lookX: -0.6, lookY: 0.5 }} />
            )}
            {tpOut > 0 && (
              <Toothpaste x={lerp(1250, 985, tpOut)} y={1500} tilt={-8} scale={0.5} squash={1 + 0.06 * mouthAt(tl, frame, "toothpaste")}
                face={{ ...tm, blink: blinkAt(frame, "tp"), mouth: mouthAt(tl, frame, "toothpaste"), lookX: -0.6, lookY: -0.4 }} />
            )}
          </g>
        )}
      </svg>
      <Captions tl={tl} t={t} frame={frame} centerY={t >= E.clipboard ? 1450 : 1250} />
    </AbsoluteFill>
  );
};
