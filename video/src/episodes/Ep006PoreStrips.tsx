import React from "react";
import timelineJson from "../../public/006-pore-strips/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { Cell } from "../characters";
import { Dropper, Filament, Strip } from "../characters/cast2";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const PORE_X = 540, FIL_Y = 1062, FS = 0.85;
const pulled = (t: number) => window_(t, E.rip - 0.25, E.rip + 0.05, 0.1);          // filament stretched by the strip
const gone = (t: number) => ramp(t, E.rip, 0.15) * (1 - ramp(t, L.normal.start, 1.2)); // filament shortened after the rip
const filPose = (t: number) => {
  const sq = 1 - 0.45 * gone(t);
  return { x: PORE_X, y: FIL_Y, fx: PORE_X, fy: FIL_Y - (150 + 90 * pulled(t)) * FS * sq, s: FS, squash: sq };
};
const SS = 0.72;
const stripPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.strip_in) / 0.5));
  const land = ramp(t, E.stick - 0.25, 0.25);
  const yank = easeOutBack(clamp((t - E.rip) / 0.45));
  let x = lerp(1300, 760, enter), y = lerp(300, 430, enter) + Math.sin(t * 3) * 10;
  x = lerp(x, PORE_X, land); y = lerp(y, SURFACE_Y - 50, land);
  x = lerp(x, 770, yank); y = lerp(y, 450, yank);
  const rot = lerp(lerp(30, -6, enter), 0, land) + lerp(0, -12, yank) + Math.sin(t * 3) * 4 * (1 - land + yank);
  return { x, y, fx: x, fy: y - 20 * SS, s: SS, rot };
};
const bhaPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.bha_in) / 0.55));
  const x = lerp(-260, 225, enter), y = SURFACE_Y + 6 + Math.sin(t * 3.1) * 4;
  return { x, y, fx: x, fy: y - 225 * 0.74, s: 0.74, rot: lerp(-25, 0, enter), show: t > E.bha_in - 0.1 };
};
const sore = (t: number) => window_(t, E.rip + 0.1, E.soothe + 0.6, 0.5);
const cellPos = [[205, 975], [380, 1012], [700, 1012], [875, 975]];

export const Ep006PoreStrips: React.FC = () => {
  const actors: Actor[] = [
    ...cellPos.map(([cx, cy], i): Actor => ({
      id: `cell${i}`, voice: "cells",
      pose: (t) => { const x = cx + Math.sin(t * 40 + i) * 3 * sore(t), y = cy + Math.sin(t * 3 + i) * 5; return { x, y, fx: x, fy: y }; },
      base: { lid: 0.2, brow: -0.1, browLift: 0, smile: 0.4, pupil: 1 },
      keys: [[E.rip, { lid: 0, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.7 }], [E.soothe + 0.4, { lid: 0.45, brow: -0.3, browLift: 2, smile: 0.6, pupil: 1 }]],
      draw: (p, face, sq, t) => <Cell id={`cell${i}`} x={p.x} y={p.y} r={60} dry={0.4 * sore(t)} panic={sore(t)} squash={sq + boing(t, E.rip, 0.1)}
        face={{ ...face, mouth: (face.mouth ?? 0) * (0.8 + 0.2 * Math.sin(i * 3)) }} />,
    })),
    {
      id: "filament", pose: filPose, base: { lid: 0.5, brow: -0.15, browLift: 2, smile: 0.45, pupil: 1 },
      keys: [
        [L.rip.start, { lid: 0.15, brow: -0.6, browLift: 10, smile: 0, pupil: 0.85 }],
        [L.dude.start, { lid: 0.5, brow: 0.2, browLift: 0, smile: 0.1, pupil: 1 }],
        [E.rip - 0.25, { lid: 0, brow: -0.9, browLift: 14, smile: -0.6, pupil: 0.6 }],
        [L.back.start - 0.2, { lid: 0.55, brow: -0.2, browLift: 2, smile: 0.6, pupil: 1 }],
      ],
      talkLook: { x: 0.2, y: -0.7 },
      draw: (p, face, sq, t) => <Filament x={p.x} y={p.y} s={p.s} squash={(p.squash ?? 1) * (1 + 0.04 * Math.sin(t * 4.5)) + 0.04 * (face.mouth ?? 0)}
        stretch={pulled(t)} face={face} />,
    },
    {
      id: "bha", pose: bhaPose, base: { lid: 0.25, brow: -0.25, browLift: 4, smile: 0.6, pupil: 1 },
      talkLook: { x: 0.5, y: 0.35 },
      draw: (p, face, sq, t) => (
        <Dropper id="bha" x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq} face={face} glass="#6FC3F7" glassDark="#3C93CC"
          label="SALICYLIC" labelColor="#2C7DB5" wave={window_(t, E.bha_in, E.bha_in + 1.1, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))}
          squeeze={window_(t, E.drop - 0.3, E.drop + 0.1, 0.15)} />
      ),
    },
    {
      id: "strip", pose: stripPose, base: { lid: 0, brow: -0.5, browLift: 10, smile: 0.9, pupil: 1 },
      keys: [
        [E.rip, { lid: 0.1, brow: -0.6, browLift: 12, smile: 1, pupil: 1 }],
        [L.back.start, { lid: 0.1, brow: -0.8, browLift: 14, smile: -0.3, pupil: 0.8 }],
        [L.show.start, { lid: 0.5, brow: 0.5, browLift: 0, smile: -0.4, pupil: 1 }],
      ],
      talkLook: { x: -0.4, y: 0.4 },
      draw: (p, face, sq, t) => <Strip x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq + boing(t, E.stick, 0.2) + boing(t, E.rip, 0.18)}
        gunk={ramp(t, E.rip, 0.2)} wave={window_(t, L.gunk.start, L.gunk.end, 0.3) * (0.5 + 0.5 * Math.sin(t * 14))} face={face} />,
    },
  ];

  return (
    <Stage tl={tl} audio="006-pore-strips/mix.wav" actors={actors}
      captionColors={{ filament: "#FFF09A", strip: "#FFFFFF", cells: "#FFB8CC", bha: "#9AD8FF" }}
      restFocus={{ x: 560, y: 760, s: 1.04 }}
      background={(t) => <Background redness={0.85 * sore(t)} spotX={PORE_X} />}
      under={(t) => {
        const glow = ramp(t, E.drop + 0.4, 0.5) * (1 - ramp(t, L.normal.end, 1.0));
        const fall = clamp((t - E.drop) / 0.45);
        return (
          <g>
            {/* the pore: a funnel opening down to an oil gland */}
            <path d={`M ${PORE_X - 110} ${SURFACE_Y - 4} C ${PORE_X - 70} ${SURFACE_Y + 40} ${PORE_X - 82} 980 ${PORE_X - 86} 1090 L ${PORE_X + 86} 1090 C ${PORE_X + 82} 980 ${PORE_X + 70} ${SURFACE_Y + 40} ${PORE_X + 110} ${SURFACE_Y - 4} Z`}
              fill="#E89B86" stroke={OUTLINE} strokeWidth={8} />
            <path d={`M ${PORE_X - 70} ${SURFACE_Y + 30} C ${PORE_X - 60} 960 ${PORE_X - 64} 1040 ${PORE_X - 66} 1086 L ${PORE_X + 66} 1086 C ${PORE_X + 64} 1040 ${PORE_X + 60} 960 ${PORE_X + 70} ${SURFACE_Y + 30} Z`}
              fill="#7FD0FF" opacity={0.55 * glow} />
            {[-1, 1].map((sg) => <ellipse key={sg} cx={PORE_X + sg * 110} cy={1110} rx={64} ry={46} fill="#FBE29A" stroke={OUTLINE} strokeWidth={7} />)}
            {t > E.drop && fall < 1 && (
              <path transform={`translate(${lerp(275, PORE_X, fall)} ${lerp(420, SURFACE_Y + 40, fall) - Math.sin(fall * Math.PI) * 120})`}
                d="M 0 -36 C 14 -14 26 0 26 13 C 26 28 14 36 0 36 C -14 36 -26 28 -26 13 C -26 0 -14 -14 0 -36 Z" fill="#7FD0FF" stroke={OUTLINE} strokeWidth={6} />
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "PORE RULES", footer: "Sore or infected? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "FILAMENTS ARE NORMAL", at: E.rule1 },
          { good: false, text: "RELYING ON STRIPS", at: E.rule2 },
          { good: true, text: "SALICYLIC ACID, SLOWLY", at: E.rule3 },
          { good: false, text: "SQUEEZING PORES", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Dropper id="bhaMini" x={895} y={450 + y} s={0.5 * pop} rot={10} squash={1 + 0.05 * mouthAt(tl, frame, "bha") + 0.02 * Math.sin(t * 4)}
            glass="#6FC3F7" glassDark="#3C93CC" label="SALICYLIC" labelColor="#2C7DB5"
            face={{ lid: 0.25, brow: -0.25, browLift: 4, smile: 0.6, pupil: 1, blink: blinkAt(frame, "bha"), mouth: mouthAt(tl, frame, "bha"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Strip x={x + 20} y={1400} s={0.5} rot={-10} gunk={1} squash={1 + 0.06 * mouthAt(tl, frame, "strip")}
              face={{ lid: 0.5, brow: -0.6, browLift: 4, smile: -0.5, pupil: 1, blink: blinkAt(frame, "strip"), mouth: mouthAt(tl, frame, "strip"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
