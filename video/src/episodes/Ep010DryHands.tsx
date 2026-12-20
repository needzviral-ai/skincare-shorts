import React from "react";
import timelineJson from "../../public/010-dry-winter-hands/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { CreamTube, Hand, Sanitiser, Tap } from "../characters/cast5";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

/* ---- what is happening to the hand over time */
const hot = (t: number) => window_(t, E.gush - 0.2, E.cool, 0.4);
const pour = (t: number) => Math.max(window_(t, E.gush, L.cosy.end + 0.2, 0.3), 0.8 * window_(t, E.cool, L.stop.start, 0.3));
const sore = (t: number) => Math.max(window_(t, E.tight - 0.2, L.sani_in.start, 0.3), window_(t, E.squirt + 0.3, L.oils.start + 0.5, 0.3));
const dry = (t: number) => 1 - 0.9 * ramp(t, E.blob + 0.2, 1.2);
const soft = (t: number) => ramp(t, E.sparkle, 0.5);
const shuffle = (t: number) => ramp(t, E.tube_in - 0.1, 0.7); // everyone makes room when the cream drops in

const HX = 520, HS = 0.62;
const handPose = (t: number) => {
  const p = popIn(t, E.hand_pop, 0.45);
  const shiver = sore(t) * 4 * Math.sin(t * 38);
  const x = lerp(HX, 610, shuffle(t)) + shiver, y = SURFACE_Y + 8 + Math.sin(t * 3.1) * 3;
  return { x, y, fx: x, fy: y - 235 * HS, s: HS * p, rot: Math.sin(t * 1.6) * 2, show: p > 0.02 };
};

const TS = 0.6;
const tapPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.tap_in) / 0.6));
  const x = lerp(1350, 810, enter) + lerp(0, 60, shuffle(t)) + Math.sin(t * 2.2) * 3;
  const y = SURFACE_Y + 6;
  return { x, y, fx: x, fy: y - 250 * TS, s: TS, rot: lerp(20, 0, enter), show: t > E.tap_in - 0.1 };
};

const SS = 0.58;
const saniPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.sani_in) / 0.55));
  const sh = shuffle(t);
  const x = lerp(-260, 225, enter) + lerp(0, -90, sh) + Math.sin(t * 2.8) * 3;
  const y = SURFACE_Y + 6 + Math.sin(t * 3.6) * 3;
  const s = lerp(SS, 0.5, sh);
  return { x, y, fx: x, fy: y - 290 * s, s, rot: lerp(-20, 0, enter) - 8 * Math.sin(sh * Math.PI), show: t > E.sani_in - 0.1 };
};

const CS = 0.6;
const tubePose = (t: number) => {
  const k = clamp((t - E.tube_in) / 0.55);
  const fall = k * k; // drops in from above
  const x = 330, y = lerp(-200, SURFACE_Y + 6, fall) + Math.sin(t * 3.4) * 4 * k;
  return { x, y, fx: x, fy: y - 330 * CS, s: CS, rot: lerp(-15, 0, k), show: t > E.tube_in - 0.1 };
};

export const Ep010DryHands: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "hand", pose: handPose, base: { lid: 0.3, brow: -0.5, browLift: 8, smile: -0.3, pupil: 1 },
      keys: [
        [L.cracks.start, { lid: 0.05, brow: -0.8, browLift: 12, smile: -0.5, pupil: 1.05 }],
        [L.tap_in.start + 0.6, { lid: 0.1, brow: -0.3, browLift: 6, smile: 0.4, pupil: 1 }],
        [L.cosy.start, { lid: 0.45, brow: -0.1, browLift: 4, smile: 0.9, pupil: 1 }],
        [E.tight - 0.2, { lid: 0, brow: -0.9, browLift: 14, smile: -0.6, pupil: 0.8 }],
        [L.sting.start, { lid: 0, brow: -1, browLift: 16, smile: -0.8, pupil: 0.65 }],
        [L.oils.start + 0.6, { lid: 0.15, brow: -0.4, browLift: 8, smile: -0.1, pupil: 1 }],
        [L.stop.start, { lid: 0.05, brow: -0.7, browLift: 12, smile: -0.3, pupil: 1.1 }],
        [E.sparkle, { lid: 0.3, brow: -0.3, browLift: 6, smile: 1, pupil: 1.05 }],
      ],
      talkLook: { x: 0, y: -0.2 },
      draw: (p, face, sq, t) => <Hand x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} dry={dry(t)} sore={sore(t)} soft={soft(t)}
        wiggle={Math.max(window_(t, L.hi.start, L.hi.start + 1.0, 0.3), window_(t, E.sparkle, E.sparkle + 1.4, 0.3), 0.6 * sore(t))}
        squash={sq + boing(t, E.hand_pop, 0.15) + boing(t, E.crack, 0.12) + boing(t, E.tight, 0.15) + boing(t, E.sparkle, 0.12)} face={face} />,
    },
    {
      id: "tap", pose: tapPose, base: { lid: 0.05, brow: -0.4, browLift: 10, smile: 0.95, pupil: 1.05 },
      keys: [
        [L.oils.start + 0.3, { lid: 0.1, brow: -0.7, browLift: 12, smile: -0.2, pupil: 0.9 }],
        [L.villain.start, { lid: 0.35, brow: 0.6, browLift: 0, smile: -0.5, pupil: 1 }],
        [L.heat.start + 0.4, { lid: 0.4, brow: -0.5, browLift: 4, smile: -0.3 }],
        [L.outro.start, { lid: 0.45, brow: -0.6, browLift: 4, smile: -0.4 }],
      ],
      talkLook: { x: -0.6, y: 0.3 },
      draw: (p, face, sq, t) => <Tap x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} hot={hot(t)} pour={pour(t)} face={face}
        squash={sq + boing(t, E.tap_in + 0.6, 0.15) + boing(t, E.gush, 0.12)}
        wave={window_(t, L.tap_in.start, L.tap_in.start + 1.1, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
    {
      id: "sani", pose: saniPose, base: { lid: 0.05, brow: -0.5, browLift: 10, smile: 1, pupil: 1.05 },
      keys: [
        [L.sting.start + 0.4, { lid: 0.1, brow: -0.8, browLift: 12, smile: 0.2, pupil: 0.9 }],
        [L.sani_dry.start + 0.4, { lid: 0.3, brow: -0.7, browLift: 10, smile: -0.4, pupil: 1 }],
        [L.keep.start, { lid: 0.2, brow: -0.2, browLift: 4, smile: 0.5, pupil: 1 }],
      ],
      talkLook: { x: 0.6, y: 0.3 },
      draw: (p, face, sq, t) => <Sanitiser x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        pump={window_(t, E.squirt - 0.1, E.squirt + 0.4, 0.15)}
        squash={sq + boing(t, E.sani_in + 0.5, 0.15) + boing(t, E.squirt, 0.15)}
        wave={window_(t, L.sani_in.start, L.sani_in.start + 0.9, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
    {
      id: "tube", pose: tubePose, base: { lid: 0.15, brow: 0.3, browLift: 0, smile: 0.5, pupil: 1 },
      keys: [
        [L.heat.start, { lid: 0.25, brow: -0.2, browLift: 4, smile: 0.85 }],
        [L.keep.start, { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.95, pupil: 1.05 }],
      ],
      talkLook: { x: 0.5, y: 0.3 },
      draw: (p, face, sq, t) => <CreamTube x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        squash={sq + boing(t, E.tube_in + 0.55, 0.22) + boing(t, E.blob, 0.15)}
        wave={Math.max(window_(t, L.oils.start, L.oils.start + 1.0, 0.3), window_(t, L.keep.start, L.keep.end, 0.3)) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
  ];

  return (
    <Stage tl={tl} audio="010-dry-winter-hands/mix.wav" actors={actors}
      captionColors={{ hand: "#FFC9B0", tap: "#FFD37A", sani: "#A8E4FF", tube: "#FFC2DA" }}
      restFocus={{ x: 540, y: 700, s: 1.04 }}
      background={() => <Background />}
      under={(t) => {
        const h = hot(t);
        return h > 0.02 ? <rect x={0} y={0} width={1080} height={SURFACE_Y} fill="#FFE2D6" opacity={0.35 * h} /> : null;
      }}
      over={(t) => {
        const hp = handPose(t), sp = saniPose(t), tp = tubePose(t);
        // alcohol gel squirt: arc from the pump nozzle to the palm
        const g = clamp((t - E.squirt) / 0.35);
        const gelA = window_(t, E.squirt, L.oils.start, 0.25);
        const nx = sp.x + 100 * sp.s, ny = sp.y - 525 * sp.s, px = hp.x - 230 * HS, py = hp.y - 250 * HS;
        const gx = lerp(nx, px, g), gy = lerp(ny, py, g) - Math.sin(g * Math.PI) * 120;
        // cream blob on the palm, rubbed in as the hand softens
        const creamA = window_(t, E.blob, E.sparkle + 0.6, 0.3);
        const cg = clamp((t - E.blob + 0.15) / 0.3);
        const cx0 = tp.x + 0, cy0 = tp.y - 30;
        return (
          <g>
            {gelA > 0.02 && (
              <ellipse cx={gx} cy={gy} rx={26} ry={18} fill="#BFE6FF" stroke={OUTLINE} strokeWidth={5} opacity={gelA * 0.95} />
            )}
            {creamA > 0.02 && (
              <g transform={`translate(${lerp(cx0, px, cg)} ${lerp(cy0, py, cg) - Math.sin(cg * Math.PI) * 140}) scale(${0.7 - 0.3 * soft(t)})`} opacity={creamA}>
                <path d="M -40 10 C -50 -20 -20 -30 0 -20 C 20 -40 50 -20 40 10 C 30 30 -30 30 -40 10 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={5} />
                <path d="M -14 -4 C 0 -16 14 -10 10 2" stroke="#F2C9D9" strokeWidth={5} fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "HAND CARE RULES", titleSize: 72, footer: "Still sore? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "SCALDING HOT WATER", at: E.rule1 },
          { good: true, text: "PAT DRY, MOISTURISE", at: E.rule2 },
          { good: true, text: "FRAGRANCE-FREE CREAM", at: E.rule3 },
          { good: true, text: "GLOVES: COLD & DISHES", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <CreamTube x={900} y={470 + y} s={0.46 * pop} rot={10} t={t} squash={1 + 0.05 * mouthAt(tl, frame, "tube") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "tube"), mouth: mouthAt(tl, frame, "tube"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Tap x={x - 20} y={1420} s={0.42} rot={-6} t={t} squash={1 + 0.06 * mouthAt(tl, frame, "tap")}
              face={{ lid: 0.45, brow: -0.6, browLift: 4, smile: -0.4, pupil: 1, blink: blinkAt(frame, "tap"), mouth: mouthAt(tl, frame, "tap"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
