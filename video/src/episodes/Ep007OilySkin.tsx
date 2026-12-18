import React from "react";
import timelineJson from "../../public/007-oily-moisturiser/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { Cell } from "../characters";
import { GelJar, OilDrop, Toner } from "../characters/cast2";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const OS = 0.8;
const oilPose = (t: number) => {
  const p = popIn(t, E.oil_pop, 0.45);
  const blast = ramp(t, E.blast, 0.35) * (1 - ramp(t, E.shiny_back, 0.45, easeOutBack));
  const lean = ramp(t, L.like.start, 0.4) * (1 - ramp(t, L.like.end + 0.3, 0.4));
  const x = lerp(560, 470, blast) - 40 * lean;
  const y = lerp(SURFACE_Y - 128 * OS, 300, blast) + Math.sin(t * 3.6) * 5;
  return { x, y, fx: x, fy: y + 10 * OS, s: OS * p, rot: blast * Math.sin(t * 9) * 25 - lean * 14, show: p > 0.02 };
};
const TS = 0.68;
const pour = (t: number) => window_(t, E.spray - 0.2, E.blast + 0.6, 0.25);
const tonerPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.toner_in) / 0.55));
  const x = lerp(1300, 900, enter), y = SURFACE_Y + 6 + Math.sin(t * 3) * 4;
  const rot = -22 * pour(t);
  const th = (rot * Math.PI) / 180, h = 320 * TS;
  return { x, y, fx: x + h * Math.sin(th), fy: y - h * Math.cos(th), s: TS, rot };
};
const GS = 0.74;
const gelPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.gel_in) / 0.55));
  const x = lerp(-260, 250, enter), y = SURFACE_Y + 6 + Math.sin(t * 3.4) * 4;
  return { x, y, fx: x, fy: y - 150 * GS, s: GS, rot: lerp(-25, 0, enter), show: t > E.gel_in - 0.1 };
};
const dry = (t: number) => ramp(t, E.blast, 0.5) * (1 - ramp(t, E.apply + 0.3, 1.2));
const gelLayer = (t: number) => ramp(t, E.apply, 0.6);
const cellPos = [[205, 975], [375, 1010], [705, 1010], [875, 975]];

export const Ep007OilySkin: React.FC = () => {
  const actors: Actor[] = [
    ...cellPos.map(([cx, cy], i): Actor => ({
      id: `cell${i}`, voice: "cells",
      pose: (t) => { const x = cx + Math.sin(t * 38 + i) * 3 * dry(t), y = cy + Math.sin(t * 3 + i) * 5; return { x, y, fx: x, fy: y }; },
      base: { lid: 0.2, brow: -0.1, browLift: 0, smile: 0.4, pupil: 1 },
      keys: [[E.blast, { lid: 0.1, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.7 }], [E.apply + 0.5, { lid: 0.5, brow: -0.3, browLift: 2, smile: 0.7, pupil: 1 }],
        [L.soft.start, { lid: 0.75, brow: -0.4, smile: 0.9 }]],
      draw: (p, face, sq, t) => <Cell id={`cell${i}`} x={p.x} y={p.y} r={62} dry={dry(t)} panic={0.7 * dry(t)} squash={sq + boing(t, E.soft_ding, 0.1)}
        face={{ ...face, mouth: (face.mouth ?? 0) * (0.8 + 0.2 * Math.sin(i * 3)) }} />,
    })),
    {
      id: "oil", pose: oilPose, base: { lid: 0.45, brow: -0.2, browLift: 4, smile: 0.7, pupil: 1 },
      keys: [
        [E.toner_in, { lid: 0.1, brow: -0.6, browLift: 10, smile: 0.1, pupil: 0.9 }],
        [E.blast, { lid: 0, brow: -0.9, browLift: 14, smile: -0.5, pupil: 0.65 }],
        [L.whoa.end, { lid: 0.5, brow: 0.5, browLift: 0, smile: -0.4, pupil: 1 }],
        [E.shiny_back, { lid: 0.4, brow: -0.2, browLift: 4, smile: 0.6 }],
        [L.like.start, { lid: 0.5, brow: -0.4, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: 0.3, y: 0.2 },
      draw: (p, face, sq, t) => <OilDrop x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq + boing(t, E.oil_pop, 0.15) + boing(t, E.shiny_back + 0.3, 0.2)}
        shine={0.5 + 0.5 * Math.sin(t * 5)} face={face} />,
    },
    {
      id: "toner", pose: tonerPose, base: { lid: 0.15, brow: 0.6, browLift: 0, smile: 0.3, pupil: 1 },
      keys: [
        [L.hold.start, { lid: 0, brow: -0.5, browLift: 10, smile: -0.2, pupil: 0.85 }],
        [L.greasy.start, { lid: 0.2, brow: 0.6, browLift: 0, smile: -0.3, pupil: 1 }],
        [L.tooharsh.start, { lid: 0.35, brow: -0.7, browLift: 6, smile: -0.6 }],
      ],
      talkLook: { x: -0.5, y: 0.3 },
      draw: (p, face, sq, t) => <Toner x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq} face={face}
        wave={window_(t, E.toner_in, E.toner_in + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
    {
      id: "gel", pose: gelPose, base: { lid: 0.1, brow: -0.35, browLift: 6, smile: 0.85, pupil: 1 },
      keys: [[L.greasy.end, { lid: 0.3, brow: 0.1, browLift: 2, smile: 0.5 }], [E.apply, { lid: 0.1, brow: -0.35, browLift: 6, smile: 0.85 }]],
      talkLook: { x: 0.5, y: 0.3 },
      draw: (p, face, sq, t) => <GelJar x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} squash={sq + boing(t, E.gel_in + 0.5, 0.15)} face={face}
        wave={window_(t, L.hold.start, L.hold.start + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
  ];

  return (
    <Stage tl={tl} audio="007-oily-moisturiser/mix.wav" actors={actors}
      captionColors={{ oil: "#FFE066", toner: "#9FE2FF", gel: "#8FF0E4", cells: "#FFB8CC" }}
      restFocus={{ x: 560, y: 740, s: 1.04 }}
      background={() => <Background />}
      under={(t) => {
        const tp = tonerPose(t), pr = pour(t);
        const th = (tp.rot * Math.PI) / 180, h = 515 * TS;
        const nz = { x: tp.x + h * Math.sin(th), y: tp.y - h * Math.cos(th) };
        const d = dry(t), g = gelLayer(t);
        const blob = clamp((t - E.apply) / 0.45);
        return (
          <g>
            {pr > 0.05 && Array.from({ length: 14 }).map((_, i) => {
              const ph = ((t * 2.6 + i / 14) % 1);
              const x = lerp(nz.x, 560 + (i % 5) * 30 - 60, ph), y = lerp(nz.y, SURFACE_Y - 30, ph) - Math.sin(ph * Math.PI) * 60;
              return <circle key={i} cx={x} cy={y} r={9 + (i % 3) * 3} fill="#BFEFFF" stroke={OUTLINE} strokeWidth={4} opacity={pr * (1 - ph * 0.6)} />;
            })}
            {d > 0.02 && [120, 260, 400, 520, 660, 790, 930].map((x, i) => (
              <path key={i} d={`M ${x} ${SURFACE_Y - 2} l 26 -${16 + (i % 3) * 8} l 22 14 l 18 -10`} stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinejoin="round" opacity={d} />
            ))}
            {t > E.apply - 0.1 && blob < 1 && (
              <path transform={`translate(${lerp(235, 560, blob)} ${lerp(500, SURFACE_Y - 30, blob * blob)}) scale(${1 - 0.3 * blob})`}
                d="M -60 10 C -70 -30 -30 -50 0 -40 C 30 -60 70 -40 60 -10 C 80 10 60 40 30 34 C 0 46 -40 40 -60 10 Z" fill="#8FF0E4" stroke={OUTLINE} strokeWidth={7} />
            )}
            {g > 0.01 && (
              <g opacity={g}>
                <rect x={-20} y={SURFACE_Y - 30} width={1120} height={34} rx={17} fill="#8FF0E4" opacity={0.75} stroke={OUTLINE} strokeWidth={5} />
                {[150, 420, 700, 950].map((x, i) => <circle key={i} cx={x} cy={SURFACE_Y - 14 + Math.sin(t * 2 + i) * 3} r={7} fill="none" stroke="#fff" strokeWidth={3} />)}
              </g>
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "OILY SKIN RULES", titleSize: 76, footer: "Spots not clearing? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "WASH GENTLY 2X A DAY", at: E.rule1 },
          { good: true, text: "LIGHT, OIL-FREE CREAM", at: E.rule2 },
          { good: true, text: "NON-COMEDOGENIC", at: E.rule3 },
          { good: false, text: "STRIPPING YOUR SKIN", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <GelJar x={900} y={420 + y} s={0.56 * pop} rot={10} t={t} squash={1 + 0.05 * mouthAt(tl, frame, "gel") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.1, brow: -0.35, browLift: 6, smile: 0.85, pupil: 1, blink: blinkAt(frame, "gel"), mouth: mouthAt(tl, frame, "gel"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Toner x={x} y={1515} s={0.42} rot={-8} squash={1 + 0.06 * mouthAt(tl, frame, "toner")}
              face={{ lid: 0.4, brow: -0.6, browLift: 4, smile: -0.4, pupil: 1, blink: blinkAt(frame, "toner"), mouth: mouthAt(tl, frame, "toner"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
