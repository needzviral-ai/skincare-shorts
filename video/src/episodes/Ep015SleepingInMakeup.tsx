import React from "react";
import timelineJson from "../../public/015-sleeping-in-makeup/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { Chin, CottonPad, Foundation, Pillow, SoreEye } from "../characters/cast10";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const night = (t: number) => ramp(t, E.night, 0.4) * (1 - ramp(t, E.dawn, 0.4));
const flop = (t: number) => ramp(t, E.flop - 0.2, 0.35) * (1 - ramp(t, E.dawn + 0.1, 0.5));
const wiped = (t: number) => ramp(t, E.wipe + 0.3, L.gently.end - E.wipe - 0.2, (x) => x);
const wiping = (t: number) => window_(t, E.wipe + 0.1, L.gently.end + 0.25, 0.4);
const fresh = (t: number) => ramp(t, E.fresh + 0.1, 0.5);

const chinPose = (t: number) => {
  const p = popIn(t, E.chin_pop, 0.45), s = 0.9 * p, k = flop(t);
  const x = 540 + 10 * k, y = GROUND;
  return { x, y, fx: x, fy: y - 134 * s, s, rot: lerp(Math.sin(t * 1.7) * 1.5, -9, k), show: p > 0.02 };
};
const foundPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.found_in) / 0.65));
  const party = 1 - ramp(t, E.night, 0.3);
  const x = lerp(1330, 862, enter), y = GROUND - 26 * party * Math.abs(Math.sin(t * 5.6));
  return { x, y, fx: x, fy: y - 182 * 0.76, s: 0.76, rot: 4 * Math.sin(t * 2.8) * party + 9 * night(t), show: t > E.found_in - 0.1 };
};
const pillowPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.pillow_in) / 0.65)), k = flop(t);
  const x = lerp(lerp(-260, 214, enter), 300, k), y = GROUND;
  return { x, y, fx: x, fy: y - 138 * 0.76, s: 0.76, rot: lerp(1.5 * Math.sin(t * 1.9), 13, k), show: t > E.pillow_in - 0.1 };
};
const padPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.pad_in) / 0.7)), w = wiping(t);
  const x = lerp(262 + 8 * Math.sin(t * 1.6), lerp(400, 690, wiped(t)) + 26 * Math.sin(t * 9), w);
  const y = lerp(lerp(-260, 318, enter), 486, w) - 620 * ramp(t, E.clipboard - 0.1, 0.5);
  return { x, y, fx: x, fy: y - 20, s: 0.8, rot: 3 * Math.sin(t * 1.6) + 7 * w * Math.sin(t * 9), show: t > E.pad_in - 0.1 };
};

export const Ep015SleepingInMakeup: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "pillow", pose: pillowPose, base: { lid: 0.05, brow: -0.8, browLift: 9, smile: -0.5, pupil: 0.8 },
      keys: [
        [E.flop, { lid: 0.1, brow: -1, browLift: 10, smile: -0.8, pupil: 0.65 }],
        [E.night, { lid: 1, brow: -0.3, browLift: 3, smile: -0.4 }],
        [E.dawn + 0.3, { lid: 0.45, brow: 0.3, browLift: 2, smile: -0.5, pupil: 1 }],
        [L.wearing.start, { lid: 0.38, brow: 0.7, browLift: 2, smile: -0.6 }],
        [L.clog.start, { lid: 0.3, brow: 0.2, browLift: 3, smile: -0.2 }],
        [E.wipe, { lid: 0.2, brow: -0.3, browLift: 5, smile: 0.5 }],
      ],
      talkLook: { x: 0.6, y: 0.1 },
      draw: (p, face, sq, t) => <Pillow x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} print={popIn(t, E.dawn, 0.3)}
        wave={Math.max(window_(t, L.washed.start, L.late.start + 0.6, 0.25) * (0.6 + 0.4 * flap(t)), 0.8 * window_(t, L.wearing.start, L.wearing.end, 0.3))}
        squash={sq + boing(t, E.pillow_in + 0.5, 0.12) + boing(t, E.flop, 0.16)} />,
    },
    {
      id: "chin", pose: chinPose, base: { lid: 0.2, brow: -0.2, browLift: 6, smile: 1, pupil: 1.1 },
      keys: [
        [L.still.start, { lid: 0.3, brow: 0.3, browLift: 3, smile: 0 }],
        [L.allnight.start + 0.5, { lid: 0.35, brow: -0.5, browLift: 5, smile: 0.2 }],
        [E.flop, { lid: 0.6, brow: -0.4, browLift: 5, smile: 0.5 }],
        [E.night, { lid: 1, brow: -0.2, browLift: 3, smile: 0.6 }],
        [E.dawn + 0.3, { lid: 0.55, brow: -0.7, browLift: 4, smile: -0.7, pupil: 0.95 }],
        [L.because.start + 0.4, { lid: 0.2, brow: -0.9, browLift: 7, smile: -0.3, pupil: 0.95 }],
        [L.scruboff.start, { lid: 0.1, brow: -0.5, browLift: 8, smile: 0, pupil: 1.05 }],
        [E.wipe, { lid: 0.7, brow: -0.4, browLift: 6, smile: 0.7 }],
        [E.fresh, { lid: 0.1, brow: -0.3, browLift: 9, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0 },
      draw: (p, face, sq, t) => <Chin x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} wiped={wiped(t)} smudge={ramp(t, E.dawn, 0.2)}
        bumps={popIn(t, E.dawn + 0.1, 0.35) * (1 - 0.25 * fresh(t))} fresh={fresh(t)}
        wave={Math.max(window_(t, L.hi.start, L.hi.start + 1.1, 0.3) * flap(t), window_(t, L.new.start, L.new.end, 0.25) * (0.6 + 0.4 * flap(t)))}
        squash={sq + boing(t, E.chin_pop, 0.15) + boing(t, E.fresh, 0.12)} />,
    },
    {
      id: "foundation", pose: foundPose, base: { lid: 0.08, brow: -0.2, browLift: 7, smile: 1, pupil: 1.1 },
      keys: [
        [L.allnight.start, { lid: 0.3, brow: 0.4, browLift: 3, smile: 1 }],
        [E.night, { lid: 1, brow: 0, browLift: 2, smile: 1 }],
        [E.dawn + 0.3, { lid: 0.35, brow: -0.2, browLift: 4, smile: 0.4 }],
        [L.because.start + 0.5, { lid: 0.05, brow: -0.8, browLift: 8, smile: -0.2, pupil: 0.85 }],
        [L.one.start, { lid: 0.05, brow: -0.9, browLift: 9, smile: -0.5, pupil: 0.95 }],
        [L.habit.start + 0.6, { lid: 0.25, brow: -0.7, browLift: 5, smile: -0.2 }],
        [E.fresh, { lid: 0.15, brow: -0.4, browLift: 6, smile: 0.7 }],
      ],
      talkLook: { x: -0.6, y: 0.1 },
      draw: (p, face, sq, t) => <Foundation x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.bed.start, L.bed.end, 0.3) * (0.4 + 0.6 * flap(t)), 0.9 * window_(t, L.allnight.start, L.allnight.end, 0.25), 0.7 * window_(t, L.one.start, L.one.end, 0.25))}
        squash={sq + boing(t, E.found_in + 0.5, 0.12)} />,
    },
    {
      id: "pad", pose: padPose, base: { lid: 0.2, brow: -0.1, browLift: 4, smile: 0.6, pupil: 1.05 },
      keys: [
        [L.because.start, { lid: 0.38, brow: 0.25, browLift: 3, smile: 0.4 }],
        [L.clog.start, { lid: 0.12, brow: -0.2, browLift: 5, smile: 0.3 }],
        [L.habit.start, { lid: 0.2, brow: -0.3, browLift: 5, smile: 0.8 }],
        [L.gently.start, { lid: 0.12, brow: -0.3, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: 0.5, y: 0.4 },
      draw: (p, face, sq, t) => <CottonPad x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} hung={1 - wiping(t)} dirty={ramp(t, E.wipe + 0.6, 0.8)}
        wave={Math.max(0.7 * window_(t, L.because.start, L.because.end, 0.3), window_(t, L.habit.start, L.habit.end, 0.3) * (0.4 + 0.4 * flap(t)))}
        squash={sq + boing(t, E.pad_in + 0.5, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="015-sleeping-in-makeup/mix.wav" actors={actors}
      captionColors={{ chin: "#FFC9B0", foundation: "#FFD84D", pillow: "#BCD6FF", pad: "#FFFFFF" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={() => <Background />}
      under={(t) => {
        const k = popIn(t, E.clog_hit, 0.45, E.wipe + 0.4, 0.8), open = ramp(t, E.clog_hit - 0.5, 0.35) * (1 - ramp(t, L.new.start, 0.4));
        return open > 0.02 ? (
          <g>
            {[310, 770].map((x) => (
              <g key={x} transform={`translate(${x} ${SURFACE_Y + 18}) scale(${open})`}>
                <path d="M -58 -8 C -34 6 -40 60 -44 110 C -48 176 48 176 44 110 C 40 60 34 6 58 -8 Z" fill="#EC8F8C" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
                {k > 0.02 && (
                  <g transform={`scale(${k}) rotate(${2 * Math.sin(t * 6)})`}>
                    <path d="M -44 -12 C -52 -34 52 -34 44 -12 C 28 8 36 60 34 112 C 28 146 -28 146 -34 112 C -36 60 -28 8 -44 -12 Z" fill="#F6CB8E" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
                    <path d="M -14 10 L -14 60" stroke="#FFE9C4" strokeWidth={10} strokeLinecap="round" />
                  </g>
                )}
              </g>
            ))}
          </g>
        ) : null;
      }}
      over={(t) => {
        const n = night(t), eye = popIn(t, L.mascara.start + 0.25, 0.4, L.mascara.end + 0.1, 0.3);
        return (
          <g>
            {n > 0.01 && (
              <g opacity={n}>
                <rect x={-100} y={-100} width={1280} height={2120} fill="#141B4D" opacity={0.6} />
                <path transform="translate(806 285) scale(1.25)" d="M 30 -84 A 88 88 0 1 0 84 34 A 70 70 0 0 1 30 -84 Z" fill="#FFE98A" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
                {[[150, 170], [330, 300], [500, 130], [610, 330]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8 + 3 * Math.sin(t * 5 + i)} fill="#FFF6C8" />)}
                {[0, 1, 2].map((i) => {
                  const u = ((t - E.night) * 0.6 + i / 3) % 1;
                  return <text key={i} x={560 + 60 * u + 14 * Math.sin(t * 3 + i)} y={560 - 230 * u} fontFamily="Luckiest" fontSize={50 + 50 * u} fill="#fff" stroke={OUTLINE} strokeWidth={9} paintOrder="stroke" opacity={Math.min(1, 4 * u) * (1 - u * u)}>Z</text>;
                })}
              </g>
            )}
            {eye > 0.02 && <SoreEye x={790} y={285} s={0.95 * eye} t={t} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "BEDTIME RULES", titleSize: 86, footer: "Not clearing up? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "SLEEPING IN MAKE-UP", at: E.rule1 },
          { good: true, text: "TAKE IT OFF GENTLY (EYES TOO)", at: E.rule2 },
          { good: true, text: "WASH: GENTLE CLEANSER", at: E.rule3 },
          { good: true, text: "PICK NON-COMEDOGENIC", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <CottonPad x={862} y={330 + y} s={0.66 * pop} rot={6} squash={1 + 0.05 * mouthAt(tl, frame, "pad") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "pad"), mouth: mouthAt(tl, frame, "pad"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Pillow x={952 + (x - 985) * 1.7} y={1385} s={0.52} rot={-6 + 3 * Math.sin(t * 3)} print={1} squash={1 + 0.06 * mouthAt(tl, frame, "pillow")}
              face={{ lid: 0.38, brow: 0.4, browLift: 3, smile: -0.4, pupil: 1.05, blink: blinkAt(frame, "pillow"), mouth: mouthAt(tl, frame, "pillow"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
