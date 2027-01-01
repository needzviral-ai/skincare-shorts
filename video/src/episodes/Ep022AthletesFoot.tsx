import React from "react";
import timelineJson from "../../public/022-athletes-foot/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { Flop, Fungus, Pinky, Trainer } from "../characters/cast17";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const SHELF = 452;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);

const fungusPose = (t: number) => {
  const out = ramp(t, E.fungus_out, 0.6);
  const x = lerp(lerp(-300, 212, easeOutBack(clamp((t - E.fungus_in) / 0.5))), -420, out);
  const hop = window_(t, E.hop, L.best.end, 0.15) * Math.abs(Math.sin((t - E.hop) * 9)) * 42 + window_(t, L.party.start, L.party.end, 0.2) * Math.abs(Math.sin(t * 7)) * 22;
  const s = 0.76 * (1 - 0.18 * ramp(t, E.gasp, 0.4));
  const y = GROUND - hop - 60 * Math.sin(Math.PI * out);
  const dance = window_(t, L.party.start, L.party.end, 0.2);
  return { x, y, fx: x, fy: y - 130 * s, s, rot: (2 + 6 * dance) * Math.sin(t * (2.3 + 5 * dance)) - 30 * out, show: t > E.fungus_in - 0.05 && out < 1 };
};
const pinkyPose = (t: number) => {
  const p = popIn(t, E.pinky_in, 0.4);
  const itch = window_(t, E.itch, L.reveal.start + 0.2, 0.2);
  return { x: 556, y: GROUND, fx: 556, fy: GROUND - 194 * 0.76, s: 0.76 * p, rot: 1.4 * Math.sin(t * 1.9) + 2.4 * itch * Math.sin(t * 30), show: p > 0.02 };
};
const flopPose = (t: number) => {
  const x = lerp(1380, 884, easeOutBack(clamp((t - E.flop_in) / 0.6)));
  return { x, y: GROUND, fx: x, fy: GROUND - 226 * 0.8, s: 0.8, rot: 1.4 * Math.sin(t * 1.7), show: t > E.flop_in - 0.1 };
};
const trainerPose = (t: number) => {
  const x = lerp(-260, 226, easeOutBack(clamp((t - E.trainer_in) / 0.55)));
  return { x, y: SHELF - 6, fx: x, fy: SHELF - 6 - 164 * 0.68, s: 0.68, rot: 1.2 * Math.sin(t * 1.5), show: t > E.trainer_in - 0.05 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string; size?: number }> = ({ x, y, k, text, w, fill = "#FFFDF6", size = 56 }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={size} fill={OUTLINE}>{text}</text>
  </g>
);

/** Little spore puffs (round, purple) floating off the fungus. */
const Spores: React.FC<{ k: number; t: number; x: number; y: number }> = ({ k, t, x, y }) => k < 0.02 ? null : (
  <g opacity={k}>
    {Array.from({ length: 7 }).map((_, i) => {
      const q = (t * 0.55 + i / 7) % 1, a = -2.6 + i * 0.34;
      return <circle key={i} cx={x + Math.cos(a) * (150 + 110 * q)} cy={y + Math.sin(a) * (120 + 120 * q)} r={(12 + (i % 3) * 4) * Math.sin(Math.PI * q)} fill="#C9F06B" stroke={OUTLINE} strokeWidth={6} />;
    })}
  </g>
);

/** Water droplets on the floor and in the air for "warm, damp places". */
const Drop: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -42 C 18 -14 28 0 28 16 C 28 34 15 44 0 44 C -15 44 -28 34 -28 16 C -28 0 -18 -14 0 -42 Z" fill="#6CC7F5" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -12 14 C -12 24 -6 29 0 30" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" />
  </g>
);

const Footprint: React.FC<{ x: number; y: number; k: number; flip?: boolean }> = ({ x, y, k, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k} ${k}) rotate(12)`} fill="#6CC7F5" stroke={OUTLINE} strokeWidth={7}>
    <path d="M -24 -30 C -30 4 -10 14 -16 44 C -18 74 22 76 24 44 C 26 14 36 -4 28 -32 C 18 -54 -18 -54 -24 -30 Z" strokeLinejoin="round" />
    {[[-26, -66, 14], [0, -76, 11], [20, -72, 9], [36, -60, 8]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} />)}
  </g>
);

export const Ep022AthletesFoot: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "fungus", pose: fungusPose, base: { lid: 0.08, brow: 0.1, browLift: 7, smile: 1, pupil: 1.15 },
      keys: [
        [E.reveal, { lid: 0.3, brow: 0.6, browLift: 5, smile: 0.8, pupil: 1 }],
        [L.party.start, { lid: 0.1, brow: 0.2, browLift: 9, smile: 1, pupil: 1.15 }],
        [L.scratch.start + 0.3, { lid: 0.05, brow: -0.3, browLift: 9, smile: 0.6, pupil: 1 }],
        [E.spread, { lid: 0.1, brow: 0.3, browLift: 9, smile: 1, pupil: 1.2 }],
        [E.squirt, { lid: 0, brow: -0.9, browLift: 10, smile: -0.5, pupil: 0.8 }],
        [E.gasp, { lid: 0, brow: -1, browLift: 12, smile: -0.9, pupil: 0.55 }],
      ],
      talkLook: { x: 0.4, y: 0.2 },
      draw: (p, face, sq, t) => <Fungus x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        shades={popIn(t, E.shades, 0.35, L.cream.start + 0.6, 0.3)} dry={ramp(t, E.gasp, 0.6)}
        wave={Math.max(window_(t, L.hello.start, L.hello.end, 0.3) * (0.4 + 0.6 * flap(t * 0.8)), window_(t, L.party.start, L.party.end, 0.2) * flap(t * 0.9), window_(t, L.best.start, L.best.end, 0.2), 0.7 * window_(t, L.tour.start, L.tour.end, 0.2), window_(t, E.gasp, E.fungus_out + 1, 0.15) * flap(t))}
        squash={sq + boing(t, E.fungus_in + 0.3, 0.12) + boing(t, E.gym, 0.08) + boing(t, E.gasp, 0.14)} />,
    },
    {
      id: "pinky", pose: pinkyPose, base: { lid: 0, brow: -0.3, browLift: 9, smile: 0.9, pupil: 1.2 },
      keys: [
        [E.itch, { lid: 0.05, brow: -1, browLift: 11, smile: -0.6, pupil: 0.8 }],
        [E.reveal, { lid: 0, brow: -0.9, browLift: 13, smile: -0.7, pupil: 0.65 }],
        [L.athlete.start, { lid: 0.08, brow: 0.5, browLift: 7, smile: -0.5, pupil: 1 }],
        [L.me.start + 0.2, { lid: 0.3, brow: -0.4, browLift: 7, smile: -0.5, pupil: 0.95 }],
        [L.how.start, { lid: 0.05, brow: -0.8, browLift: 10, smile: -0.4, pupil: 0.95 }],
        [E.barefoot, { lid: 0.3, brow: -1, browLift: 8, smile: -0.6, pupil: 0.9 }],
        [L.scratch.start, { lid: 0.05, brow: -0.6, browLift: 9, smile: 0.5, pupil: 1.1 }],
        [E.stop, { lid: 0, brow: -1, browLift: 13, smile: -0.7, pupil: 0.65 }],
        [E.squirt + 0.2, { lid: 0.2, brow: -0.4, browLift: 7, smile: 0.8, pupil: 1.15 }],
        [E.fungus_out, { lid: 0.1, brow: -0.2, browLift: 9, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0.2 },
      draw: (p, face, sq, t) => <Pinky x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        itch={ramp(t, E.itch - 0.3, 0.6)} cream={popIn(t, E.squirt + 0.15, 0.4)}
        scratch={Math.max(window_(t, E.itch, L.reveal.start + 0.2, 0.25), window_(t, L.scratch.start + 0.3, E.stop + 0.1, 0.2))}
        wave={Math.max(0.7 * window_(t, L.itchy.start, E.itch - 0.15, 0.2), 0.8 * window_(t, L.athlete.start, L.athlete.end, 0.25), 0.5 * window_(t, L.how.start, L.how.end, 0.25), 0.8 * window_(t, E.fungus_out, E.clipboard + 0.5, 0.3))}
        squash={sq + boing(t, E.pinky_in, 0.14) + boing(t, E.reveal, 0.1) + boing(t, E.stop, 0.12) + boing(t, E.squirt + 0.2, 0.1)} />,
    },
    {
      id: "flop", pose: flopPose, base: { lid: 0.15, brow: -0.2, browLift: 6, smile: 0.7, pupil: 1.05 },
      keys: [
        [L.party.start + 0.2, { lid: 0.4, brow: 0.1, browLift: 5, smile: 0 }],
        [L.athlete.start + 0.3, { lid: 0.15, brow: -0.4, browLift: 7, smile: 0.5 }],
        [L.best.start, { lid: 0.42, brow: 0.2, browLift: 5, smile: -0.1 }],
        [L.spread.start - 0.1, { lid: 0, brow: 0.5, browLift: 7, smile: -0.1, pupil: 0.9 }],
        [L.tour.start + 0.2, { lid: 0.42, brow: 0.2, browLift: 5, smile: 0, pupil: 1 }],
        [L.cream.start, { lid: 0.12, brow: -0.2, browLift: 6, smile: 0.9, pupil: 1.05 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Flop x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} towel={popIn(t, E.towel, 0.35)}
        point={Math.max(window_(t, L.reveal.start + 0.4, L.reveal.end, 0.3), window_(t, L.spread.start, L.spread.end, 0.2))}
        wave={Math.max(0.5 * window_(t, L.damp.start, L.damp.end, 0.3), 0.5 * window_(t, L.barefoot.start, L.barefoot.end, 0.3), 0.6 * window_(t, L.cream.start, E.towel, 0.3))}
        squash={sq + boing(t, E.flop_in + 0.45, 0.1)} />,
    },
    {
      id: "trainer", pose: trainerPose, base: { lid: 0.48, brow: -0.3, browLift: 4, smile: -0.3, pupil: 1.05 },
      keys: [
        [E.stink, { lid: 0.42, brow: -0.6, browLift: 5, smile: -0.6 }],
        [L.how.start + 0.3, { lid: 0.5, brow: 0, browLift: 4, smile: -0.1 }],
        [E.gasp, { lid: 0.3, brow: -0.2, browLift: 7, smile: 0.5 }],
      ],
      talkLook: { x: 0.3, y: 0.3 },
      draw: (p, face, sq, t) => <Trainer x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} stink={Math.max(0.01, window_(t, E.stink - 0.1, L.how.end, 0.3))}
        wave={0.7 * window_(t, L.me.start + 0.5, L.me.end, 0.3)} squash={sq + boing(t, E.trainer_in + 0.4, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="022-athletes-foot/mix.wav" actors={actors}
      captionColors={{ fungus: "#DDB8FF", pinky: "#FFC7A3", trainer: "#FFB08E", flop: "#8CF2E6" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.7 * ramp(t, E.itch, 0.5) * (1 - 0.5 * ramp(t, E.fungus_out, 1))} spotX={430} />}
      under={() => (
        <g>
          <path d="M 96 470 L 96 520 L 60 470 M 372 470 L 372 520 L 408 470" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" fill="#D9DEE6" />
          <rect x={20} y={SHELF - 6} width={424} height={34} rx={14} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={8} />
        </g>
      )}
      over={(t) => {
        const af = popIn(t, E.reveal, 0.35, L.athlete.start + 0.2, 0.25), wd = popIn(t, E.damp, 0.35, L.me.start, 0.25);
        const bf = popIn(t, E.barefoot, 0.35, L.best.end, 0.25), ns = popIn(t, E.stop, 0.3, L.tour.start, 0.25), ac = popIn(t, E.squirt, 0.35, E.towel, 0.2), kd = popIn(t, E.towel + 0.15, 0.35, E.clipboard, 0.25);
        const itch = Math.max(window_(t, E.itch, L.reveal.start + 0.3, 0.2), window_(t, L.scratch.start, E.stop, 0.2));
        const f = fungusPose(t);
        return (
          <g>
            {itch > 0.02 && [-1, 1].map((sg) => {
              const j = 7 * Math.sin(t * 36 + sg), d = `M ${556 + sg * 176 + j} ${500} q ${sg * 22} 18 0 36 q ${-sg * 22} 18 0 36 q ${sg * 22} 18 0 36`;
              return <g key={sg} opacity={itch}><path d={d} stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" fill="none" /><path d={d} stroke="#FF5A5F" strokeWidth={12} strokeLinecap="round" fill="none" /></g>;
            })}
            <Spores k={window_(t, E.spread, L.tour.end, 0.3)} t={t} x={f.x} y={f.y - 190} />
            {wd > 0.02 && [[420, 430, 0.9], [520, 400, 0.7], [1000, 420, 0.8], [660, 440, 0.6]].map(([x, y, s], i) => <Drop key={i} x={x} y={y + 10 * Math.sin(t * 4 + i)} s={wd * s} />)}
            {bf > 0.02 && [[90, 930], [230, 960], [370, 925], [510, 960]].map(([x, y], i) => <Footprint key={i} x={x} y={y} k={0.9 * popIn(t, E.barefoot + i * 0.14, 0.25, L.best.end, 0.25)} flip={i % 2 === 1} />)}
            {af > 0.02 && <Sign x={720} y={300} k={af} text="ATHLETE'S FOOT" w={500} fill="#E3CCFF" size={58} />}
            {wd > 0.02 && <Sign x={720} y={300} k={wd} text="WARM + DAMP" w={440} fill="#BFE9FF" size={60} />}
            {bf > 0.02 && <Sign x={720} y={300} k={bf} text="BARE FEET" w={380} fill="#FFD9B8" size={60} />}
            {ns > 0.02 && <Sign x={720} y={300} k={ns} text="DON'T SCRATCH" w={480} fill="#FFC2B0" size={58} />}
            {ac > 0.02 && <Sign x={720} y={300} k={ac} text="ANTIFUNGAL CREAM" w={540} fill="#FFFDF6" size={54} />}
            {kd > 0.02 && <Sign x={720} y={300} k={kd} text="KEEP TOES DRY" w={470} fill="#BDF2DA" size={58} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "HAPPY TOE RULES", titleSize: 78, footer: "Not clearing up? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "FLIP-FLOPS AT THE GYM", at: E.rule1 },
          { good: true, text: "DRY BETWEEN TOES", at: E.rule2 },
          { good: true, text: "CLEAN SOCKS DAILY", at: E.rule3 },
          { good: false, text: "SHARING TOWELS", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Flop x={890} y={452 + y} s={0.54 * pop} rot={5} t={t} squash={1 + 0.05 * mouthAt(tl, frame, "flop") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "flop"), mouth: mouthAt(tl, frame, "flop"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Trainer x={880 + (x - 985) * 1.9} y={1400} s={0.66} rot={-5 + 2 * Math.sin(t * 3)} t={t} stink={0.9} wave={0.4 * flap(t * 0.5)} squash={1 + 0.06 * mouthAt(tl, frame, "trainer")}
              face={{ lid: 0.42, brow: -0.7, browLift: 5, smile: 0.1, pupil: 1.05, blink: blinkAt(frame, "trainer"), mouth: mouthAt(tl, frame, "trainer"), lookX: -0.3, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
