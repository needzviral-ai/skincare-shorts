import React from "react";
import timelineJson from "../../public/011-natural-not-gentle/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { Cheek, LavenderOil, Lemon, PlainJar, PoisonIvy } from "../characters/cast6";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

/* ---- what is happening to the cheek over time */
const burn = (t: number) => Math.max(window_(t, E.juice + 0.4, E.drip, 0.3), 0.45 * window_(t, E.drip, E.soothe + 0.3, 0.5));
const itch = (t: number) => window_(t, E.itch, E.soothe + 0.3, 0.4);
const calm = (t: number) => ramp(t, E.soothe + 0.1, 0.5);
const shuffle = (t: number) => ramp(t, E.jar_in - 0.1, 0.7); // everyone makes room when the jar drops in

const CS = 0.82;
const cheekPose = (t: number) => {
  const p = popIn(t, E.cheek_pop, 0.45);
  const shiver = window_(t, L.sting.start, L.sting.end, 0.2) * 5 * Math.sin(t * 40);
  const s = lerp(CS, 0.7, shuffle(t));
  const x = lerp(520, 630, shuffle(t)) + shiver, y = SURFACE_Y + 6;
  return { x, y, fx: x, fy: y - 178 * s, s: s * p, rot: Math.sin(t * 1.6) * 2, show: p > 0.02 };
};

const lemonPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.lemon_in) / 0.6));
  const s = lerp(0.68, 0.56, shuffle(t));
  const x = lerp(1350, 840, enter) + lerp(0, 20, shuffle(t)) + Math.sin(t * 2.2) * 3;
  const y = SURFACE_Y + 6 + Math.abs(Math.sin(t * 4)) * -6;
  return { x, y, fx: x, fy: y - 224 * s, s, rot: lerp(40, 0, enter) + 2 * Math.sin(t * 2), show: t > E.lemon_in - 0.1 };
};

const oilPose = (t: number) => {
  const enter = clamp((t - E.oil_in) / 0.7);
  const e = 1 - Math.pow(1 - enter, 3); // glides in, no bounce: very serene
  const sh = shuffle(t);
  const s = lerp(0.66, 0.52, sh);
  const x = lerp(-260, 205, e) + lerp(0, -50, sh), y = SURFACE_Y + 6 + Math.sin(t * 2) * 4;
  const tip = window_(t, E.drip - 0.35, E.drip + 0.4, 0.3);
  return { x, y, fx: x, fy: y - 232 * s, s, rot: 2.5 * Math.sin(t * 1.3) + 14 * tip, show: t > E.oil_in - 0.1 };
};

const ivyPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.ivy_in) / 0.7));
  const x = lerp(520, 700, shuffle(t)) + Math.sin(t * 1.7) * 8, y = lerp(-300, 285, enter) - 10 * shuffle(t) - 700 * ramp(t, E.clipboard - 0.15, 0.5);
  return { x, y, fx: x, fy: y, s: lerp(0.8, 0.7, shuffle(t)), rot: 4 * Math.sin(t * 1.7), show: t > E.ivy_in - 0.1 };
};

const JS = 0.58;
const jarPose = (t: number) => {
  const k = clamp((t - E.jar_in) / 0.5);
  const x = 352, y = lerp(-200, SURFACE_Y + 6, k * k) + Math.sin(t * 3.4) * 3 * k;
  return { x, y, fx: x, fy: y - 222 * JS, s: JS, rot: lerp(-15, 0, k), show: t > E.jar_in - 0.1 };
};

const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);

export const Ep011NaturalNotGentle: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "ivy", pose: ivyPose, base: { lid: 0.3, brow: -0.2, browLift: 6, smile: 1, pupil: 1.05 },
      keys: [
        [L.who.start, { lid: 0.1, brow: -0.4, browLift: 10, smile: 0.9 }],
        [L.poison.start, { lid: 0.45, brow: 0.3, browLift: 2, smile: 1.1, pupil: 0.9 }],
        [L.point.start + 0.6, { lid: 0.3, brow: -0.3, browLift: 6, smile: 0.7, pupil: 1 }],
      ],
      talkLook: { x: 0, y: 0.7 },
      draw: (p, face, sq, t) => <PoisonIvy x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        squash={sq + boing(t, E.ivy_in + 0.6, 0.15)} hug={window_(t, L.ivy_in.start, L.poison.end + 0.4, 0.3)} />,
    },
    {
      id: "cheek", pose: cheekPose, base: { lid: 0.1, brow: -0.3, browLift: 8, smile: 0.95, pupil: 1.1 },
      keys: [
        [L.lemon_in.start + 0.5, { lid: 0, brow: -0.4, browLift: 12, smile: 0.7 }],
        [E.juice + 0.4, { lid: 0, brow: -1, browLift: 16, smile: -0.8, pupil: 0.65 }],
        [L.oil_in.start + 0.5, { lid: 0.2, brow: -0.6, browLift: 8, smile: -0.2, pupil: 1 }],
        [L.itch.start, { lid: 0.5, brow: -0.1, browLift: 4, smile: 0.9 }],
        [E.itch, { lid: 0, brow: -0.9, browLift: 14, smile: -0.6, pupil: 0.75 }],
        [L.ivy_in.start + 0.4, { lid: 0.05, brow: -0.5, browLift: 10, smile: -0.1, pupil: 1 }],
        [L.who.start, { lid: 0.25, brow: 0.3, browLift: 4, smile: -0.2, pupil: 1 }],
        [L.poison.end, { lid: 0, brow: -1, browLift: 20, smile: -0.9, pupil: 0.5 }],
        [L.juice.start, { lid: 0.1, brow: -0.6, browLift: 8, smile: -0.2, pupil: 1 }],
        [L.bad.start, { lid: 0.05, brow: -0.8, browLift: 12, smile: -0.3, pupil: 1.1 }],
        [E.soothe, { lid: 0.2, brow: -0.3, browLift: 6, smile: 1, pupil: 1.1 }],
      ],
      talkLook: { x: 0, y: -0.1 },
      draw: (p, face, sq, t) => <Cheek x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} burn={burn(t)} itch={itch(t)} calm={calm(t)} face={face}
        wave={window_(t, L.hi.start, L.hi.start + 1.0, 0.3) * flap(t)}
        squash={sq + boing(t, E.cheek_pop, 0.15) + boing(t, E.juice + 0.35, 0.18) + boing(t, E.drip + 0.35, 0.1) + boing(t, L.poison.end, 0.2)} />,
    },
    {
      id: "lemon", pose: lemonPose, base: { lid: 0, brow: -0.4, browLift: 10, smile: 1, pupil: 1.05 },
      keys: [
        [L.sting.start + 0.4, { lid: 0.1, brow: -0.7, browLift: 10, smile: 0.4 }],
        [L.harsh.start, { lid: 0.1, brow: 0.5, browLift: 2, smile: 0.2, pupil: 0.95 }],
        [L.poison.end, { lid: 0, brow: -0.9, browLift: 16, smile: -0.7, pupil: 0.6 }],
        [L.juice.start + 0.5, { lid: 0.35, brow: -0.7, browLift: 6, smile: -0.6, pupil: 1 }],
        [L.judge.start, { lid: 0.3, brow: -0.4, browLift: 6, smile: 0.2 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Lemon x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        squeeze={window_(t, E.juice - 0.15, E.juice + 0.45, 0.15)}
        wave={Math.max(window_(t, L.lemon_in.start, L.lemon_in.start + 1.1, 0.3), window_(t, L.harsh.start, L.harsh.end, 0.3)) * flap(t)}
        squash={sq + boing(t, E.lemon_in + 0.5, 0.18) + boing(t, L.poison.end, 0.12)} />,
    },
    {
      id: "lavender", pose: oilPose, base: { lid: 0.55, brow: -0.3, browLift: 8, smile: 0.7, pupil: 1 },
      keys: [
        [E.itch + 0.3, { lid: 0.3, brow: -0.6, browLift: 10, smile: 0.1 }],
        [L.poison.end, { lid: 0, brow: -0.8, browLift: 16, smile: -0.5, pupil: 0.6 }],
        [L.neat.start + 0.5, { lid: 0.15, brow: 0.6, browLift: 2, smile: -0.5, pupil: 0.95 }],
        [L.dare.end - 0.7, { lid: 0.5, brow: -0.7, browLift: 6, smile: -0.4, pupil: 1 }],
      ],
      talkLook: { x: 0.6, y: 0.1 },
      draw: (p, face, sq, t) => <LavenderOil x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        wave={window_(t, L.oil_in.start, L.oil_in.start + 1.2, 0.4) * (0.5 + 0.5 * Math.sin(t * 6))}
        squash={sq + boing(t, L.dare.start, 0.12)} />,
    },
    {
      id: "jar", pose: jarPose, base: { lid: 0.15, brow: 0.2, browLift: 2, smile: 0.5, pupil: 1 },
      keys: [
        [L.judge.start, { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.95, pupil: 1.05 }],
      ],
      talkLook: { x: 0.5, y: 0.1 },
      draw: (p, face, sq, t) => <PlainJar x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.point.start, L.point.start + 1.0, 0.3), window_(t, L.judge.start, L.judge.start + 1.0, 0.3)) * flap(t)}
        squash={sq + boing(t, E.jar_in + 0.5, 0.22)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="011-natural-not-gentle/mix.wav" actors={actors}
      captionColors={{ cheek: "#FFC9B0", lemon: "#FFE76A", lavender: "#D3BBFF", ivy: "#9BEFA4", jar: "#A6F2E6" }}
      restFocus={{ x: 540, y: 700, s: 1.04 }}
      background={() => <Background />}
      over={(t) => {
        const cp = cheekPose(t), lp = lemonPose(t), op = oilPose(t);
        // lemon juice: a string of drops arcing onto the side of the cheek
        const sx = lp.x - 120, sy = lp.y - 190 * 0.68, tx = cp.x + 120 * CS, ty = cp.y - 285 * CS;
        const runA = window_(t, E.juice + 0.35, L.oil_in.start, 0.3);
        // one oil drop from the tipped bottle
        const g = clamp((t - E.drip) / 0.4);
        const ox = lerp(op.x + 170, cp.x - 125 * CS, g), oy = lerp(op.y - 270, cp.y - 270 * CS, g * g) - Math.sin(g * Math.PI) * 60;
        return (
          <g>
            {Array.from({ length: 7 }).map((_, i) => {
              const k = (t - E.juice - i * 0.05) / 0.32;
              if (k <= 0 || k >= 1) return null;
              return <circle key={i} cx={lerp(sx, tx, k)} cy={lerp(sy, ty, k) - Math.sin(k * Math.PI) * 130} r={17 - i} fill="#FFF07A" stroke={OUTLINE} strokeWidth={5} />;
            })}
            {runA > 0.02 && [0, 1].map((i) => (
              <path key={i} transform={`translate(${tx - 6 + i * 34} ${ty + 6 + i * 40 + 50 * ramp(t, E.juice + 0.4, 1.4)})`} opacity={runA}
                d="M 0 -20 C 14 0 16 8 16 14 A 16 16 0 0 1 -16 14 C -16 8 -14 0 0 -20 Z" fill="#FFF07A" stroke={OUTLINE} strokeWidth={5} />
            ))}
            {t > E.drip && t < E.itch && (
              <path transform={`translate(${ox} ${oy + 60 * ramp(t, E.drip + 0.4, 1.2)})`} opacity={1 - ramp(t, E.itch - 0.4, 0.35)}
                d="M 0 -30 C 20 0 24 10 24 20 A 24 24 0 0 1 -24 20 C -24 10 -20 0 0 -30 Z" fill="#CBB0FF" stroke={OUTLINE} strokeWidth={6} />
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "NATURAL RULES", titleSize: 80, footer: "Rash won't clear? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "LEMON JUICE ON FACE", at: E.rule1 },
          { good: false, text: "NEAT ESSENTIAL OILS", at: E.rule2 },
          { good: true, text: "TEST ON ARM FOR A WEEK", at: E.rule3 },
          { good: true, text: "SENSITIVE? NO FRAGRANCE", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <PlainJar x={880} y={440 + y} s={0.48 * pop} rot={8} squash={1 + 0.05 * mouthAt(tl, frame, "jar") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "jar"), mouth: mouthAt(tl, frame, "jar"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <PoisonIvy x={935 + (x - 985) * 1.7} y={1190} s={0.46} rot={-6 + 3 * Math.sin(t * 3)} t={t} vine={60} hug={1} squash={1 + 0.06 * mouthAt(tl, frame, "ivy")}
              face={{ lid: 0.3, brow: -0.4, browLift: 8, smile: 1.1, pupil: 1.05, blink: blinkAt(frame, "ivy"), mouth: mouthAt(tl, frame, "ivy"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
