import React from "react";
import timelineJson from "../../public/017-bumpy-arms/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, FaceIn, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeInOut, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { ArmBump, Jumper, Pumice, UreaTub } from "../characters/cast12";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const soft = (t: number) => ramp(t, L.soft.start - 0.25, 0.6);
const sore = (t: number) => lerp(0.22 + 0.78 * ramp(t, E.scrape, 0.25) - 0.4 * ramp(t, L.name.start, 1.5), 0.08, soft(t));
const cream = (t: number) => popIn(t, E.dab, 0.3, L.soft.start - 0.3, 0.4);
const rubbing = (t: number) => window_(t, E.scrub + 0.1, L.ow.start + 0.1, 0.2);

const bumpPose = (t: number) => {
  const p = popIn(t, E.bump_pop, 0.45);
  return { x: 540, y: GROUND, fx: 540, fy: GROUND - 80, s: 0.76 * p, rot: Math.sin(t * 1.9) * 1.6 + 5 * rubbing(t) * Math.sin(t * 34), show: p > 0.02 };
};
const jumperPose = (t: number) => {
  const y = lerp(-420, 330, easeOutBack(clamp((t - E.jumper_in) / 0.7)));
  return { x: 256, y, fx: 256, fy: y - 24, s: 0.74, rot: 2.6 * Math.sin(t * 1.8), show: t > E.jumper_in - 0.1 };
};
const pumicePose = (t: number) => {
  const enter = lerp(1330, 905, easeOutBack(clamp((t - E.stone_in) / 0.65)));
  const over = easeInOut(clamp((t - E.scrub) / 0.3)), away = easeInOut(clamp((t - L.ow.start - 0.05) / 0.55));
  const x = lerp(lerp(enter, 540, over), 176, away) + 95 * rubbing(t) * Math.sin(t * 24);
  const y = GROUND - 150 * over * (1 - away) - 150 * Math.sin(Math.PI * away);
  const s = lerp(0.7, 0.6, away);
  return { x, y, fx: x, fy: y - 126 * s, s, rot: 2.5 * Math.sin(t * 2.6) + 8 * rubbing(t) * Math.sin(t * 24), show: t > E.stone_in - 0.1 };
};
const tubPose = (t: number) => {
  const x = lerp(1340, 902, easeOutBack(clamp((t - E.tub_in) / 0.7)));
  return { x, y: GROUND, fx: x, fy: GROUND - 196 * 0.72, s: 0.72, rot: 1.5 * Math.sin(t * 1.7), show: t > E.tub_in - 0.1 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string; size?: number }> = ({ x, y, k, text, w, fill = "#FFFDF6", size = 56 }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={size} fill={OUTLINE}>{text}</text>
  </g>
);

const LITTLE: [number, number, string][] = [[348, 0.42, "bumpL"], [732, 0.4, "bumpR"]];

export const Ep017BumpyArms: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "bump", pose: bumpPose, base: { lid: 0.08, brow: -0.2, browLift: 6, smile: 1, pupil: 1.1 },
      keys: [
        [L.cold.start + 0.3, { lid: 0.3, brow: 0.2, browLift: 3, smile: 0 }],
        [L.live.start, { lid: 0.42, brow: 0.1, browLift: 4, smile: -0.2 }],
        [L.sand.start + 0.2, { lid: 0, brow: -0.9, browLift: 11, smile: -0.6, pupil: 0.75 }],
        [E.scrub + 0.1, { lid: 0.92, brow: -1 }],
        [L.ow.start, { lid: 0.12, brow: 0.9, browLift: 4, smile: -0.7, pupil: 0.8 }],
        [L.down.end, { lid: 0.1, brow: -0.5, browLift: 6, smile: 0, pupil: 1.1 }],
        [L.fancy.start - 0.1, { lid: 0, brow: -0.3, browLift: 11, smile: 1, pupil: 1.25 }],
        [L.wee.start + 0.8, { lid: 0, brow: -0.9, browLift: 10, smile: -0.2, pupil: 0.9 }],
        [E.dab, { lid: 0.85, brow: -0.2, browLift: 6, smile: 1 }],
        [L.soft.start, { lid: 0.05, brow: -0.3, browLift: 10, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0.1 },
      draw: (p, face, sq, t, frame) => {
        const wave = Math.max(window_(t, L.hi.start, L.hi.start + 1.2, 0.3) * flap(t), window_(t, L.ow.start, L.ow.end, 0.2), 0.7 * window_(t, L.fancy.start, L.fancy.end, 0.2), window_(t, L.soft.start, L.soft.end + 0.2, 0.25) * (0.5 + 0.5 * flap(t)));
        return (
          <g>
            {LITTLE.map(([x, k, id], i) => {
              const pp = popIn(t, E.bump_pop + 0.12 + 0.1 * i, 0.45);
              const f: FaceIn = { ...face, blink: blinkAt(frame, id), mouth: face.mouth };
              return pp > 0.02 && <ArmBump key={id} id={id} x={x} y={GROUND} s={k * pp} rot={-p.rot! * 1.2} t={t + i} sore={sore(t)} soft={soft(t)} cream={cream(t)} wave={wave}
                face={f} squash={1 + 0.06 * (face.mouth ?? 0) + 0.03 * Math.sin(t * 4.1 + i * 2) + boing(t, L.ow.start, 0.12)} />;
            })}
            <ArmBump id="bump" x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} sore={sore(t)} soft={soft(t)} cream={cream(t)} wave={wave}
              squash={sq - 0.22 * rubbing(t) + boing(t, E.bump_pop, 0.15) + boing(t, L.ow.start, 0.14) + boing(t, E.dab, 0.14)} />
          </g>
        );
      },
    },
    {
      id: "jumper", pose: jumperPose, base: { lid: 0.2, brow: -0.3, browLift: 6, smile: 0.8, pupil: 1.05 },
      keys: [
        [L.live.start + 0.8, { lid: 0.05, brow: -0.5, browLift: 10, smile: 0.2 }],
        [L.feet.start, { lid: 0.35, brow: 0.2, browLift: 5, smile: 0.2 }],
        [E.scrub, { lid: 0, brow: -1, browLift: 11, smile: -0.6, pupil: 0.8 }],
        [L.name.start, { lid: 0.18, brow: -0.3, browLift: 6, smile: 0.6, pupil: 1 }],
        [L.wee.start, { lid: 0.1, brow: 0.3, browLift: 8, smile: -0.2 }],
        [L.wee.start + 0.9, { lid: 0, brow: -0.8, browLift: 12, smile: -0.4, pupil: 0.8 }],
        [L.lab.end, { lid: 0.15, brow: -0.3, browLift: 6, smile: 0.9, pupil: 1.05 }],
      ],
      talkLook: { x: 0.6, y: 0.4 },
      draw: (p, face, sq, t) => <Jumper x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        wave={Math.max(0.7 * window_(t, L.cold.start, L.cold.end, 0.3), 0.8 * window_(t, L.feet.start, L.feet.end, 0.3), 0.9 * window_(t, L.wee.start + 0.6, L.wee.end, 0.3))}
        squash={sq + boing(t, E.jumper_in + 0.5, 0.1)} />,
    },
    {
      id: "tub", pose: tubPose, base: { lid: 0.2, brow: -0.1, browLift: 4, smile: 0.6, pupil: 1.05 },
      keys: [
        [L.down.start, { lid: 0.32, brow: 0.6, browLift: 2, smile: 0 }],
        [L.name.start, { lid: 0.14, brow: -0.3, browLift: 6, smile: 0.8 }],
        [L.harsh.start, { lid: 0.3, brow: 0.4, browLift: 3, smile: 0.1 }],
        [L.urea.start, { lid: 0.12, brow: -0.3, browLift: 6, smile: 0.9 }],
        [L.wee.start + 0.9, { lid: 0.5, brow: 0.3, browLift: 3, smile: -0.2 }],
        [E.apply, { lid: 0.15, brow: -0.2, browLift: 6, smile: 1 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <UreaTub x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} pump={window_(t, E.apply + 0.05, E.apply + 0.35, 0.15)}
        wave={Math.max(window_(t, L.down.start, L.down.end, 0.3), 0.6 * window_(t, L.name.start, L.name.end, 0.3) * flap(t / 2), 0.7 * window_(t, L.urea.start, L.urea.end, 0.3))}
        squash={sq + boing(t, E.tub_in + 0.5, 0.1)} />,
    },
    {
      id: "pumice", pose: pumicePose, base: { lid: 0.12, brow: 0.6, browLift: 3, smile: 1, pupil: 1 },
      keys: [
        [L.feet.start + 0.3, { lid: 0.3, brow: -0.2, browLift: 6, smile: 0.2 }],
        [L.flex.start, { lid: 0.2, brow: 0.3, browLift: 6, smile: 1 }],
        [E.scrub, { lid: 0.05, brow: 1, browLift: 2, smile: 1 }],
        [L.ow.start + 0.5, { lid: 0.05, brow: -0.8, browLift: 8, smile: -0.2, pupil: 0.85 }],
        [E.harsh_hit, { lid: 0, brow: -1, browLift: 11, smile: -0.8, pupil: 0.75 }],
        [L.wee.start, { lid: 0.3, brow: -0.4, browLift: 5, smile: 0 }],
        [L.soft.start, { lid: 0.2, brow: -0.6, browLift: 6, smile: 0.7, pupil: 1 }],
      ],
      talkLook: { x: -0.4, y: 0.1 },
      draw: (p, face, sq, t) => <Pumice x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        flex={Math.max(window_(t, L.sand.start, L.sand.end, 0.3), window_(t, L.flex.start + 0.7, L.flex.end, 0.3) * (0.6 + 0.4 * flap(t * 0.8)))}
        squash={sq + boing(t, E.stone_in + 0.5, 0.12) + boing(t, L.ow.start + 0.6, 0.12)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="017-bumpy-arms/mix.wav" actors={actors}
      captionColors={{ bump: "#FFC9B5", jumper: "#FF9A94", pumice: "#FFE27A", tub: "#9CD3FF" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={sore(t)} />}
      under={(t) => {
        const w = window_(t, E.plug_tag, L.harsh.start, 0.3), k = 1 - 0.45 * soft(t);
        return (
          <g>
            {/* follicles, each with a keratin plug near the top */}
            {[[540, 0.8], ...LITTLE.map(([x]) => [x, 0.46])].map(([x, q]) => (
              <g key={x} transform={`translate(${x} 820) scale(${q})`}>
                <path d="M 0 330 L 0 -4" stroke={OUTLINE} strokeWidth={126} fill="none" />
                <path d="M 0 330 L 0 -4" stroke="#D98476" strokeWidth={106} fill="none" />
                <path d="M 0 330 C 0 280 30 262 16 232 C 0 206 -34 222 -20 250" stroke={OUTLINE} strokeWidth={28} strokeLinecap="round" fill="none" />
                <path d="M 0 330 C 0 280 30 262 16 232 C 0 206 -34 222 -20 250" stroke="#8A5230" strokeWidth={14} strokeLinecap="round" fill="none" />
                <path d={`M -52 -4 L -52 ${110 * k} C -48 ${178 * k} 48 ${178 * k} 52 ${110 * k} L 52 -4 Z`} fill="#FFF3CF" stroke={w > 0.02 ? "#FFB300" : OUTLINE} strokeWidth={9 + 7 * w * flap(t * 0.6)} strokeLinejoin="round" />
                <path d={`M -28 ${44 * k} q 26 -16 54 0 M -28 ${84 * k} q 26 -16 54 0 M -20 ${122 * k} q 20 -14 40 0`} stroke="#E0C480" strokeWidth={9} strokeLinecap="round" fill="none" />
                <ellipse cx={0} cy={338} rx={80} ry={50} fill="#C96A5E" stroke={OUTLINE} strokeWidth={9} />
              </g>
            ))}
          </g>
        );
      }}
      over={(t) => {
        const name = popIn(t, E.name_tag, 0.4, L.fancy.end, 0.25), plug = popIn(t, E.plug_tag, 0.4, L.plug.end + 0.1, 0.25);
        const later = popIn(t, E.dab + 0.6, 0.35, L.soft.start + 0.9, 0.3), wee = popIn(t, L.wee.start + 0.9, 0.35, L.lab.start + 0.2, 0.25);
        const lab = popIn(t, L.lab.start + 0.3, 0.35, E.apply - 0.1, 0.2);
        const g = clamp((t - E.apply - 0.12) / 0.3);
        return (
          <g>
            {name > 0.02 && <Sign x={704} y={310} k={name} text="KERATOSIS PILARIS" w={540} fill="#FFD84D" size={54} />}
            {plug > 0.02 && (
              <g>
                <path d="M 742 1010 Q 680 1000 606 920" stroke={OUTLINE} strokeWidth={26} strokeLinecap="round" fill="none" opacity={clamp(plug)} />
                <path d="M 742 1010 Q 680 1000 606 920 M 644 926 L 602 916 L 608 960" stroke="#FFD84D" strokeWidth={12} strokeLinecap="round" fill="none" opacity={clamp(plug)} />
                <Sign x={830} y={1030} k={plug * 0.8} text="KERATIN PLUG" w={440} fill="#FFD84D" size={54} />
              </g>
            )}
            {(wee > 0.02 || lab > 0.02) && [["#FFE14D", wee], ["#7FE3C4", lab]].map(([c, k], i) => (k as number) > 0.02 && (
              <g key={i} transform={`translate(640 330) scale(${k}) rotate(${4 * Math.sin(t * 5)})`}>
                <path d="M -34 -120 L 34 -120 M -26 -118 L -26 -40 L -92 70 C -104 96 -90 112 -66 112 L 66 112 C 90 112 104 96 92 70 L 26 -40 L 26 -118" fill="#EAF7FF" stroke={OUTLINE} strokeWidth={11} strokeLinejoin="round" strokeLinecap="round" />
                <path d="M -56 24 L 56 24 L 80 66 C 90 88 80 98 62 98 L -62 98 C -80 98 -90 88 -80 66 Z" fill={c as string} />
                <text x={0} y={82} textAnchor="middle" fontFamily="Luckiest" fontSize={i ? 46 : 60} fill={OUTLINE}>{i ? "LAB" : "?"}</text>
              </g>
            ))}
            {g > 0 && g < 1 && <circle cx={lerp(822, 540, g)} cy={lerp(550, 670, g) - 190 * Math.sin(Math.PI * g)} r={34} fill="#fff" stroke={OUTLINE} strokeWidth={9} />}
            {later > 0.02 && <Sign x={704} y={310} k={later} text="A FEW WEEKS LATER..." w={540} size={46} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "BUMPY ARM RULES", titleSize: 76, footer: "Not sure what it is? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "MILD SOAP, NO PERFUME", at: E.rule1 },
          { good: true, text: "LUKEWARM SHOWERS", at: E.rule2 },
          { good: true, text: "MOISTURISE EVERY DAY", at: E.rule3 },
          { good: false, text: "SCRUBBING HARD OR PICKING", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <UreaTub x={872} y={440 + y} s={0.6 * pop} rot={5} squash={1 + 0.05 * mouthAt(tl, frame, "tub") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "tub"), mouth: mouthAt(tl, frame, "tub"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Pumice x={935 + (x - 985) * 1.7} y={1428} s={0.5} rot={-6 + 3 * Math.sin(t * 3)} squash={1 + 0.06 * mouthAt(tl, frame, "pumice")}
              face={{ lid: 0.15, brow: -0.7, browLift: 7, smile: 0.2, pupil: 1.05, blink: blinkAt(frame, "pumice"), mouth: mouthAt(tl, frame, "pumice"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
