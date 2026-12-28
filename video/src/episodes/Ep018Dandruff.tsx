import React from "react";
import timelineJson from "../../public/018-dandruff/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, FaceIn, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { Beanie, Flake, FLAKE, Shampoo, ShowerHead } from "../characters/cast13";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
/** 0 = lots of dandruff, 1 = a lot less */
const less = (t: number) => ramp(t, L.less.start - 0.5, 0.5);
const foam = (t: number) => popIn(t, E.lather, 0.3, E.rinse_ok + 0.35, 0.4);
const spray = (t: number) => Math.max(window_(t, E.spray, L.notyet.start + 0.25, 0.15), window_(t, E.rinse_ok, E.rinse_ok + 0.8, 0.15));

const flakePose = (t: number) => {
  const p = popIn(t, E.flake_pop, 0.45), s = lerp(0.76, 0.54, less(t));
  const shiver = window_(t, E.spray + 0.15, L.notyet.start + 0.5, 0.15);
  return { x: 540, y: GROUND, fx: 540, fy: GROUND - 122 * s, s: s * p, rot: Math.sin(t * 1.9) * 2 + 3 * shiver * Math.sin(t * 36), show: p > 0.02 };
};
const beaniePose = (t: number) => {
  const x = lerp(-260, 186, easeOutBack(clamp((t - E.beanie_in) / 0.65)));
  return { x, y: GROUND, fx: x, fy: GROUND - 176 * 0.68, s: 0.68, rot: 1.6 * Math.sin(t * 1.6), show: t > E.beanie_in - 0.1 };
};
const showerPose = (t: number) => {
  const y = lerp(-320, 292, easeOutBack(clamp((t - E.shower_in) / 0.7)));
  const x = lerp(300, 505, ramp(t, L.rinse.start - 0.15, 0.4) * (1 - ramp(t, L.notyet.start + 0.3, 0.5)) + ramp(t, L.five.end - 0.35, 0.4) * (1 - ramp(t, E.rinse_ok + 0.85, 0.4)));
  return { x, y, fx: x, fy: y - 20, s: 0.66, rot: 2.4 * Math.sin(t * 2.2), show: t > E.shower_in - 0.1 };
};
const bottlePose = (t: number) => {
  const x = lerp(1340, 900, easeOutBack(clamp((t - E.bottle_in) / 0.7)));
  return { x, y: GROUND, fx: x, fy: GROUND - 228 * 0.7, s: 0.7, rot: 1.5 * Math.sin(t * 1.7) - 14 * window_(t, E.apply - 0.05, E.apply + 0.4, 0.2), show: t > E.bottle_in - 0.1 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string; size?: number }> = ({ x, y, k, text, w, fill = "#FFFDF6", size = 56 }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={size} fill={OUTLINE}>{text}</text>
  </g>
);

const LITTLE: [number, number, string][] = [[356, 0.3, "flakeL"], [722, 0.28, "flakeR"]];
const HAIRS: [number, number, number][] = [[60, 330, -30], [318, 390, 24], [452, 300, -26], [636, 350, 28], [772, 400, -24], [1024, 340, 30]];
const YEAST: [number, number, number][] = [[414, 0, 22], [462, 6, 17], [604, 4, 19], [660, 0, 23], [782, 6, 18], [316, 6, 18]];

export const Ep018Dandruff: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "shower", pose: showerPose, base: { lid: 0.1, brow: 0.3, browLift: 5, smile: 1, pupil: 1 },
      keys: [
        [L.dirt.start + 0.3, { lid: 0.1, brow: -0.6, browLift: 8, smile: 0 }],
        [L.what.start, { lid: 0.25, brow: -0.2, browLift: 5, smile: 0.3 }],
        [L.rinse.start, { lid: 0, brow: -0.2, browLift: 10, smile: 1, pupil: 1.15 }],
        [L.notyet.start, { lid: 0, brow: -1, browLift: 11, smile: -0.6, pupil: 0.8 }],
        [L.minutes.start + 0.8, { lid: 0.1, brow: -0.8, browLift: 7, smile: -0.4, pupil: 1.1 }],
        [E.rinse_ok - 0.1, { lid: 0.1, brow: -0.2, browLift: 9, smile: 1, pupil: 1.1 }],
      ],
      talkLook: { x: 0.4, y: 0.7 },
      draw: (p, face, sq, t) => <ShowerHead x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} spray={spray(t)} reach={360}
        squash={sq + boing(t, E.shower_in + 0.5, 0.1) + boing(t, E.stop, 0.1)} />,
    },
    {
      id: "flake", pose: flakePose, base: { lid: 0, brow: -0.4, browLift: 9, smile: 1, pupil: 1.15 },
      keys: [
        [L.again.start + 0.4, { lid: 0.15, brow: -0.6, browLift: 6, smile: -0.1 }],
        [L.dirt.start, { lid: 0.18, brow: 0.9, browLift: 4, smile: -0.5, pupil: 0.95 }],
        [L.right.start + 0.2, { lid: 0.2, brow: -0.1, browLift: 6, smile: 1, pupil: 1.1 }],
        [L.lodger.start - 0.1, { lid: 0, brow: -1, browLift: 12, smile: -0.5, pupil: 0.75 }],
        [L.worse.start + 0.4, { lid: 0.1, brow: -0.6, browLift: 7, smile: 0, pupil: 1 }],
        [E.lather, { lid: 0.75, brow: -0.2, browLift: 6, smile: 1 }],
        [E.spray + 0.1, { lid: 0.92, brow: -1, browLift: 4, smile: -0.8 }],
        [L.notyet.end, { lid: 0.3, brow: -0.3, browLift: 6, smile: 0.7 }],
        [E.rinse_ok, { lid: 0.92, smile: 0.8 }],
        [L.less.start - 0.1, { lid: 0, brow: -0.4, browLift: 10, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0.1 },
      draw: (p, face, sq, t, frame) => {
        const wave = Math.max(window_(t, L.snow.start, L.snow.end, 0.3) * flap(t * 0.8), window_(t, L.dirt.start, L.dirt.end, 0.2), window_(t, L.lodger.start, L.lodger.end, 0.2), window_(t, L.less.start, L.less.end + 0.2, 0.25) * (0.5 + 0.5 * flap(t)));
        return (
          <g>
            {LITTLE.map(([x, k, id], i) => {
              const pp = popIn(t, E.flake_pop + 0.12 + 0.1 * i, 0.45, L.less.start - 0.5, 0.4);
              const f: FaceIn = { ...face, blink: blinkAt(frame, id) };
              return pp > 0.02 && <Flake key={id} id={id} x={x} y={GROUND} s={k * pp} rot={-p.rot! * 1.4} wave={wave} foam={foam(t)} face={f}
                squash={1 + 0.06 * (face.mouth ?? 0) + 0.03 * Math.sin(t * 4.1 + i * 2)} />;
            })}
            <Flake id="flake" x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} wave={wave} foam={foam(t)}
              squash={sq + boing(t, E.flake_pop, 0.15) + boing(t, L.dirt.start, 0.12) + boing(t, E.lather, 0.14) - 0.12 * window_(t, E.spray + 0.15, L.notyet.start + 0.4, 0.15)} />
          </g>
        );
      },
    },
    {
      id: "beanie", pose: beaniePose, base: { lid: 0.42, brow: 0.1, browLift: 4, smile: -0.1, pupil: 1 },
      keys: [
        [L.wash.start + 0.2, { lid: 0.35, brow: -0.2, browLift: 7 }],
        [L.what.start, { lid: 0.25, brow: -0.2, browLift: 8, smile: 0 }],
        [L.lodger.start, { lid: 0.1, brow: -0.6, browLift: 9, smile: -0.2 }],
        [L.january.start, { lid: 0.2, brow: -0.2, browLift: 8, smile: 0 }],
        [E.january - 0.1, { lid: 0.52, brow: 0.2, browLift: 3, smile: -0.3 }],
        [L.less.start, { lid: 0.2, brow: -0.3, browLift: 8, smile: 0.9 }],
      ],
      talkLook: { x: 0.6, y: 0.1 },
      draw: (p, face, sq, t) => <Beanie x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        wave={Math.max(0.6 * window_(t, L.again.start + 0.5, L.again.end, 0.3), 0.6 * window_(t, L.what.start, L.what.end, 0.3), 0.8 * window_(t, L.january.start, L.january.end, 0.3))}
        squash={sq + boing(t, E.beanie_in + 0.5, 0.1)} />,
    },
    {
      id: "shampoo", pose: bottlePose, base: { lid: 0.15, brow: -0.3, browLift: 6, smile: 0.8, pupil: 1.05 },
      keys: [
        [E.apply, { lid: 0.2, brow: -0.1, browLift: 5, smile: 1 }],
        [L.notyet.start, { lid: 0.12, brow: 0.8, browLift: 2, smile: -0.2 }],
        [L.five.start, { lid: 0.18, brow: -0.2, browLift: 6, smile: 0.7 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Shampoo x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} tip={window_(t, E.apply + 0.05, E.apply + 0.35, 0.15)}
        wave={Math.max(0.6 * window_(t, L.right.start, L.right.end, 0.3) * flap(t / 2), 0.7 * window_(t, L.try.start, L.try.end, 0.3), window_(t, L.notyet.start - 0.1, L.notyet.end, 0.2), 0.6 * window_(t, L.five.start, L.five.end, 0.3))}
        squash={sq + boing(t, E.bottle_in + 0.5, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="018-dandruff/mix.wav" actors={actors}
      captionColors={{ flake: "#FFF0C8", beanie: "#D3B4FF", shower: "#9CD3FF", shampoo: "#7FF0DF" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.35 * (1 - less(t))} />}
      under={(t) => {
        const y0 = window_(t, E.yeast_tag, L.worse.start, 0.3);
        return (
          <g>
            {/* scalp hairs, each with its root under the skin */}
            {HAIRS.map(([x, h, b], i) => {
              const d = `M ${x} 1010 L ${x} 820 Q ${x + 2} ${820 - h / 2} ${x + b + 5 * Math.sin(t * 1.4 + i)} ${820 - h}`;
              return (
                <g key={x}>
                  <path d={`M ${x} 1010 L ${x} 832`} stroke="#D98476" strokeWidth={44} strokeLinecap="round" fill="none" />
                  <ellipse cx={x} cy={1022} rx={32} ry={26} fill="#C96A5E" stroke={OUTLINE} strokeWidth={7} />
                  <path d={d} stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" fill="none" />
                  <path d={d} stroke="#8A5230" strokeWidth={12} strokeLinecap="round" fill="none" />
                </g>
              );
            })}
            {/* drifting flakes */}
            {Array.from({ length: 16 }).map((_, i) => {
              const q = (t * (0.13 + 0.02 * (i % 4)) + i * 0.137) % 1, keep = i % 4 === 0 ? 1 : 1 - less(t);
              const show = popIn(t, E.flake_pop + 0.04 * i, 0.4) * keep;
              return show > 0.02 && (
                <g key={i} transform={`translate(${(i * 271 + 60) % 1060 + 26 * Math.sin(t * 1.6 + i)} ${lerp(-40, 800, q)}) rotate(${t * 40 + i * 50}) scale(${(0.09 + 0.03 * (i % 3)) * show})`}>
                  <path transform="translate(0 120)" d={FLAKE} fill="#FFF6E2" stroke={OUTLINE} strokeWidth={44} strokeLinejoin="round" />
                </g>
              );
            })}
            {/* yeast: a tiny blob with a bud, living on the scalp surface */}
            {y0 > 0.02 && YEAST.map(([x, dy, r], i) => (
              <g key={x} transform={`translate(${x} ${862 + dy}) scale(${popIn(t, E.yeast_tag + 0.06 * i, 0.35, L.worse.start, 0.3)}) rotate(${10 * Math.sin(t * 5 + i)})`}>
                <circle cx={r * 1.05} cy={-r * 0.7} r={r * 0.6} fill="#B6E05A" stroke={OUTLINE} strokeWidth={6} />
                <ellipse rx={r * 1.15} ry={r} fill="#B6E05A" stroke={OUTLINE} strokeWidth={6} />
                <circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.28} fill="#7FA82F" />
              </g>
            ))}
          </g>
        );
      }}
      over={(t) => {
        const yeast = popIn(t, E.yeast_tag, 0.4, L.lodger.end, 0.25), cold = popIn(t, E.cold_tag, 0.4, L.january.start + 0.1, 0.25);
        const jan = popIn(t, E.january, 0.35, L.try.start + 0.1, 0.25), five = popIn(t, E.five_tag, 0.35, L.five.end + 0.05, 0.25);
        const later = popIn(t, E.rinse_ok + 0.75, 0.35, L.less.start + 0.8, 0.3);
        const g = clamp((t - E.apply - 0.12) / 0.3);
        return (
          <g>
            {yeast > 0.02 && (
              <g>
                <path d="M 760 1010 Q 690 1000 664 906" stroke={OUTLINE} strokeWidth={26} strokeLinecap="round" fill="none" opacity={clamp(yeast)} />
                <path d="M 760 1010 Q 690 1000 664 906 M 638 938 L 663 904 L 696 930" stroke="#FFD84D" strokeWidth={12} strokeLinecap="round" fill="none" opacity={clamp(yeast)} />
                <Sign x={850} y={1030} k={yeast * 0.8} text="YEAST" w={280} fill="#D9F28C" size={60} />
              </g>
            )}
            {cold > 0.02 && <Sign x={745} y={310} k={cold} text="COLD + STRESS" w={450} fill="#BFE6FF" size={54} />}
            {jan > 0.02 && (
              <g transform={`translate(740 330) scale(${jan}) rotate(${3 * Math.sin(t * 6)})`}>
                <rect x={-130} y={-120} width={260} height={230} rx={22} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={11} />
                <path d="M -130 -50 L -130 -98 Q -130 -120 -108 -120 L 108 -120 Q 130 -120 130 -98 L 130 -50 Z" fill="#F0524F" stroke={OUTLINE} strokeWidth={11} strokeLinejoin="round" />
                {[-70, 70].map((a) => <path key={a} d={`M ${a} -142 L ${a} -104`} stroke={OUTLINE} strokeWidth={16} strokeLinecap="round" />)}
                <text y={-66} textAnchor="middle" fontFamily="Luckiest" fontSize={46} fill="#fff">JANUARY</text>
                <text y={72} textAnchor="middle" fontFamily="Luckiest" fontSize={120} fill={OUTLINE}>1</text>
              </g>
            )}
            {g > 0 && g < 1 && <circle cx={lerp(810, 540, g)} cy={lerp(540, 660, g) - 150 * Math.sin(Math.PI * g)} r={32} fill="#A9F0E6" stroke={OUTLINE} strokeWidth={9} />}
            {five > 0.02 && <Sign x={745} y={310} k={five} text="ABOUT 5 MINUTES" w={480} fill="#FFD84D" size={52} />}
            {later > 0.02 && <Sign x={745} y={310} k={later} text="A FEW WEEKS LATER..." w={500} size={43} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "DANDRUFF RULES", titleSize: 80, footer: "Still flaky or itchy? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "ANTI-DANDRUFF SHAMPOO", at: E.rule1 },
          { good: true, text: "LEAVE ON: CHECK THE LABEL", at: E.rule2 },
          { good: true, text: "GIVE IT UP TO 4 WEEKS", at: E.rule3 },
          { good: false, text: "BLAMING DIRTY HAIR", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Shampoo x={872} y={440 + y} s={0.56 * pop} rot={5} squash={1 + 0.05 * mouthAt(tl, frame, "shampoo") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "shampoo"), mouth: mouthAt(tl, frame, "shampoo"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <ShowerHead x={935 + (x - 985) * 1.7} y={1440} s={0.5} pipe={290} rot={-6 + 3 * Math.sin(t * 3)} squash={1 + 0.06 * mouthAt(tl, frame, "shower")}
              face={{ lid: 0.1, brow: -0.9, browLift: 9, smile: 0.4, pupil: 1.2, blink: blinkAt(frame, "shower"), mouth: mouthAt(tl, frame, "shower"), lookX: -0.4, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
