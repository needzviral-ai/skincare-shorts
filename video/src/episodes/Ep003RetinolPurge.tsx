import React from "react";
import timelineJson from "../../public/003-retinol-purge/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE, blinkAt } from "../kit/util";
import { Cell } from "../characters";
import { Clog, Dropper, Newbie } from "../characters/cast2";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const RS = 0.78; // retinol scale
const retinolPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.retinol_in) / 0.55));
  const x = lerp(-250, 250, enter), y = SURFACE_Y + 6 + Math.sin(t * 3.2) * 5;
  return { x, y, fx: x, fy: y - 225 * RS, s: RS, rot: lerp(-20, 0, enter) + Math.sin(t * 2.2) * 2 };
};
const clogPose = (t: number) => {
  const rise = ramp(t, E.clog_rise, 0.8);
  const leave = ramp(t, E.clog_leave, 0.5);
  const x = 540, y = lerp(1030, SURFACE_Y - 70, rise) + Math.sin(t * 4) * 4 * (1 - rise) + leave * 160;
  const s = lerp(0.62, 1.0, ramp(t, E.become_spot, 0.4)) * (1 - leave);
  return { x, y, fx: x, fy: y - 5 * s, s, show: s > 0.02 };
};
const newbiePose = (t: number) => {
  const p = popIn(t, E.newbie_pop, 0.45, E.calm, 0.5);
  return { x: 860, y: SURFACE_Y + 4, fx: 860, fy: SURFACE_Y - 72 * 0.9 * p, s: 0.9 * p, show: p > 0.02 };
};
const turnover = (t: number) => window_(t, E.turnover, E.turnover + 2.6, 0.4);
const cellPos = [[205, 975], [375, 1010], [705, 1010], [875, 975]];
const cellPose = (i: number) => (t: number) => {
  const [x, y0] = cellPos[i];
  const k = turnover(t);
  // turnover: cells ride an escalator upwards, wrapping round
  const ride = ((t - E.turnover) * 70 + i * 20) % 90;
  const y = y0 - k * (ride - 30) + Math.sin(t * 3 + i) * 5;
  const burn = window_(t, E.burn, E.calm, 0.3);
  const xx = x + Math.sin(t * 40 + i) * 4 * burn;
  return { x: xx, y, fx: xx, fy: y };
};

const stdMood = { lid: 0.15, brow: -0.1, browLift: 0, smile: 0.4, pupil: 1 };

export const Ep003RetinolPurge: React.FC = () => {
  const actors: Actor[] = [
    ...cellPos.map((_, i): Actor => ({
      id: `cell${i}`, voice: "cells", pose: cellPose(i), base: stdMood,
      keys: [
        [E.turnover, { lid: 0, brow: -0.8, browLift: 10, smile: 0.2, pupil: 0.7 }],
        [E.turnover + 2.6, { lid: 0.2, brow: -0.2, browLift: 0, smile: 0.3, pupil: 1 }],
        [E.burn, { lid: 0, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.65 }],
        [E.calm, { lid: 0.45, brow: -0.3, browLift: 2, smile: 0.6, pupil: 1 }],
      ],
      draw: (p, face, sq, t) => {
        const burn = window_(t, E.burn, E.calm, 0.3);
        return <Cell id={`cell${i}`} x={p.x} y={p.y} r={62} dry={0.5 * burn} panic={Math.max(burn, 0.6 * turnover(t))}
          squash={sq + 0.04 * Math.sin(t * 20 + i) * turnover(t)} face={{ ...face, mouth: (face.mouth ?? 0) * (0.8 + 0.2 * Math.sin(i * 3)) }} />;
      },
    })),
    {
      id: "clog", pose: clogPose, base: { lid: 0.35, brow: 0.2, browLift: 0, smile: -0.1, pupil: 1 },
      keys: [
        [E.clog_rise, { lid: 0, brow: -0.8, browLift: 12, smile: -0.5, pupil: 0.7 }],
        [L.spot.start, { lid: 0.55, brow: 0.6, browLift: 0, smile: -0.5, pupil: 1 }],
        [L.purge.start, { lid: 0.4, brow: 0.2, smile: -0.2 }],
        [L.wait.start, { lid: 0.1, brow: -0.4, browLift: 6, smile: -0.1 }],
        [L.newbie.start, { lid: 0.3, brow: 0.4, smile: -0.2 }],
        [L.outro.start, { lid: 0.6, brow: 0.3, smile: -0.4 }],
      ],
      draw: (p, face, sq, t) => (
        <Clog x={p.x} y={p.y} s={p.s} squash={sq + boing(t, E.become_spot, 0.18)} inflamed={ramp(t, E.become_spot, 0.4)} face={face} />
      ),
    },
    {
      id: "newbie", pose: newbiePose, base: { lid: 0, brow: -0.5, browLift: 10, smile: 0.9, pupil: 1 },
      keys: [
        [L.hmm.start + 0.6, { lid: 0, brow: -0.6, browLift: 12, smile: 0.2, pupil: 0.8 }],
        [L.breakout.start, { lid: 0.2, brow: -0.7, browLift: 8, smile: -0.5, pupil: 0.8 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Newbie x={p.x} y={p.y} s={p.s} squash={sq + boing(t, E.newbie_pop, 0.15)} face={face} />,
    },
    {
      id: "retinol", pose: retinolPose, base: { lid: 0.3, brow: -0.2, browLift: 4, smile: 0.5, pupil: 1 },
      keys: [
        [L.hmm.start, { lid: 0.45, brow: 0.35, browLift: 0, smile: 0, pupil: 1 }],
        [L.slow.start, { lid: 0.25, brow: -0.3, browLift: 4, smile: 0.4 }],
      ],
      talkLook: { x: 0.5, y: 0.25 },
      draw: (p, face, sq, t) => (
        <Dropper id="retinol" x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq} face={face} glass="#F3A447" glassDark="#C97A22"
          label="RETINOL" labelColor="#C46A14" wave={window_(t, E.retinol_in, E.retinol_in + 1.2, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))}
          squeeze={window_(t, E.drop - 0.3, E.drop + 0.1, 0.15)} />
      ),
    },
  ];

  return (
    <Stage tl={tl} audio="003-retinol-purge/mix.wav" actors={actors}
      captionColors={{ retinol: "#FFC46B", cells: "#FFB8CC", clog: "#FFFFFF", newbie: "#FF9C9C" }}
      background={(t) => <Background redness={window_(t, E.burn, E.calm + 0.4, 0.5) * 0.9} spotX={540} />}
      under={(t) => {
        // retinol drop falling from the dropper onto the skin, then a glow ring
        const fall = clamp((t - E.drop) / 0.45);
        const ring = clamp((t - E.drop - 0.45) / 0.8);
        const k = turnover(t);
        return (
          <g>
            {t > E.drop && fall < 1 && (
              <path transform={`translate(${lerp(300, 520, fall)} ${lerp(420, SURFACE_Y - 20, fall) - Math.sin(fall * Math.PI) * 120})`}
                d="M 0 -40 C 16 -16 28 0 28 14 C 28 30 15 40 0 40 C -15 40 -28 30 -28 14 C -28 0 -16 -16 0 -40 Z" fill="#FFB347" stroke={OUTLINE} strokeWidth={6} />
            )}
            {ring > 0 && ring < 1 && <ellipse cx={520} cy={SURFACE_Y + 10} rx={60 + 360 * ring} ry={18 + 70 * ring} fill="none" stroke="#FFB347" strokeWidth={14 * (1 - ring)} />}
            {k > 0.02 && [130, 290, 540, 790, 950].map((x, i) => {
              const yy = 1060 - (((t * 260) + i * 50) % 220);
              return <path key={i} d={`M ${x} ${yy} l -22 30 M ${x} ${yy} l 22 30 M ${x} ${yy} l 0 70`} stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.8 * k} />;
            })}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "RETINOL RULES", titleSize: 84, footer: "Not settling? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "2-3 NIGHTS A WEEK", at: E.rule1 },
          { good: true, text: "PEA-SIZED AMOUNT", at: E.rule2 },
          { good: true, text: "SPF EVERY MORNING", at: E.rule3 },
          { good: false, text: "IGNORING BURNING", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Dropper id="retinolMini" x={895} y={450 + y} s={0.5 * pop} rot={10} squash={1 + 0.05 * mouthAt(tl, frame, "retinol") + 0.02 * Math.sin(t * 4)}
            glass="#F3A447" glassDark="#C97A22" label="RETINOL" labelColor="#C46A14"
            face={{ lid: 0.25, brow: -0.25, browLift: 4, smile: 0.6, pupil: 1, blink: blinkAt(frame, "retinol"), mouth: mouthAt(tl, frame, "retinol"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Clog x={x - 10} y={1400} s={1.0} rot={-8} inflamed={1} squash={1 + 0.06 * mouthAt(tl, frame, "clog")}
              face={{ lid: 0.55, brow: 0.3, browLift: 0, smile: -0.5, pupil: 1, blink: blinkAt(frame, "clog"), mouth: mouthAt(tl, frame, "clog"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
