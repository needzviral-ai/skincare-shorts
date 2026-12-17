import React from "react";
import { AbsoluteFill, Html5Audio, random, staticFile, useCurrentFrame } from "remotion";
import timelineJson from "../../public/002-hot-showers/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Captions } from "../kit/Captions";
import { Clipboard } from "../kit/Clipboard";
import { useCartoonFont } from "../kit/Fonts";
import {
  blinkAt, clamp, easeOutBack, lerp, lookAt, mouthAt, ramp, recentSpeaker, smoothed, Timeline, window_, OUTLINE,
} from "../kit/util";
import { Cell, Moisturiser, ShowerHead, Towel } from "../characters";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));
const FPS = tl.fps;

const COLORS: Record<string, string> = { shower: "#8FE3FF", cells: "#FFB8CC", towel: "#FFFFFF", moisturiser: "#FFE27A" };

type Mood = { lid: number; brow: number; browLift: number; smile: number; pupil: number };
const mood = (t: number, base: Mood, keys: [number, Partial<Mood>][]): Mood => {
  const m = { ...base };
  for (const [k, v] of keys) {
    const a = ramp(t, k, 0.2);
    (Object.keys(v) as (keyof Mood)[]).forEach((p) => { m[p] = lerp(m[p], v[p] as number, a); });
  }
  return m;
};

const PIPE = { x: 1140, y: 60 };
const showerState = (t: number) => {
  const enter = easeOutBack(clamp((t - E.shower_enter) / 0.6));
  const retreat = ramp(t, E.water_off, 0.6);
  const x = lerp(lerp(1350, 560, enter), 850, retreat);
  const y = lerp(lerp(-200, 330, enter), 250, retreat) + Math.sin(t * 3.5) * 8;
  const scale = lerp(1, 0.78, retreat);
  const heat = window_(t, E.water_on, E.water_off, 0.6);
  return { x, y, scale, heat, rot: lerp(0, 8, retreat) };
};
const towelState = (t: number) => {
  const enter = easeOutBack(clamp((t - E.towel_enter) / 0.6));
  const dive = ramp(t, E.towel_dive, 0.35);
  const back = ramp(t, E.towel_back, 0.5);
  const away = dive * (1 - back);
  const hx = lerp(-320, 240, enter), hy = 470 + Math.sin(t * 3) * 10;
  // pats: quick dips at each pat time
  let dip = 0;
  for (const p of [E.pat1, E.pat2, E.pat3]) dip = Math.max(dip, window_(t, p - 0.06, p + 0.08, 0.12));
  const x = lerp(hx, 540, away);
  const y = lerp(hy, 640 + 28 * dip, away);
  const squash = 1 - 0.14 * dip * away;
  return { x, y, squash, faceY: y - 50 * (squash) };
};
const moistState = (t: number) => {
  const enter = easeOutBack(clamp((t - E.moist_enter) / 0.6));
  const x = lerp(1350, 830, enter);
  const hop = t > E.cream - 0.35 ? Math.max(0, Math.sin(clamp((t - E.cream + 0.35) / 0.35) * Math.PI)) * 40 : 0;
  return { x, y: SURFACE_Y + 6 - hop, faceY: SURFACE_Y + 6 - hop - 135, visible: t > E.moist_enter - 0.05 };
};

const focusAt = (f: number) => {
  const t = f / FPS;
  if (t > E.clipboard - 0.2) return { x: 540, y: 960, s: 1 };
  const who = recentSpeaker(tl, f, 18);
  const z = 1.13;
  if (who === "shower") { const p = showerState(t); return { x: p.x, y: Math.max(p.y, 560), s: z }; }
  if (who === "cells") return { x: 540, y: 960, s: z };
  if (who === "towel") { const p = towelState(t); return { x: p.x, y: Math.max(p.faceY, 600), s: z }; }
  if (who === "moisturiser") { const p = moistState(t); return { x: p.x, y: p.faceY, s: z }; }
  return { x: 540, y: 760, s: 1.04 };
};

const OILS = [150, 290, 420, 660, 790, 930];

export const Ep002HotShowers: React.FC = () => {
  useCartoonFont();
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const cam = {
    x: smoothed(frame, (f) => focusAt(f).x, 16), y: smoothed(frame, (f) => focusAt(f).y, 16),
    s: smoothed(frame, (f) => focusAt(f).s, 16),
  };

  const sh = showerState(t);
  const tw = towelState(t);
  const ms = moistState(t);

  const who = recentSpeaker(tl, frame, 30);
  const target = who === "shower" ? { x: sh.x, y: sh.y } : who === "towel" ? { x: tw.x, y: tw.faceY }
    : who === "moisturiser" ? { x: ms.x, y: ms.faceY } : { x: 540, y: 990 };

  // ---------- Shower
  const shm = mood(t, { lid: 0.1, brow: -0.45, browLift: 10, smile: 0.8, pupil: 1 }, [
    [L.oils.start, { brow: -0.2, browLift: 6, smile: 0.5 }],
    [L.wet.start, { brow: 0.2, browLift: 2, lid: 0.3, smile: 0.6 }],
    [E.water_off, { brow: -0.7, browLift: 14, lid: 0, smile: -0.4, pupil: 0.8 }],
    [E.calm, { brow: -0.6, browLift: 6, lid: 0.4, smile: -0.3, pupil: 1 }],
    [E.shower_sulk, { brow: -0.8, browLift: 12, lid: 0.1, smile: -0.5 }],
  ]);
  const shLook = who === "shower" ? { x: -0.3, y: 0.5 } : lookAt(sh.x, sh.y, target.x, target.y);
  const shSquash = 1 + 0.06 * mouthAt(tl, frame, "shower") + 0.02 * Math.sin(t * 4.5)
    - (t > E.water_off ? 0.12 * Math.exp(-(t - E.water_off) * 6) * Math.cos((t - E.water_off) * 18) : 0);

  // ---------- Cells
  const dry = clamp(ramp(t, E.oil_wash, 0.8) * (1 - ramp(t, E.calm, 1.2)));
  const panic = clamp(ramp(t, E.crack - 0.1, 0.3) * (1 - ramp(t, E.pat2, 1.2)));
  const cm = mood(t, { lid: 0.15, brow: -0.1, browLift: 0, smile: 0.4, pupil: 1 }, [
    [L.cosy.start, { lid: 0.55, brow: -0.3, smile: 0.9 }],
    [E.oil_wash - 0.3, { lid: 0, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.65 }],
    [E.pat1, { lid: 0.3, brow: -0.4, browLift: 2, smile: 0.3, pupil: 1 }],
    [L.patpat.words[3]?.start ?? E.pat3, { lid: 0.5, brow: -0.3, smile: 0.7 }],
    [E.calm, { lid: 0.7, brow: -0.4, smile: 0.9 }],
  ]);
  const cellPos = [[205, 965], [375, 1005], [705, 1005], [875, 965]];
  const cellMouth = mouthAt(tl, frame, "cells");
  const dingBounce = t > E.soft_ding ? 0.12 * Math.exp(-(t - E.soft_ding) * 5) * Math.sin((t - E.soft_ding) * 22) : 0;
  let patHit = 0;
  for (const p of [E.pat1, E.pat2, E.pat3]) if (t > p) patHit = Math.max(patHit, 0.1 * Math.exp(-(t - p) * 9));

  // ---------- Towel
  const twm = mood(t, { lid: 0.5, brow: 0.1, browLift: 0, smile: -0.1, pupil: 1 }, [
    [L.pat.start, { lid: 0.6, brow: 0.3, smile: -0.25 }],
    [E.towel_dive, { lid: 0.2, brow: -0.2, browLift: 4, smile: 0.3 }],
    [E.towel_back, { lid: 0.55, brow: 0.15, browLift: 0, smile: 0.1 }],
  ]);
  const twLook = who === "towel" ? { x: 0.3, y: 0.3 } : lookAt(tw.x, tw.faceY, target.x, target.y);
  const twWave = window_(t, L.pat.start + 0.6, L.pat.end, 0.3) * (0.5 + 0.5 * Math.sin(t * 7));

  // ---------- Moisturiser
  const mm = mood(t, { lid: 0.2, brow: -0.25, browLift: 4, smile: 0.7, pupil: 1 }, []);
  const mLook = who === "moisturiser" ? { x: -0.3, y: 0.3 } : lookAt(ms.x, ms.faceY, target.x, target.y);
  const lidOpen = window_(t, E.cream - 0.4, E.calm + 0.5, 0.3);
  const mSquash = 1 + 0.05 * mouthAt(tl, frame, "moisturiser") + 0.02 * Math.sin(t * 4)
    - (t > E.cream ? 0.12 * Math.exp(-(t - E.cream) * 7) * Math.cos((t - E.cream) * 18) : 0);

  // ---------- water + steam
  const waterOn = t > E.water_on && t < E.water_off + 0.4;
  const waterFade = 1 - ramp(t, E.water_off, 0.3);
  const steam = clamp(ramp(t, E.steam - 0.4, 0.8) * (1 - ramp(t, E.water_off + 0.3, 1.5)));
  const cream = clamp((t - E.cream) / 0.9);
  const flakes = clamp(ramp(t, E.crack, 0.5) * (1 - ramp(t, E.pat1, 0.6)));
  const crackP = clamp((t - E.crack) / 0.4) * (1 - ramp(t, E.calm, 1.2));

  // ---------- clipboard scene
  const cb = clamp((t - E.clipboard) / 0.6);
  const cbY = lerp(1500, 0, easeOutBack(cb));
  const mini = easeOutBack(clamp((t - E.clipboard - 0.3) / 0.5));
  const shOut = easeOutBack(clamp((t - E.shower_sulk + 0.35) / 0.5));

  return (
    <AbsoluteFill style={{ backgroundColor: "#BFE7EF" }}>
      <Html5Audio src={staticFile("002-hot-showers/mix.wav")} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${cam.x} ${cam.y}) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          <Background redness={0.5 * dry * (1 - ramp(t, E.pat1, 1))} />
          {cellPos.map(([x, y], i) => (
            <Cell key={i} id={`cell${i}`} x={x + Math.sin(frame * 1.9 + i * 2) * 6 * panic} y={y + Math.sin(t * 3 + i) * 5 + Math.cos(frame * 2.3 + i) * 3 * panic}
              r={64} dry={dry} panic={panic} squash={1 + 0.06 * cellMouth * Math.sin(t * 20 + i) + dingBounce - patHit}
              face={{
                ...cm, blink: blinkAt(frame, `cell${i}`), mouth: cellMouth * (0.8 + 0.2 * Math.sin(i * 3)),
                ...(() => { const l = lookAt(x, y, target.x, target.y); return { lookX: l.x, lookY: l.y }; })(),
              }} />
          ))}
          {crackP > 0 && (
            <g stroke={OUTLINE} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={crackP}>
              <path d="M 380 818 l 20 18 l -14 22 l 22 20 M 700 818 l -18 20 l 16 18 l -20 26 M 220 818 l 10 26 M 860 818 l 14 24"
                strokeDasharray={400} strokeDashoffset={400 * (1 - clamp((t - E.crack) / 0.4))} />
            </g>
          )}
          {/* natural oils: glossy beads on the surface, washed away by the hot water */}
          {OILS.map((ox, i) => {
            const wash = ramp(t, E.oil_wash - 0.5 + i * 0.05, 1.0);
            const back = ramp(t, E.cream + 0.1, 0.8);
            const dir = ox < 540 ? -1 : 1;
            const x = ox + dir * 700 * wash * (1 - back);
            const op = back > 0 ? back : 1 - wash;
            if (op < 0.02) return null;
            return (
              <g key={i} transform={`translate(${x} ${SURFACE_Y - 22}) rotate(${dir * 200 * wash * (1 - back)})`} opacity={op}>
                <ellipse rx={26} ry={20} fill="#FFD54A" stroke={OUTLINE} strokeWidth={6} />
                <ellipse cx={-8} cy={-7} rx={8} ry={5} fill="#fff" opacity={0.8} />
              </g>
            );
          })}
          {/* flakes of dry skin */}
          {flakes > 0.02 && [260, 330, 480, 610, 750, 820].map((fx, i) => (
            <path key={i} d="M -18 0 L -6 -12 L 16 -8 L 20 4 L 2 10 Z" fill="#FBE3D2" stroke={OUTLINE} strokeWidth={4}
              transform={`translate(${fx} ${SURFACE_Y - 10 - 26 * flakes - 6 * Math.sin(t * 5 + i)}) rotate(${i * 40 + t * 30})`} opacity={flakes} />
          ))}
          {/* cream layer */}
          {cream > 0 && (
            <g opacity={0.92 * (1 - ramp(t, E.clipboard, 0.5))}>
              <rect x={830 - 900 * cream} y={SURFACE_Y - 22} width={1800 * cream} height={24} rx={12} fill="#FFFFFF" stroke="#D9CBE6" strokeWidth={4} />
              <rect x={830 - 860 * cream} y={SURFACE_Y - 16} width={1720 * cream} height={6} rx={3} fill="#fff" opacity={0.9} />
            </g>
          )}
          {/* water */}
          {waterOn && (
            <g opacity={waterFade}>
              {Array.from({ length: 16 }).map((_, i) => {
                const sx = sh.x + (i / 15 - 0.5) * 200, ex = sh.x + (i / 15 - 0.5) * 520;
                const top = sh.y + 120;
                const span = SURFACE_Y - 30 - top;
                const ph = ((t - E.water_on) * 2.2 + random(`d${i}`)) % 1;
                const ph2 = (ph + 0.5) % 1;
                return [ph, ph2].map((p, j) => {
                  const y = top + span * p, x = lerp(sx, ex, p);
                  return <path key={`${i}-${j}`} d={`M ${x} ${y - 30} q 10 22 0 36 q -10 -14 0 -36 Z`}
                    fill="#9FE0FF" stroke={OUTLINE} strokeWidth={4} opacity={Math.min(1, p * 6)} />;
                });
              })}
              {[300, 420, 540, 660, 780].map((x, i) => (
                <path key={i} d={`M ${x - 40} ${SURFACE_Y - 8} q 20 ${-30 - 10 * Math.sin(t * 20 + i)} 40 0 q 20 ${-30 - 10 * Math.cos(t * 18 + i)} 40 0`}
                  stroke="#7FD0F5" strokeWidth={8} fill="none" strokeLinecap="round" />
              ))}
            </g>
          )}
          {steam > 0.01 && [[130, 700], [330, 620], [930, 680], [760, 760], [90, 420], [980, 430]].map(([x, y], i) => {
            const rise = ((t * 0.25 + random(`s${i}`)) % 1);
            return (
              <g key={i} opacity={steam * 0.85 * (1 - rise * 0.7)} transform={`translate(${x + Math.sin(t + i) * 20} ${y - rise * 220})`}>
                <circle cx={-50} cy={10} r={50} fill="#FFFFFF" />
                <circle cx={10} cy={-20} r={62} fill="#FFFFFF" />
                <circle cx={60} cy={15} r={46} fill="#FFFFFF" />
              </g>
            );
          })}
          <ShowerHead x={sh.x} y={sh.y} pipeX={PIPE.x} pipeY={PIPE.y} scale={sh.scale} heat={sh.heat} rot={sh.rot} squash={shSquash}
            face={{ ...shm, blink: blinkAt(frame, "shower"), mouth: mouthAt(tl, frame, "shower"), lookX: shLook.x, lookY: shLook.y }} />
          {t > E.towel_enter - 0.05 && (
            <Towel x={tw.x} y={tw.y} squash={tw.squash} wave={twWave} rot={Math.sin(t * 2.6) * 3}
              face={{ ...twm, blink: blinkAt(frame, "towel"), mouth: mouthAt(tl, frame, "towel"), lookX: twLook.x, lookY: twLook.y }} />
          )}
          {ms.visible && (
            <Moisturiser x={ms.x} y={ms.y} squash={mSquash} lidOpen={lidOpen}
              face={{ ...mm, blink: blinkAt(frame, "moist"), mouth: mouthAt(tl, frame, "moisturiser"), lookX: mLook.x, lookY: mLook.y }} />
          )}
        </g>
        {cb > 0 && (
          <g>
            <rect x={0} y={0} width={1080} height={1920} fill="#1B1020" opacity={0.45 * cb} />
            <Clipboard t={t} y={cbY} title="SHOWER RULES" titleSize={84} footer="Still dry or itchy? Ask a pharmacist or GP."
              rules={[
                { good: false, text: "LONG HOT SHOWERS", at: E.rule1 },
                { good: true, text: "SHORT AND WARM", at: E.rule2 },
                { good: true, text: "PAT, DON'T RUB", at: E.rule3 },
                { good: true, text: "MOISTURISE AFTER", at: E.rule4 },
              ]} />
            {mini > 0 && (
              <Moisturiser x={900} y={420 + cbY} scale={0.5 * mini} squash={1 + 0.05 * mouthAt(tl, frame, "moisturiser") + 0.02 * Math.sin(t * 4)}
                face={{ ...mm, blink: blinkAt(frame, "moist"), mouth: mouthAt(tl, frame, "moisturiser"), lookX: -0.6, lookY: 0.5 }} />
            )}
            {shOut > 0 && (
              <ShowerHead x={lerp(1250, 975, shOut)} y={1470} scale={0.5} rot={-10}
                squash={1 + 0.06 * mouthAt(tl, frame, "shower")}
                face={{ ...shm, blink: blinkAt(frame, "shower"), mouth: mouthAt(tl, frame, "shower"), lookX: -0.6, lookY: -0.4 }} />
            )}
          </g>
        )}
      </svg>
      <Captions tl={tl} t={t} frame={frame} centerY={t >= E.clipboard ? 1450 : 1250} colors={COLORS} />
    </AbsoluteFill>
  );
};
