import React from "react";
import timelineJson from "../../public/013-popping-spots/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { Finger, Germ, Mirror, SpotGel, Whitehead } from "../characters/cast8";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const press = (t: number) => ramp(t, E.lean, 0.35) * (1 - ramp(t, L.ow.end - 0.1, 0.45));
const pinch = (t: number) => window_(t, E.squeeze, L.ow.end - 0.1, 0.25);
const calm = (t: number) => ramp(t, E.soothe + 0.2, 0.7);
const sore = (t: number) => ramp(t, E.squeeze, 0.4) * (1 - 0.75 * calm(t));
const swell = (t: number) => ramp(t, E.swell - 0.2, 0.4) * (1 - 0.8 * calm(t));

const pipPose = (t: number) => {
  const p = popIn(t, E.pip_pop, 0.45);
  const s = (0.84 + 0.13 * swell(t)) * p;
  const x = 540 + pinch(t) * 5 * Math.sin(t * 44), y = GROUND + 34 * pinch(t);
  return { x, y, fx: x, fy: y - 140 * s, s, rot: Math.sin(t * 1.7) * 1.5, show: p > 0.02 };
};
const FS = 0.92;
const fingerPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.finger_in) / 0.65));
  const k = press(t), push = pinch(t) * 10 * (1 + Math.sin(t * 22));
  const x = lerp(lerp(1330, 880, enter), 1066 - push, k), y = lerp(GROUND, 950, k);
  const rot = lerp(3 * Math.sin(t * 2.1), -62, k);
  const a = (rot * Math.PI) / 180;
  return { x, y, fx: x + Math.sin(a) * 256 * FS, fy: y - Math.cos(a) * 256 * FS, s: FS, rot, show: t > E.finger_in - 0.1 };
};
/* rides on the fingernail, then jumps down into the pocket under the spot */
const germPose = (t: number) => {
  const f = fingerPose(t), a = (f.rot * Math.PI) / 180;
  const p = popIn(t, E.germ_in, 0.4, E.soothe + 0.3, 0.6);
  const up = lerp(530, 400, press(t)) * FS, side = 165 * press(t) * FS;
  const nx = f.x + Math.sin(a) * up + Math.cos(a) * side, ny = f.y - Math.cos(a) * up + Math.sin(a) * side;
  const k = clamp((t - E.germ_jump) / Math.max(0.3, E.germ_land - E.germ_jump));
  const x = lerp(nx, 540 + 10 * Math.sin(t * 2.2), k), y = lerp(ny, 985 + 5 * Math.sin(t * 3), k * k) - 90 * Math.sin(k * Math.PI);
  return { x, y, fx: x, fy: y, s: lerp(0.62, 0.74, k) * p, rot: k * (1 - k) * 700 + 4 * Math.sin(t * 3), show: p > 0.02 };
};
const MS = 0.8;
const mirrorPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.mirror_in) / 0.65));
  const x = lerp(-260, 218, enter), y = GROUND;
  return { x, y, fx: x, fy: y - 320 * MS, s: MS, rot: lerp(-22, 0, enter) + 1.5 * Math.sin(t * 1.6), show: t > E.mirror_in - 0.1 };
};

export const Ep013PoppingSpots: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "pip", pose: pipPose, base: { lid: 0.02, brow: -0.4, browLift: 6, smile: 1, pupil: 1.15 },
      keys: [
        [L.finger_in.start + 0.5, { lid: 0, brow: -0.8, browLift: 8, smile: -0.3, pupil: 0.85 }],
        [L.what.start - 0.2, { lid: 0.15, brow: 0.3, browLift: 4, smile: -0.2, pupil: 0.95 }],
        [E.lean, { lid: 0, brow: -1, browLift: 10, smile: -0.7, pupil: 0.6 }],
        [L.roomy.start, { lid: 0.1, brow: -0.8, browLift: 6, smile: -0.6, pupil: 0.9 }],
        [L.because.start, { lid: 0.3, brow: -0.6, browLift: 4, smile: -0.4, pupil: 1 }],
        [E.dab, { lid: 0.1, brow: -0.5, browLift: 8, smile: 0.2, pupil: 1.1 }],
        [E.soothe, { lid: 0.42, brow: -0.4, browLift: 5, smile: 1, pupil: 1.05 }],
      ],
      talkLook: { x: 0, y: 0 },
      draw: (p, face, sq, t) => <Whitehead x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} sore={sore(t)} calm={calm(t)} face={face}
        hat={1 - clamp((t - E.squeeze) / 0.7)} dab={popIn(t, E.dab + 0.25, 0.35)}
        wave={Math.max(window_(t, L.hi.start, L.hi.end, 0.3) * flap(t), window_(t, E.lean, L.ow.end, 0.2))}
        squash={sq + 0.14 * pinch(t) + boing(t, E.pip_pop, 0.15) + boing(t, E.swell, 0.14) + boing(t, E.dab + 0.25, 0.1)} />,
    },
    {
      id: "germ", pose: germPose, base: { lid: 0.2, brow: 0.3, browLift: 4, smile: 1, pupil: 1.05 },
      keys: [
        [E.germ_jump, { lid: 0, brow: -0.5, browLift: 8, smile: 1, pupil: 1.2 }],
        [L.because.start, { lid: 0.3, brow: 0.2, browLift: 3, smile: 0.9, pupil: 1 }],
        [E.dab + 0.3, { lid: 0, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.7 }],
      ],
      talkLook: { x: -0.3, y: 0.2 },
      draw: (p, face, sq, t) => <Germ x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        wave={window_(t, L.germ_hi.start, L.germ_hi.start + 1.2, 0.3) * flap(t)} squash={sq + boing(t, E.germ_land, 0.2)} />,
    },
    {
      id: "finger", pose: fingerPose, base: { lid: 0.12, brow: 0.6, browLift: 2, smile: 0.9, pupil: 1 },
      keys: [
        [L.what.end, { lid: 0.3, brow: 0.4, smile: 0.1 }],
        [E.lean, { lid: 0.05, brow: 0.9, browLift: 0, smile: 1, pupil: 0.95 }],
        [L.bigger.start - 0.2, { lid: 0, brow: -0.7, browLift: 8, smile: -0.3, pupil: 0.9 }],
        [L.scar.end - 0.4, { lid: 0, brow: -1, browLift: 10, smile: -0.8, pupil: 0.65 }],
        [L.handsoff.start, { lid: 0.2, brow: -0.5, browLift: 4, smile: -0.3, pupil: 1 }],
        [L.iam.start, { lid: 0, brow: 0.4, browLift: 8, smile: -0.2, pupil: 0.85 }],
        [E.soothe, { lid: 0.25, brow: -0.5, browLift: 4, smile: 0.4, pupil: 1 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Finger x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        squash={sq + boing(t, E.finger_in + 0.5, 0.12) + boing(t, L.iam.start, 0.1)} />,
    },
    {
      id: "mirror", pose: mirrorPose, base: { lid: 0.18, brow: -0.1, browLift: 5, smile: 0.5, pupil: 1.05 },
      keys: [
        [L.because.start, { lid: 0.35, brow: 0.2, browLift: 3, smile: 0.4 }],
        [L.deeper.start, { lid: 0.12, brow: -0.2, browLift: 6, smile: 0.3 }],
        [L.handsoff.start, { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.9 }],
        [L.iam.start + 0.4, { lid: 0.5, brow: 0, browLift: 3, smile: 0.3 }],
      ],
      talkLook: { x: 0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Mirror x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.because.start, L.because.end, 0.3) * 0.7, window_(t, L.handsoff.start, L.handsoff.end, 0.3) * (0.6 + 0.3 * flap(t)))}
        squash={sq + boing(t, E.mirror_in + 0.5, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="013-popping-spots/mix.wav" actors={actors}
      captionColors={{ pip: "#FFC2BC", finger: "#FFD08A", germ: "#B9F27C", mirror: "#A9E6FF" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.9 * sore(t)} spotX={540} />}
      under={(t) => {
        const k = ramp(t, E.squeeze + 0.1, 0.6) * (1 - 0.55 * calm(t));
        return k > 0.02 && (
          <g>
            <path d={`M ${540 - 70 * k} 838 C ${540 - 60 * k} 900 ${540 - 190 * k} 910 ${540 - 180 * k} ${838 + 150 * k} C ${540 - 170 * k} ${838 + 262 * k} ${540 + 170 * k} ${838 + 262 * k} ${540 + 180 * k} ${838 + 150 * k} C ${540 + 190 * k} 910 ${540 + 60 * k} 900 ${540 + 70 * k} 838 Z`}
              fill="#F2766F" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
          </g>
        );
      }}
      over={(t) => {
        const k = press(t), push = pinch(t) * 10 * (1 + Math.sin(t * 22));
        const g = window_(t, E.dab, E.dab + 1.5, 0.4);
        return (
          <g>
            {k > 0.01 && <Finger x={lerp(-420, 14 + push, k)} y={950} s={FS} rot={62} />}
            {g > 0.01 && <SpotGel x={540} y={lerp(120, 560, g)} s={1} rot={4 * Math.sin(t * 5)} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "HANDS OFF RULES", titleSize: 76, footer: "Deep or painful? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "SQUEEZING OR PICKING", at: E.rule1 },
          { good: true, text: "A LITTLE BENZOYL PEROXIDE", at: E.rule2 },
          { good: true, text: "GIVE IT TIME TO WORK", at: E.rule3 },
          { good: true, text: "HANDS OFF YOUR FACE", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Mirror x={880} y={440 + y} s={0.54 * pop} rot={6} squash={1 + 0.05 * mouthAt(tl, frame, "mirror") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "mirror"), mouth: mouthAt(tl, frame, "mirror"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Finger x={950 + (x - 985) * 1.7} y={1340} s={0.5} rot={-7 + 3 * Math.sin(t * 3)} squash={1 + 0.06 * mouthAt(tl, frame, "finger")}
              face={{ lid: 0.1, brow: -0.7, browLift: 6, smile: 0.9, pupil: 1.1, blink: blinkAt(frame, "finger"), mouth: mouthAt(tl, frame, "finger"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
