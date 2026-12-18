import React from "react";
import timelineJson from "../../public/008-licking-lips/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { LipBalm, Lips, Tongue } from "../characters/cast3";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

/* ---- state of the lips over time */
const lick1 = (t: number) => window_(t, E.lick1 - 0.35, E.lick1 + 0.35, 0.3);
const lick2 = (t: number) => window_(t, E.lick2 - 0.35, E.lick2 + 0.35, 0.3);
const licking = (t: number) => Math.max(lick1(t), lick2(t));
const wet = (t: number) => Math.max(window_(t, E.lick1, E.freeze, 0.4), window_(t, E.lick2, E.crack2 + 0.3, 0.3));
const frost = (t: number) => window_(t, E.freeze, L.stop.start + 1.0, 0.4) * (1 - ramp(t, E.lick2, 0.2)) + window_(t, E.crack2, L.stop.start + 1.2, 0.4);
const healed = (t: number) => ramp(t, E.apply + 0.2, 1.0);
const dry = (t: number) => {
  const base = 0.55 + 0.2 * ramp(t, E.freeze, 0.4) + 0.25 * ramp(t, E.crack2, 0.2);
  return base * (1 - 0.6 * wet(t)) * (1 - 0.85 * healed(t));
};
const gloss = (t: number) => ramp(t, E.apply + 0.2, 0.8);
const flake = (t: number) => window_(t, L.pick.start - 0.2, L.nopick.end + 0.4, 0.3);
const rubbing = (t: number) => window_(t, E.apply - 0.6, E.apply + 0.9, 0.4);

const LS = 0.88, LX = 540, LY = SURFACE_Y + 14;
const lipsPose = (t: number) => {
  const p = popIn(t, E.lips_pop, 0.45);
  const shiver = (frost(t) * 6 + dry(t) * 2) * Math.sin(t * 40);
  const x = LX + shiver, y = LY + Math.sin(t * 3.2) * 4;
  return { x, y, fx: x, fy: y - 236 * LS, s: LS * p, rot: 0, show: p > 0.02 };
};

const TS = 0.66;
const tonguePose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.tongue_in) / 0.55));
  const lk = licking(t);
  const sweep = Math.sin(t * 9) * 60 * lk;
  const lean = ramp(t, L.lickbalm.start, 0.4) * (1 - ramp(t, E.nope, 0.3));
  const x = lerp(1300, 890, enter) - 180 * lk + sweep - 60 * lean;
  const y = SURFACE_Y + 6 + Math.sin(t * 3) * 4 - 20 * lk;
  const rot = -38 * lk - 10 * lean;
  const th = (rot * Math.PI) / 180, h = 290 * TS;
  return { x, y, fx: x + h * Math.sin(th), fy: y - h * Math.cos(th), s: TS, rot, show: t > E.tongue_in - 0.1 };
};

const BS = 0.66;
const balmPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.balm_in) / 0.55));
  const r = rubbing(t);
  const dodge = ramp(t, L.lickbalm.start + 0.3, 0.3) * (1 - ramp(t, L.giggle.start, 0.4));
  const x = lerp(-260, 215, enter) + 150 * r + Math.sin(t * 10) * 50 * r - 40 * dodge;
  const y = SURFACE_Y + 6 + Math.sin(t * 3.4) * 4 - 60 * r;
  const rot = lerp(-25, 0, enter) + 30 * r - 12 * dodge;
  const th = (rot * Math.PI) / 180, h = 290 * BS;
  return { x, y, fx: x + h * Math.sin(th), fy: y - h * Math.cos(th), s: BS, rot, show: t > E.balm_in - 0.1 };
};

export const Ep008LickingLips: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "lips", pose: lipsPose, base: { lid: 0.35, brow: -0.6, browLift: 4, smile: -0.4, pupil: 1 },
      keys: [
        [L.tongue_in.start + 0.6, { lid: 0.1, brow: -0.2, browLift: 8, smile: 0.3, pupil: 1 }],
        [E.lick1, { lid: 0.55, brow: -0.2, browLift: 2, smile: 0.6 }],
        [E.freeze, { lid: 0, brow: -0.9, browLift: 14, smile: -0.6, pupil: 0.7 }],
        [E.crack2, { lid: 0.2, brow: -1, browLift: 10, smile: -0.8, pupil: 0.65 }],
        [L.who.start, { lid: 0.05, brow: -0.3, browLift: 10, smile: 0.1, pupil: 1 }],
        [E.glossy, { lid: 0.3, brow: -0.4, browLift: 8, smile: 0.95, pupil: 1.05 }],
        [L.pick.start, { lid: 0.3, brow: 0.3, browLift: 2, smile: 0.5 }],
        [L.nopick.end, { lid: 0.4, brow: -0.5, browLift: 4, smile: -0.2 }],
        [L.giggle.start, { lid: 0.55, brow: -0.3, browLift: 4, smile: 0.9 }],
      ],
      talkLook: { x: 0, y: 0.35 },
      draw: (p, face, sq, t) => <Lips x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} dry={dry(t)} wet={wet(t)} gloss={gloss(t)} frost={frost(t)} flake={flake(t)}
        squash={sq + boing(t, E.lips_pop, 0.15) + boing(t, E.crack2, 0.18) + boing(t, E.glossy, 0.12)} face={face} />,
    },
    {
      id: "tongue", pose: tonguePose, base: { lid: 0.05, brow: -0.4, browLift: 10, smile: 0.9, pupil: 1.05 },
      keys: [
        [L.stop.start, { lid: 0, brow: -0.6, browLift: 14, smile: -0.2, pupil: 0.85 }],
        [L.helpful.start, { lid: 0.1, brow: -0.8, browLift: 12, smile: 0.4, pupil: 1.1 }],
        [L.sandwich.end, { lid: 0.3, brow: -0.2, browLift: 4, smile: 0.2 }],
        [L.lickbalm.start, { lid: 0, brow: -0.6, browLift: 12, smile: 0.9, pupil: 1.1 }],
        [E.nope, { lid: 0.4, brow: -0.7, browLift: 6, smile: -0.6, pupil: 0.9 }],
      ],
      talkLook: { x: -0.5, y: 0.3 },
      draw: (p, face, sq, t) => <Tongue x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} squash={sq + boing(t, E.tongue_in + 0.5, 0.15) + boing(t, E.nope, 0.15)} face={face}
        wave={window_(t, E.tongue_in, E.tongue_in + 1.2, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
    {
      id: "balm", pose: balmPose, base: { lid: 0.15, brow: 0.35, browLift: 0, smile: 0.4, pupil: 1 },
      keys: [
        [L.sandwich.start, { lid: 0.25, brow: -0.2, browLift: 4, smile: 0.8 }],
        [L.lickbalm.start + 0.2, { lid: 0, brow: 0.8, browLift: 0, smile: -0.3, pupil: 0.9 }],
        [L.giggle.start, { lid: 0.2, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1 }],
      ],
      talkLook: { x: 0.5, y: 0.3 },
      draw: (p, face, sq, t) => <LipBalm x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq + boing(t, E.balm_in + 0.5, 0.15)} face={face}
        wave={window_(t, L.stop.start, L.stop.start + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
  ];

  return (
    <Stage tl={tl} audio="008-licking-lips/mix.wav" actors={actors}
      captionColors={{ lips: "#FFB8CC", tongue: "#FF9FB8", balm: "#9FD8FF" }}
      restFocus={{ x: 540, y: 700, s: 1.04 }}
      background={() => <Background />}
      over={(t) => {
        // spit spray while licking
        const lk = licking(t);
        if (lk < 0.05) return null;
        return (
          <g opacity={lk}>
            {Array.from({ length: 10 }).map((_, i) => {
              const ph = (t * 2.4 + i / 10) % 1;
              const x = 540 + Math.cos(i * 2.1) * (120 + 160 * ph), y = SURFACE_Y - 160 - Math.sin(i * 1.7) * 80 - 120 * ph + 200 * ph * ph;
              return <circle key={i} cx={x} cy={y} r={8 + (i % 3) * 3} fill="#BFEFFF" stroke={OUTLINE} strokeWidth={4} opacity={1 - ph} />;
            })}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "DRY LIP RULES", titleSize: 80, footer: "Sore or not healing? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "LICKING YOUR LIPS", at: E.rule1 },
          { good: true, text: "FRAGRANCE-FREE BALM", at: E.rule2 },
          { good: false, text: "PICKING FLAKY BITS", at: E.rule3 },
          { good: true, text: "SPF BALM OUTDOORS", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <LipBalm x={900} y={440 + y} s={0.5 * pop} rot={10} squash={1 + 0.05 * mouthAt(tl, frame, "balm") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "balm"), mouth: mouthAt(tl, frame, "balm"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Tongue x={x} y={1515} s={0.42} rot={-8} t={t} squash={1 + 0.06 * mouthAt(tl, frame, "tongue")}
              face={{ lid: 0.4, brow: -0.6, browLift: 4, smile: -0.4, pupil: 1, blink: blinkAt(frame, "tongue"), mouth: mouthAt(tl, frame, "tongue"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
