import React from "react";
import timelineJson from "../../public/014-scrubbing-acne/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { Blackhead, BrushGuy, Duck, Fingertips, Flannel } from "../characters/cast9";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const lean = (t: number) => ramp(t, E.lean, 0.35) * (1 - ramp(t, L.ow.start + 0.7, 0.45));
const rub = (t: number) => window_(t, L.scrub.start, L.ow.start + 0.7, 0.25);
const calm = (t: number) => ramp(t, E.soothe + 0.2, 0.7);
const sore = (t: number) => ramp(t, L.scrub.start + 0.2, 0.8) * (1 - 0.8 * calm(t));
const washing = (t: number) => window_(t, E.wash, L.relief.end + 0.2, 0.5);
const foam = (t: number) => ramp(t, E.wash + 0.35, 0.7) * (1 - ramp(t, L.relief.end + 0.1, 0.4));

const dotPose = (t: number) => {
  const p = popIn(t, E.dot_pop, 0.45), s = 0.9 * p;
  const x = 540 + rub(t) * 9 * Math.sin(t * 40), y = GROUND;
  return { x, y, fx: x, fy: y - 118 * s, s, rot: Math.sin(t * 1.7) * 1.5 + 4 * rub(t) * Math.sin(t * 22), show: p > 0.02 };
};
const BS = 0.84;
const brushPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.brush_in) / 0.65)), k = lean(t);
  const x = lerp(lerp(1330, 868, enter), 935, k) + 42 * rub(t) * Math.sin(t * 24), y = GROUND;
  const rot = lerp(3 * Math.sin(t * 2.1), -44, k), a = (rot * Math.PI) / 180;
  return { x, y, fx: x + Math.sin(a) * 390 * BS, fy: y - Math.cos(a) * 390 * BS, s: BS, rot, show: t > E.brush_in - 0.1 };
};
const flannelPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.flannel_in) / 0.65)), k = lean(t);
  const x = lerp(232, 318, k) + 30 * rub(t) * Math.sin(t * 24 + 2), y = lerp(lerp(-330, 176, enter), 440, k);
  return { x, y, fx: x, fy: y + 104 * 0.84, s: 0.84, rot: lerp(4 * Math.sin(t * 1.9), -14 + 8 * Math.sin(t * 24), k), show: t > E.flannel_in - 0.1 };
};
const DS = 0.82;
const duckPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.duck_in) / 0.65));
  const x = lerp(-260, 205, enter), y = GROUND;
  return { x, y, fx: x, fy: y - 246 * DS, s: DS, rot: lerp(-20, 0, enter) + 2 * Math.sin(t * 1.8), show: t > E.duck_in - 0.1 };
};

const BUBBLES = [[-150, 0.0, 20], [150, 0.35, 26], [-90, 0.6, 15], [100, 0.8, 18], [-190, 0.5, 24], [196, 0.15, 16]];

export const Ep014ScrubbingAcne: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "dot", pose: dotPose, base: { lid: 0.3, brow: 0.1, browLift: 4, smile: 0.4, pupil: 1.05 },
      keys: [
        [L.hi.words[4].start, { lid: 0.42, brow: 0.35, smile: 0.1 }],
        [L.brush_in.start + 0.4, { lid: 0.1, brow: -0.5, browLift: 7, smile: -0.4, pupil: 0.85 }],
        [L.please.start, { lid: 0.35, brow: -0.7, browLift: 5, smile: -0.4, pupil: 0.95 }],
        [E.lean, { lid: 0, brow: -1, browLift: 10, smile: -0.7, pupil: 0.6 }],
        [L.red.start, { lid: 0.4, brow: 0.3, browLift: 3, smile: -0.6, pupil: 0.95 }],
        [L.under.start, { lid: 0.2, brow: -0.3, browLift: 5, smile: 0, pupil: 1 }],
        [L.black.start, { lid: 0.05, brow: -0.6, browLift: 9, smile: -0.1, pupil: 1.1 }],
        [E.pigment, { lid: 0.1, brow: -0.2, browLift: 10, smile: 1, pupil: 1.15 }],
        [E.soothe, { lid: 0.5, brow: -0.4, browLift: 5, smile: 1, pupil: 1.05 }],
      ],
      talkLook: { x: 0, y: 0 },
      draw: (p, face, sq, t) => <Blackhead x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} sore={sore(t)} calm={calm(t)} foam={foam(t)}
        wave={Math.max(window_(t, L.hi.start, L.hi.start + 1, 0.3) * flap(t), window_(t, E.lean, L.ow.end, 0.2), 0.8 * window_(t, L.told.start, L.told.end, 0.25))}
        squash={sq + boing(t, E.dot_pop, 0.15) + boing(t, E.sore, 0.12) - 0.06 * rub(t) * flap(t)} />,
    },
    {
      id: "flannel", pose: flannelPose, base: { lid: 0, brow: -0.4, browLift: 8, smile: 1, pupil: 1.2 },
      keys: [
        [L.red.start, { lid: 0.05, brow: -0.6, browLift: 9, smile: 0.7, pupil: 1.1 }],
        [L.irritated.start + 0.8, { lid: 0, brow: -1, browLift: 8, smile: -0.6, pupil: 0.8 }],
        [E.wash, { lid: 0.2, brow: -0.6, browLift: 5, smile: 0.4, pupil: 1.05 }],
      ],
      talkLook: { x: 0.5, y: 0.5 },
      draw: (p, face, sq, t) => <Flannel x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} hung={1 - ramp(t, E.lean, 0.15) * lean(t)}
        squash={sq + boing(t, E.flannel_in + 0.5, 0.12)} />,
    },
    {
      id: "brush", pose: brushPose, base: { lid: 0.12, brow: 0.8, browLift: 0, smile: 0.9, pupil: 1 },
      keys: [
        [L.please.start, { lid: 0.3, brow: 0.7, smile: 1 }],
        [E.lean, { lid: 0.02, brow: 1, browLift: 0, smile: 1, pupil: 0.9 }],
        [L.irritated.start + 0.6, { lid: 0, brow: -0.6, browLift: 8, smile: -0.3, pupil: 0.85 }],
        [L.but.start, { lid: 0.05, brow: 0.4, browLift: 5, smile: -0.3, pupil: 0.95 }],
        [L.under.start + 0.8, { lid: 0.25, brow: -0.8, browLift: 5, smile: -0.7, pupil: 0.9 }],
      ],
      talkLook: { x: -0.6, y: 0.3 },
      draw: (p, face, sq, t) => <BrushGuy x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        flex={Math.max(window_(t, L.brush_in.start, L.brush_in.end, 0.3) * flap(t), window_(t, L.but.start, L.but.end, 0.25))}
        squash={sq + boing(t, E.brush_in + 0.5, 0.12)} />,
    },
    {
      id: "duck", pose: duckPose, base: { lid: 0.18, brow: -0.1, browLift: 4, smile: 0.5, pupil: 1.05 },
      keys: [
        [L.irritated.start, { lid: 0.36, brow: 0.2, browLift: 2, smile: 0.4 }],
        [L.worse.start, { lid: 0.12, brow: -0.2, browLift: 5, smile: 0.3 }],
        [L.under.start, { lid: 0.25, brow: 0.1, browLift: 4, smile: 0.4 }],
        [L.instead.start, { lid: 0.1, brow: -0.4, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: 0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Duck x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.irritated.start, L.irritated.end, 0.3) * 0.7, window_(t, L.instead.start, L.instead.end, 0.3) * (0.5 + 0.4 * flap(t)))}
        squash={sq + boing(t, E.duck_in + 0.5, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="014-scrubbing-acne/mix.wav" actors={actors}
      captionColors={{ dot: "#E3CBFF", brush: "#8FC8FF", flannel: "#FFB57E", duck: "#FFE04A" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.95 * sore(t)} spotX={540} />}
      under={(t) => {
        const k = popIn(t, E.under_hit, 0.45, L.pigment.end, 0.4);
        return k > 0.02 && (
          <g>
            {[[250, 985], [830, 985]].map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y + 5 * Math.sin(t * 5 + i)}) scale(${k})`}>
                <circle r={46} fill="#F2766F" stroke={OUTLINE} strokeWidth={9} />
                <circle cy={-14} r={18} fill="#FFF8E4" stroke={OUTLINE} strokeWidth={6} />
              </g>
            ))}
          </g>
        );
      }}
      over={(t) => {
        const r = rub(t), w = washing(t);
        return (
          <g>
            {r > 0.02 && Array.from({ length: 8 }).map((_, i) => {
              const u = (t * 2.6 + i / 8) % 1, a = -Math.PI * (0.08 + 0.84 * (i / 7));
              return <circle key={i} cx={540 + Math.cos(a) * (150 + 190 * u)} cy={680 + Math.sin(a) * (110 + 150 * u)} r={(18 - 9 * u) * r} fill="#fff" stroke={OUTLINE} strokeWidth={5} opacity={1 - u * u} />;
            })}
            {w > 0.02 && (
              <g>
                {BUBBLES.map(([dx, ph, rad], i) => {
                  const u = (t * 0.55 + ph) % 1;
                  return <circle key={i} cx={540 + dx + 12 * Math.sin(t * 3 + i)} cy={640 - 260 * u} r={rad * w} fill="#E8FAFF" fillOpacity={0.75} stroke={OUTLINE} strokeWidth={5} opacity={1 - u * u} />;
                })}
                <Fingertips x={540 + 34 * Math.cos(t * 7)} y={lerp(-60, 624, w) + 12 * Math.sin(t * 7)} s={0.86} rot={4} />
              </g>
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "FACE WASHING RULES", titleSize: 66, footer: "Spots not clearing up? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "SCRUBBING YOUR FACE", at: E.rule1 },
          { good: true, text: "FINGERTIPS + GENTLE CLEANSER", at: E.rule2 },
          { good: true, text: "TWICE A DAY, NO MORE", at: E.rule3 },
          { good: true, text: "PAT DRY", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Duck x={870} y={440 + y} s={0.58 * pop} rot={6} squash={1 + 0.05 * mouthAt(tl, frame, "duck") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "duck"), mouth: mouthAt(tl, frame, "duck"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <BrushGuy x={925 + (x - 985) * 1.7} y={1345} s={0.62} rot={-6 + 3 * Math.sin(t * 3)} cup squash={1 + 0.06 * mouthAt(tl, frame, "brush")}
              face={{ lid: 0.3, brow: -0.6, browLift: 4, smile: -0.2, pupil: 1.05, blink: blinkAt(frame, "brush"), mouth: mouthAt(tl, frame, "brush"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
