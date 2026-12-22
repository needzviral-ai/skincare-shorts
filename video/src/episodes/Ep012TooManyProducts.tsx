import React from "react";
import timelineJson from "../../public/012-too-many-products/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_ } from "../kit/util";
import { GiftBox, LuxSerum, Mini, Nose, Towel } from "../characters/cast7";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 6;
const burn = (t: number) => window_(t, E.burn, E.soothe + 0.4, 0.4) * (1 - 0.45 * ramp(t, L.nope.end, 1));
const calm = (t: number) => ramp(t, E.soothe + 0.3, 0.5);
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);

const NS = 0.8;
const nosePose = (t: number) => {
  const p = popIn(t, E.nose_pop, 0.45);
  const x = 530 + window_(t, L.burn.start, L.burn.end, 0.2) * 5 * Math.sin(t * 40);
  return { x, y: GROUND, fx: x, fy: GROUND - 190 * NS, s: NS * p, rot: Math.sin(t * 1.6) * 2, show: p > 0.02 };
};
const GS = 0.66;
const giftPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.gift_in) / 0.6));
  const x = lerp(-260, 185, enter), y = GROUND - Math.abs(Math.sin(t * 5)) * 8;
  return { x, y, fx: x, fy: y - 140 * GS, s: GS, rot: lerp(-30, 0, enter) + 2 * Math.sin(t * 2.4), show: t > E.gift_in - 0.1 };
};
const SS = 0.64;
const serumPose = (t: number) => {
  const e = 1 - Math.pow(1 - clamp((t - E.serum_in) / 0.7), 3);
  const x = lerp(1340, 872, e), y = GROUND + Math.sin(t * 2) * 3;
  return { x, y, fx: x, fy: y - 215 * SS, s: SS, rot: 2 * Math.sin(t * 1.3), show: t > E.serum_in - 0.1 };
};
const towelPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.towel_in) / 0.7));
  const x = 540, y = lerp(-420, 142, enter) - 700 * ramp(t, E.clipboard - 0.15, 0.5);
  return { x, y, fx: x, fy: y + 110, s: 0.78, rot: 1.5 * Math.sin(t * 1.7), show: t > E.towel_in - 0.1 };
};

/* products thrown out of the box onto the nose */
const THROWN = [
  { at: E.p1, color: "#5EC8F2", label: "TONER", tx: 405, ty: 975, r: -14 },
  { at: E.p2, color: "#FF9A3D", label: "PEEL", tx: 545, ty: 985, r: 6 },
  { at: E.p3, color: "#A77BEA", label: "SERUM", tx: 685, ty: 975, r: 15 },
];
const BASICS = [
  { at: E.b1, color: "#4FB7E8", label: "CLEANSER", kind: "bottle" as const },
  { at: E.b2, color: "#4CC29A", label: "MOISTURISER", kind: "jar" as const },
  { at: E.b3, color: "#FFB02E", label: "SPF", kind: "tube" as const },
];

export const Ep012TooManyProducts: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "towel", pose: towelPose, base: { lid: 0.15, brow: -0.2, browLift: 6, smile: 0.7, pupil: 1.05 },
      keys: [
        [L.nope.start, { lid: 0.2, brow: 0.3, browLift: 2, smile: 0.3 }],
        [L.many.start, { lid: 0.15, brow: -0.1, browLift: 5, smile: 0.5 }],
        [L.box.start, { lid: 0.45, brow: 0.1, browLift: 2, smile: 0.2 }],
        [L.basics.start, { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.95 }],
      ],
      talkLook: { x: 0, y: 0.7 },
      draw: (p, face, sq, t) => <Towel x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        wave={Math.max(window_(t, L.nope.start, L.nope.start + 1, 0.3), window_(t, L.basics.start, L.basics.start + 1, 0.3)) * flap(t)}
        squash={sq + boing(t, E.towel_in + 0.6, 0.12)} />,
    },
    {
      id: "nose", pose: nosePose, base: { lid: 0.05, brow: -0.3, browLift: 4, smile: 0.95, pupil: 1.1 },
      keys: [
        [L.gift_in.start + 0.4, { lid: 0, browLift: 10, smile: 0.8, pupil: 1.2 }],
        [L.all.start, { lid: 0, brow: -0.7, smile: 0.1, pupil: 0.9 }],
        [L.all.end - 0.8, { lid: 0.1, brow: -0.3, smile: 1, pupil: 1.2 }],
        [E.p1, { lid: 0, brow: -0.7, browLift: 8, smile: 0, pupil: 0.8 }],
        [E.burn, { lid: 0, brow: -1, browLift: 10, smile: -0.8, pupil: 0.65 }],
        [L.nope.start + 0.4, { lid: 0.1, brow: -0.7, browLift: 6, smile: -0.4, pupil: 1 }],
        [L.him.end, { lid: 0.4, brow: 0.3, browLift: 2, smile: -0.2, pupil: 1 }],
        [L.need.start, { lid: 0.05, brow: -0.7, browLift: 8, smile: -0.2, pupil: 1.1 }],
        [E.soothe, { lid: 0.45, brow: -0.4, browLift: 5, smile: 1, pupil: 1.05 }],
      ],
      talkLook: { x: 0, y: 0 },
      draw: (p, face, sq, t) => <Nose x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} burn={burn(t)} calm={calm(t)} face={face}
        wave={window_(t, L.hi.start, L.hi.start + 1, 0.3) * flap(t)}
        squash={sq + boing(t, E.nose_pop, 0.15) + boing(t, E.p1 + 0.35, 0.08) + boing(t, E.p2 + 0.35, 0.08) + boing(t, E.p3 + 0.35, 0.12) + boing(t, E.burn, 0.15)} />,
    },
    {
      id: "gift", pose: giftPose, base: { lid: 0, brow: -0.4, browLift: 6, smile: 1, pupil: 1.1 },
      keys: [
        [E.burn + 0.3, { lid: 0, brow: -0.8, browLift: 6, smile: -0.1, pupil: 0.9 }],
        [L.him.start + 0.3, { lid: 0, brow: -1, browLift: 8, smile: -0.8, pupil: 0.6 }],
        [L.box.end, { lid: 0.1, brow: 0.5, browLift: 0, smile: -0.5, pupil: 0.95 }],
        [L.basics.end, { lid: 0.1, brow: -0.4, browLift: 4, smile: 0.6, pupil: 1 }],
      ],
      talkLook: { x: 0.6, y: 0 },
      draw: (p, face, sq, t) => <GiftBox x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        open={Math.max(window_(t, E.open, L.gift_in.end + 0.2, 0.25), window_(t, L.pile.start, E.p3 + 0.5, 0.25))}
        wave={Math.max(window_(t, L.gift_in.start, L.gift_in.end, 0.3) * flap(t), window_(t, L.box.start, L.box.end + 0.2, 0.2))}
        squash={sq + boing(t, E.gift_in + 0.5, 0.18) + boing(t, E.open, 0.15) + boing(t, L.box.start, 0.2)} />,
    },
    {
      id: "serum", pose: serumPose, base: { lid: 0.4, brow: 0.1, browLift: 6, smile: 0.5, pupil: 0.95 },
      keys: [
        [L.tingle.start, { lid: 0.5, brow: -0.2, browLift: 8, smile: 0.8 }],
        [L.nope.end, { lid: 0.1, brow: -0.6, browLift: 8, smile: -0.4 }],
        [L.him.start - 0.1, { lid: 0.35, brow: 0.5, browLift: 2, smile: -0.1 }],
        [L.need.start, { lid: 0.45, brow: 0.2, browLift: 3, smile: -0.3 }],
      ],
      talkLook: { x: -0.7, y: 0.1 },
      draw: (p, face, sq, t) => <LuxSerum x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={window_(t, L.serum_in.start, L.serum_in.start + 1.2, 0.4) * (0.5 + 0.5 * Math.sin(t * 7))}
        point={window_(t, L.him.start - 0.1, L.box.end, 0.2)} squash={sq + boing(t, L.him.start, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="012-too-many-products/mix.wav" actors={actors}
      captionColors={{ nose: "#FFD0B0", gift: "#9BEFA4", serum: "#FFB3E2", towel: "#A9DCFF" }}
      restFocus={{ x: 540, y: 700, s: 1.04 }}
      background={() => <Background />}
      over={(t) => (
        <g>
          {THROWN.map((o, i) => {
            const k = clamp((t - o.at) / 0.4);
            if (k <= 0) return null;
            const out = ramp(t, L.need.start, 0.4);
            if (out >= 1) return null;
            return <Mini key={i} x={lerp(200, o.tx, k)} y={lerp(590, o.ty, k * k) - Math.sin(k * Math.PI) * 170} s={0.95 * (0.5 + 0.5 * k) * (1 - out)}
              rot={o.r + (1 - k) * -260 + 3 * Math.sin(t * 3 + i)} color={o.color} label={o.label} />;
          })}
          {BASICS.map((o, i) => {
            const p = popIn(t, o.at - 0.05, 0.4);
            return p > 0.02 && <Mini key={i} x={330 + i * 210} y={980 + 5 * Math.sin(t * 3 + i)} s={1.05 * p} rot={0} color={o.color} label={o.label} kind={o.kind} />;
          })}
        </g>
      )}
      clip={{
        at: E.clipboard, title: "NEW SKINCARE RULES", titleSize: 66, footer: "Still sore? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "EVERYTHING AT ONCE", at: E.rule1 },
          { good: true, text: "ONE NEW PRODUCT AT A TIME", at: E.rule2 },
          { good: true, text: "STOP IF IT STINGS", at: E.rule3 },
          { good: true, text: "GIVE IT 6+ WEEKS", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Towel x={885} y={255 + y} s={0.46 * pop} rot={6} rod={0} t={t} squash={1 + 0.05 * mouthAt(tl, frame, "towel") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "towel"), mouth: mouthAt(tl, frame, "towel"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <GiftBox x={935 + (x - 985) * 1.7} y={1300} s={0.46} rot={-6 + 3 * Math.sin(t * 3)} open={0.15 * flap(t)} squash={1 + 0.06 * mouthAt(tl, frame, "gift")}
              face={{ lid: 0.1, brow: -0.7, browLift: 6, smile: 0.9, pupil: 1.1, blink: blinkAt(frame, "gift"), mouth: mouthAt(tl, frame, "gift"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
