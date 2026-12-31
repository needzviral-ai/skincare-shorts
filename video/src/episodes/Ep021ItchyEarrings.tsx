import React from "react";
import timelineJson from "../../public/021-itchy-earrings/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { Hoop, Lobe, Titan, Varnish } from "../characters/cast16";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const SHELF = 452;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const HX = 240;

const hoopPose = (t: number) => {
  const out = ramp(t, E.hoop_out, 0.6);
  const x = lerp(lerp(-330, HX, easeOutBack(clamp((t - E.hoop_in) / 0.5))), -420, out);
  const y = GROUND - 26 * window_(t, E.unhook, E.hoop_out + 0.1, 0.12) - 150 * Math.sin(Math.PI * out);
  return { x, y, fx: x, fy: y - 172 * 0.74, s: 0.74, rot: 2.2 * Math.sin(t * 2.3) - 200 * out, show: t > E.hoop_in - 0.05 && out < 1 };
};
const lobePose = (t: number) => {
  const p = popIn(t, E.lobe_in, 0.4);
  const itch = window_(t, E.itch, L.sparkle.start + 0.2, 0.2);
  return { x: 556, y: GROUND, fx: 556, fy: GROUND - 190 * 0.72, s: 0.72 * p, rot: 1.4 * Math.sin(t * 1.9) + 2.4 * itch * Math.sin(t * 30), show: p > 0.02 };
};
const titanPose = (t: number) => {
  const x = lerp(1380, 872, easeOutBack(clamp((t - E.titan_in) / 0.6)));
  return { x, y: GROUND, fx: x, fy: GROUND - 318 * 0.76, s: 0.76, rot: 1.4 * Math.sin(t * 1.7), show: t > E.titan_in - 0.1 };
};
const varnishPose = (t: number) => {
  const x = lerp(lerp(-220, 232, easeOutBack(clamp((t - E.varnish_in) / 0.55))), -260, ramp(t, E.varnish_out, 0.45));
  return { x, y: SHELF - 6, fx: x, fy: SHELF - 6 - 142 * 0.6, s: 0.6, rot: 1.6 * Math.sin(t * 1.8), show: t > E.varnish_in - 0.05 && t < E.varnish_out + 0.6 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string; size?: number }> = ({ x, y, k, text, w, fill = "#FFFDF6", size = 56 }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={size} fill={OUTLINE}>{text}</text>
  </g>
);

const Twinkle: React.FC<{ x: number; y: number; s: number; fill?: string }> = ({ x, y, s, fill = "#FFF6B8" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0 -40 L 9 -9 L 40 0 L 9 9 L 0 40 L -9 9 L -40 0 L -9 -9 Z" fill={fill} stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
);

/** Little flakes that burst out and fall: gold plating or varnish. */
const Flakes: React.FC<{ t: number; at: number; x: number; y: number; n: number; fill: string; drop?: number; spread?: number; inner?: number }> = ({ t, at, x, y, n, fill, drop = 300, spread = 150, inner = 0 }) => {
  const q = (t - at) / 1.1;
  if (q <= 0 || q >= 1) return null;
  return (
    <g opacity={Math.min(1, (1 - q) * 4)}>
      {Array.from({ length: n }).map((_, i) => {
        const u = (i / (n - 1) - 0.5) * 2, a = (u < 0 ? -1 : 1) * (inner + (1 - inner) * Math.abs(u));
        return <path key={i} d="M -15 -7 L 3 -14 L 16 -2 L 6 13 L -11 9 Z" fill={fill} stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round"
          transform={`translate(${x + a * spread * Math.sqrt(Math.min(1, 0.35 + q))} ${y - 110 * Math.sin(Math.PI * Math.min(1, q * 1.5)) * (0.6 + 0.4 * ((i * 7) % 3)) + drop * q * q}) rotate(${i * 50 + q * 400})`} />;
      })}
    </g>
  );
};

export const Ep021ItchyEarrings: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "hoop", pose: hoopPose, base: { lid: 0.12, brow: 0.2, browLift: 9, smile: 1, pupil: 1.1 },
      keys: [
        [L.nickel.start + 0.5, { lid: 0, brow: -0.8, browLift: 11, smile: -0.4, pupil: 0.8 }],
        [L.gold.start, { lid: 0, brow: 0.9, browLift: 8, smile: -0.5, pupil: 0.8 }],
        [E.peel, { lid: 0, brow: -1, browLift: 13, smile: -0.8, pupil: 0.65 }],
        [L.sale.start, { lid: 0.42, brow: -0.8, browLift: 4, smile: -0.7, pupil: 1.1 }],
        [L.paint.start + 0.3, { lid: 0.1, brow: -0.4, browLift: 9, smile: 0.7, pupil: 1.15 }],
        [E.chip1, { lid: 0.1, brow: -1, browLift: 9, smile: -0.8, pupil: 0.9 }],
        [E.unhook, { lid: 0, brow: -1, browLift: 13, smile: -1, pupil: 0.6 }],
      ],
      talkLook: { x: 0.4, y: 0.2 },
      draw: (p, face, sq, t) => <Hoop x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} hook={1}
        peel={popIn(t, E.peel, 0.3)} tag={popIn(t, E.saletag, 0.35)} coat={ramp(t, E.solved, 0.35) * (1 - ramp(t, E.chip1, 0.15))}
        wave={Math.max(window_(t, L.hello.start, L.hello.end, 0.3) * (0.5 + 0.5 * flap(t * 0.8)), 0.6 * window_(t, L.sparkle.start, L.sparkle.end, 0.2), 0.9 * window_(t, L.gold.start, L.gold.end, 0.2) * flap(t * 0.7), window_(t, E.unhook, E.hoop_out + 1, 0.15) * flap(t))}
        squash={sq + boing(t, E.hoop_in + 0.3, 0.12) + boing(t, E.gasp, 0.12) + boing(t, E.peel, 0.12) + boing(t, E.chip1, 0.1)} />,
    },
    {
      id: "lobe", pose: lobePose, base: { lid: 0, brow: -0.3, browLift: 9, smile: 0.9, pupil: 1.2 },
      keys: [
        [E.itch, { lid: 0.05, brow: -1, browLift: 11, smile: -0.6, pupil: 0.8 }],
        [L.sparkle.start + 0.3, { lid: 0.3, brow: -0.6, browLift: 6, smile: -0.4, pupil: 1 }],
        [E.nickel, { lid: 0, brow: -0.9, browLift: 12, smile: -0.4, pupil: 0.85 }],
        [E.peel, { lid: 0, brow: -0.6, browLift: 14, smile: -0.2, pupil: 0.75 }],
        [L.sale.start + 0.4, { lid: 0.35, brow: 0.5, browLift: 4, smile: -0.4, pupil: 1 }],
        [L.years.start, { lid: 0, brow: -0.9, browLift: 10, smile: -0.4, pupil: 1 }],
        [L.paint.start + 0.3, { lid: 0.1, brow: -0.5, browLift: 8, smile: 0.3 }],
        [E.chip1, { lid: 0.3, brow: 0.3, browLift: 5, smile: -0.4 }],
        [E.unhook, { lid: 0, brow: -0.6, browLift: 13, smile: 0.3, pupil: 0.8 }],
        [L.relief.start - 0.1, { lid: 0.55, brow: -0.3, browLift: 5, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0.2 },
      draw: (p, face, sq, t) => <Lobe x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        rash={ramp(t, E.itch - 0.3, 0.7) * (1 - 0.45 * ramp(t, L.relief.start, 1.2))}
        scratch={Math.max(window_(t, E.itch, L.sparkle.end, 0.25), window_(t, L.sale.end, L.years.start + 0.1, 0.2), 0.9 * window_(t, L.years.start + 0.8, L.years.end + 0.4, 0.2))}
        wave={Math.max(0.7 * window_(t, L.itchy.start, E.itch - 0.1, 0.2), 0.8 * window_(t, L.years.start, L.years.end, 0.25), 0.7 * window_(t, L.relief.start, L.relief.end, 0.3))}
        squash={sq + boing(t, E.lobe_in, 0.14) + boing(t, E.itch, 0.1) + boing(t, E.unhook, 0.18)} />,
    },
    {
      id: "titan", pose: titanPose, base: { lid: 0.15, brow: -0.2, browLift: 6, smile: 0.7, pupil: 1.05 },
      keys: [
        [L.gold.start, { lid: 0.35, brow: 0.1, browLift: 5, smile: 0.2 }],
        [L.plated.start, { lid: 0.15, brow: -0.1, browLift: 6, smile: 0.5 }],
        [L.years.start, { lid: 0.12, brow: -0.6, browLift: 7, smile: 0.4 }],
        [L.paint.start + 0.4, { lid: 0.4, brow: 0.2, browLift: 5, smile: -0.1 }],
        [L.out.start, { lid: 0.12, brow: -0.2, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Titan x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        point={Math.max(window_(t, L.plated.start, L.plated.end, 0.3), window_(t, L.out.start, L.out.end, 0.3))}
        wave={Math.max(0.6 * window_(t, L.nickel.start, L.nickel.end, 0.3), 0.6 * window_(t, L.anytime.start, L.anytime.end, 0.3), 0.5 * window_(t, L.chip.start, L.chip.end, 0.3))}
        squash={sq + boing(t, E.titan_in + 0.45, 0.1)} />,
    },
    {
      id: "varnish", pose: varnishPose, base: { lid: 0.35, brow: 0.1, browLift: 6, smile: 0.7, pupil: 1.05 },
      keys: [
        [E.chip1, { lid: 0.05, brow: -0.7, browLift: 9, smile: -0.2, pupil: 0.8 }],
        [L.true.start, { lid: 0.48, brow: -0.8, browLift: 4, smile: -0.6, pupil: 1 }],
      ],
      talkLook: { x: 0.4, y: 0.3 },
      draw: (p, face, sq, t) => <Varnish x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} chip={ramp(t, E.chip2, 0.12)}
        wave={0.9 * window_(t, L.paint.start + 0.2, L.paint.end, 0.3)} squash={sq + boing(t, E.varnish_in + 0.4, 0.1) + boing(t, E.chip2, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="021-itchy-earrings/mix.wav" actors={actors}
      captionColors={{ hoop: "#FFD84D", lobe: "#FFC7A3", varnish: "#FFB3D6", titan: "#A9DDFF" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.7 * ramp(t, E.itch, 0.5) * (1 - 0.6 * ramp(t, L.relief.start, 1))} spotX={540} />}
      under={() => (
        <g>
          <path d="M 96 470 L 96 520 L 60 470 M 372 470 L 372 520 L 408 470" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" fill="#D9DEE6" />
          <rect x={20} y={SHELF - 6} width={424} height={34} rx={14} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={8} />
        </g>
      )}
      over={(t) => {
        const nick = popIn(t, E.nickel, 0.35, L.gold.start + 0.2, 0.25), pl = popIn(t, L.plated.start + 0.3, 0.35, L.sale.start + 0.4, 0.25);
        const yr = popIn(t, E.years, 0.35, L.paint.start, 0.25), ch = popIn(t, E.chip1, 0.35, L.out.start, 0.25), br = popIn(t, L.out.start + 0.8, 0.35, L.relief.end + 0.1, 0.25);
        const tw = window_(t, E.shine, L.itchy.start + 0.9, 0.2), itch = Math.max(window_(t, E.itch, L.sparkle.end, 0.2), window_(t, L.years.start, L.years.end + 0.3, 0.2));
        const sk = window_(t, L.sparkle.start + 0.4, L.sparkle.end + 0.1, 0.2);
        return (
          <g>
            {Math.max(tw, sk) > 0.02 && [[60, 560], [330, 520], [84, 790], [196, 470], [350, 700]].map(([x, y], i) => (
              <Twinkle key={i} x={x} y={y} s={Math.max(tw, sk) * (0.55 + 0.45 * Math.sin(t * 9 + i * 1.7))} />
            ))}
            {itch > 0.02 && [-1, 1].map((sg) => (sg > 0 ? [0] : [0, 1]).map((i) => {
              const j = 7 * Math.sin(t * 36 + i * 2), d = `M ${556 + sg * (168 + i * 44) + j} ${520 + i * 24} q ${sg * 22} 18 0 36 q ${-sg * 22} 18 0 36 q ${sg * 22} 18 0 36`;
              return <g key={`${sg}${i}`} opacity={itch}><path d={d} stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" fill="none" /><path d={d} stroke="#FF5A5F" strokeWidth={12} strokeLinecap="round" fill="none" /></g>;
            }))}
            <Flakes t={t} at={E.peel} x={362} y={770} n={6} fill="#FFD84D" drop={50} spread={78} />
            <Flakes t={t} at={E.chip1} x={HX} y={690} n={8} fill="#EAFBFF" spread={165} inner={0.75} />
            <Flakes t={t} at={E.chip2} x={232} y={240} n={8} fill="#E0559A" spread={150} inner={0.75} />
            {nick > 0.02 && <Sign x={720} y={300} k={nick} text="NICKEL ALLERGY?" w={500} fill="#D6E2EE" size={56} />}
            {pl > 0.02 && <Sign x={720} y={300} k={pl} text="GOLD PLATED" w={420} fill="#FFE58A" size={60} />}
            {yr > 0.02 && <Sign x={720} y={300} k={yr} text="EVEN AFTER YEARS" w={520} fill="#FFC2B0" size={54} />}
            {ch > 0.02 && <Sign x={730} y={300} k={ch} text="IT CHIPS OFF" w={430} fill="#FFD3E6" size={60} />}
            {br > 0.02 && <Sign x={720} y={300} k={br} text="GIVE IT A BREAK" w={490} fill="#BDF2DA" size={56} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "ITCHY EARRING RULES", titleSize: 66, footer: "Not clearing up? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "ITCHY? TAKE THEM OUT", at: E.rule1 },
          { good: true, text: "NICKEL-FREE METALS", at: E.rule2 },
          { good: false, text: "RELYING ON GOLD PLATING", at: E.rule3 },
          { good: true, text: "CHECK WATCH AND BELT", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Titan x={880} y={440 + y} s={0.56 * pop} rot={5} t={t} squash={1 + 0.05 * mouthAt(tl, frame, "titan") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "titan"), mouth: mouthAt(tl, frame, "titan"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Hoop x={900 + (x - 985) * 1.7} y={1490} s={0.62} rot={-5 + 3 * Math.sin(t * 3)} peel={1} tag={1} wave={0.4 * flap(t * 0.6)} squash={1 + 0.06 * mouthAt(tl, frame, "hoop")}
              face={{ lid: 0.12, brow: 0.5, browLift: 7, smile: 0.7, pupil: 1.05, blink: blinkAt(frame, "hoop"), mouth: mouthAt(tl, frame, "hoop"), lookX: -0.4, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
