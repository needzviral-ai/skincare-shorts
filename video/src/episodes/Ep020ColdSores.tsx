import React from "react";
import timelineJson from "../../public/020-cold-sores/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { ColdSore, CottonBud, Flute, Popper } from "../characters/cast15";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const cream = (t: number) => popIn(t, E.creamed, 0.45);
const burstAt = (t: number, at: number) => clamp((t - at) / 1.3);

const popperPose = (t: number) => {
  const first = lerp(lerp(470, 206, ramp(t, E.sore_pop - 0.15, 0.4)), -340, ramp(t, E.popper_out, 0.45));
  const back = lerp(-300, 206, easeOutBack(clamp((t - E.popper_back) / 0.6)));
  const x = t < E.popper_back ? first : back;
  const p = popIn(t, E.popper_in - 0.35, 0.4);
  const lean = window_(t, L.pop.start + 0.3, E.handsoff, 0.3);
  return { x: x + 26 * lean, y: GROUND, fx: x, fy: GROUND - 206 * 0.72, s: 0.72 * p, rot: 2 * Math.sin(t * 2.2) + 5 * lean, show: p > 0.02 && (t < E.popper_out + 0.6 || t > E.popper_back - 0.05) };
};
const sorePose = (t: number) => {
  const p = popIn(t, E.sore_pop, 0.45);
  const lean = window_(t, E.pucker, E.stop + 0.1, 0.2);
  const x = 552 - 26 * lean;
  return { x, y: GROUND, fx: x, fy: GROUND - 150 * 0.72, s: 0.72 * p, rot: Math.sin(t * 1.9) * 1.6 - 9 * lean, show: p > 0.02 };
};
const flutePose = (t: number) => {
  const x = lerp(lerp(-260, 206, easeOutBack(clamp((t - E.flute_in + 0.3) / 0.6))), -320, ramp(t, E.flute_out, 0.45));
  return { x, y: GROUND, fx: x, fy: GROUND - 276 * 0.76, s: 0.76, rot: 1.8 * Math.sin(t * 1.6), show: t > E.flute_in - 0.35 && t < E.flute_out + 0.6 };
};
const budPose = (t: number) => {
  const x = lerp(1360, 884, easeOutBack(clamp((t - E.bud_in) / 0.6)));
  return { x, y: GROUND, fx: x, fy: GROUND - 318 * 0.76, s: 0.76, rot: 1.4 * Math.sin(t * 1.7) - 4 * window_(t, E.dab, E.creamed + 0.25, 0.25), show: t > E.bud_in - 0.1 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string; size?: number }> = ({ x, y, k, text, w, fill = "#FFFDF6", size = 56 }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={size} fill={OUTLINE}>{text}</text>
  </g>
);

/** Wall clock ticking up to midnight, plus party bunting. */
const Party: React.FC<{ t: number }> = ({ t }) => {
  const flags = ["#FF6F8E", "#FFD84D", "#5CC8FF", "#6EDC9A", "#C79BFF"];
  const sag = (x: number) => 52 + 60 * (1 - Math.pow((x - 540) / 600, 2));
  return (
    <g>
      <path d="M -60 52 Q 540 172 1140 52" stroke={OUTLINE} strokeWidth={8} fill="none" />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = 40 + i * 100;
        return <path key={i} d="M -36 0 L 36 0 L 0 74 Z" fill={flags[i % 5]} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" transform={`translate(${x} ${sag(x)}) rotate(${5 * Math.sin(t * 2 + i)})`} />;
      })}
      <g transform="translate(250 350)">
        <circle r={128} fill="#FFD84D" stroke={OUTLINE} strokeWidth={11} />
        <circle r={100} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={8} />
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M 0 ${i % 3 ? -84 : -78} L 0 -90`} stroke={OUTLINE} strokeWidth={i % 3 ? 6 : 10} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
        <path d="M 0 0 L 0 -48" stroke={OUTLINE} strokeWidth={13} strokeLinecap="round" transform="rotate(-2)" />
        <path d="M 0 0 L 0 -72" stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" transform="rotate(-18)" />
        <path d="M 0 14 L 0 -78" stroke="#F0524F" strokeWidth={5} strokeLinecap="round" transform={`rotate(${Math.floor(t) * 6 + 6 * easeOutBack(clamp((t % 1) / 0.2)) - 6})`} />
        <circle r={10} fill="#F0524F" stroke={OUTLINE} strokeWidth={5} />
      </g>
    </g>
  );
};

/** Tiny virus blob with a cheeky face, floating off the cold sore. */
const Virus: React.FC<{ x: number; y: number; s: number; r: number; o: number }> = ({ x, y, s, r, o }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d="M 0 -26 L 0 -42" stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
    <circle r={29} fill="#A6E05A" stroke={OUTLINE} strokeWidth={7} />
    <circle cx={-10} cy={-4} r={5} fill={OUTLINE} /><circle cx={10} cy={-4} r={5} fill={OUTLINE} />
    <path d="M -9 9 Q 0 17 9 9" stroke={OUTLINE} strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

export const Ep020ColdSores: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "popper", pose: popperPose, base: { lid: 0.02, brow: -0.2, browLift: 10, smile: 1, pupil: 1.15 },
      keys: [
        [L.stop.start + 0.2, { lid: 0, brow: -0.8, browLift: 11, smile: -0.3, pupil: 0.85 }],
        [L.tingle.start + 0.5, { lid: 0, brow: -1, browLift: 12, smile: -0.7, pupil: 0.75 }],
        [L.pop.start - 0.2, { lid: 0.1, brow: 0.3, browLift: 7, smile: 1, pupil: 1.15 }],
        [E.handsoff, { lid: 0.2, brow: -0.9, browLift: 6, smile: -0.7, pupil: 0.9 }],
        [L.cupcake.start, { lid: 0.1, brow: -0.2, browLift: 9, smile: 0.9, pupil: 1.1 }],
      ],
      talkLook: { x: 0.5, y: 0.2 },
      draw: (p, face, sq, t) => <Popper x={p.x} y={p.y} s={p.s} rot={p.rot} face={face} burst={burstAt(t, E.burst)}
        wave={Math.max(window_(t, L.midnight.start, E.sore_pop, 0.3) * (0.5 + 0.5 * flap(t * 0.8)), 0.9 * window_(t, L.pop.start, L.pop.end, 0.25) * flap(t * 0.7))}
        squash={sq + boing(t, E.popper_in, 0.13) + boing(t, E.burst, 0.16) + boing(t, E.popper_back + 0.4, 0.1)} />,
    },
    {
      id: "flute", pose: flutePose, base: { lid: 0.45, brow: -0.3, browLift: 5, smile: -0.4, pupil: 1 },
      keys: [
        [L.share.start + 0.3, { lid: 0.3, brow: -0.8, browLift: 6, smile: -0.7 }],
        [L.wont.start, { lid: 0.4, brow: -0.1, browLift: 5, smile: 0.6 }],
      ],
      talkLook: { x: 0.6, y: 0.1 },
      draw: (p, face, sq, t) => <Flute x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        open={window_(t, L.sip.start, L.share.start + 0.3, 0.4)} squash={sq + boing(t, E.flute_in + 0.2, 0.1)} />,
    },
    {
      id: "sore", pose: sorePose, base: { lid: 0, brow: -0.3, browLift: 10, smile: 1, pupil: 1.25 },
      keys: [
        [E.pucker, { lid: 0.6, brow: -0.2, browLift: 7, smile: 0.9 }],
        [E.stop, { lid: 0, brow: -1, browLift: 12, smile: -0.6, pupil: 0.75 }],
        [L.tiny.start, { lid: 0.15, brow: 0.6, browLift: 5, smile: 0.2, pupil: 1 }],
        [E.contag, { lid: 0.2, brow: -0.6, browLift: 8, smile: 0.5, pupil: 1.05 }],
        [L.share.start, { lid: 0.1, brow: -0.8, browLift: 8, smile: -0.3 }],
        [L.friends.start - 0.1, { lid: 0, brow: -1, browLift: 12, smile: -0.8, pupil: 1.3 }],
        [L.wont.start + 0.3, { lid: 0.25, brow: -1, browLift: 6, smile: -1, pupil: 1.2 }],
        [L.pop.start + 0.5, { lid: 0, brow: -1, browLift: 13, smile: -0.8, pupil: 0.65 }],
        [E.dab, { lid: 0.1, brow: -0.7, browLift: 8, smile: -0.2, pupil: 1 }],
        [E.creamed, { lid: 0.3, brow: -0.3, browLift: 6, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0.1 },
      draw: (p, face, sq, t) => <ColdSore x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} cream={cream(t)}
        wave={Math.max(window_(t, L.me.start, E.stop, 0.3) * (0.5 + 0.5 * flap(t * 0.8)), 0.6 * window_(t, L.tiny.start, L.tiny.end, 0.2), 0.9 * window_(t, L.friends.start, L.friends.end, 0.2), window_(t, L.pop.start + 0.5, E.handsoff + 0.3, 0.2) * flap(t), 0.8 * window_(t, L.cupcake.start, L.cupcake.end, 0.25) * flap(t * 0.8))}
        squash={sq + boing(t, E.sore_pop, 0.16) + boing(t, E.stop, 0.12) + boing(t, E.creamed, 0.16)} />,
    },
    {
      id: "bud", pose: budPose, base: { lid: 0.15, brow: -0.2, browLift: 6, smile: 0.8, pupil: 1.05 },
      keys: [
        [L.stop.start, { lid: 0, brow: 0.7, browLift: 4, smile: -0.2 }],
        [L.tiny.start + 0.2, { lid: 0.32, brow: 0.1, browLift: 5, smile: 0.1 }],
        [L.tingle.start, { lid: 0.12, brow: -0.2, browLift: 6, smile: 0.4 }],
        [L.wont.start, { lid: 0.35, brow: 0, browLift: 5, smile: 0.4 }],
        [E.handsoff, { lid: 0.03, brow: 0.8, browLift: 3, smile: -0.2 }],
        [L.hands.start + 1.1, { lid: 0.18, brow: -0.2, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <CottonBud x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        reach={window_(t, E.dab, E.creamed + 0.3, 0.3)}
        wave={Math.max(window_(t, L.stop.start, L.stop.end, 0.2), 0.5 * window_(t, L.tingle.start, L.tingle.end, 0.3), 0.5 * window_(t, L.share.start, L.share.end, 0.3), window_(t, E.handsoff, E.handsoff + 1, 0.2), 0.6 * window_(t, E.handsoff + 1, E.dab - 0.1, 0.3) * flap(t / 2)) * (1 - window_(t, E.dab, E.creamed + 0.3, 0.3))}
        squash={sq + boing(t, E.bud_in + 0.45, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="020-cold-sores/mix.wav" actors={actors}
      captionColors={{ popper: "#FFD84D", sore: "#FFB0A8", flute: "#FFF1B8", bud: "#A9DDFF" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.75 * ramp(t, E.sore_pop, 0.5) * (1 - 0.6 * ramp(t, E.creamed, 0.8))} spotX={552} />}
      under={(t) => {
        const z = window_(t, E.zap, L.sip.start + 0.2, 0.2);
        return (
          <g>
            <Party t={t} />
            {z > 0.02 && [-150, 0, 150].map((a, i) => {
              const j = 6 * Math.sin(t * 40 + i * 2), d = `M ${552 + a + j} 868 l -30 62 l 44 -8 l -30 70 l 46 -8 l -38 74`;
              return <g key={a} opacity={z}><path d={d} stroke={OUTLINE} strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" fill="none" /><path d={d} stroke="#FFE14D" strokeWidth={15} strokeLinejoin="round" strokeLinecap="round" fill="none" /></g>;
            })}
          </g>
        );
      }}
      over={(t) => {
        const cs = popIn(t, E.coldsore, 0.35, L.tiny.end, 0.2), con = popIn(t, E.contag, 0.35, L.sip.start + 0.1, 0.25);
        const nos = popIn(t, L.share.start + 0.3, 0.35, L.friends.start + 0.2, 0.25), dab = popIn(t, L.hands.start + 1.1, 0.35, L.cupcake.start, 0.25);
        const v = window_(t, E.contag, L.sip.start + 0.3, 0.3), h = window_(t, E.pucker - 0.2, E.stop + 0.1, 0.2);
        return (
          <g>
            {v > 0.02 && [0, 1, 2, 3, 4].map((i) => {
              const q = (t * 0.5 + i / 5) % 1;
              return <Virus key={i} x={552 + (i - 2) * (30 + 60 * q) + 14 * Math.sin(t * 3 + i)} y={lerp(590, 430, q)} s={0.6 + 0.5 * q} r={18 * Math.sin(t * 4 + i)} o={v * Math.sin(Math.PI * q)} />;
            })}
            {h > 0.02 && [0, 1, 2].map((i) => {
              const q = (t * 0.8 + i / 3) % 1;
              return <path key={i} transform={`translate(${420 + i * 70 + 12 * Math.sin(t * 3 + i)} ${lerp(560, 440, q)}) scale(${0.7 + 0.5 * q})`} opacity={h * Math.sin(Math.PI * q)}
                d="M 0 20 C -44 -10 -24 -42 0 -20 C 24 -42 44 -10 0 20 Z" fill="#FF6F8E" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />;
            })}
            {cs > 0.02 && <Sign x={700} y={300} k={cs} text="COLD SORE" w={370} fill="#FFC2B0" size={62} />}
            {con > 0.02 && <Sign x={700} y={300} k={con} text="CONTAGIOUS!" w={430} fill="#D6F5A0" size={60} />}
            {nos > 0.02 && <Sign x={700} y={300} k={nos} text="DON'T SHARE" w={420} fill="#FFE9A8" size={60} />}
            {dab > 0.02 && <Sign x={700} y={300} k={dab} text="DAB, DON'T RUB" w={480} fill="#BDF2DA" size={56} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "COLD SORE RULES", titleSize: 78, footer: "Not healing after 10 days? See a GP.",
        rules: [
          { good: true, text: "CREAM AT FIRST TINGLE", at: E.rule1 },
          { good: true, text: "WASH YOUR HANDS", at: E.rule2 },
          { good: false, text: "KISSING (BABIES TOO)", at: E.rule3 },
          { good: false, text: "SHARING DRINKS OR BALM", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <CottonBud x={880} y={440 + y} s={0.56 * pop} rot={5} squash={1 + 0.05 * mouthAt(tl, frame, "bud") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "bud"), mouth: mouthAt(tl, frame, "bud"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Popper x={925 + (x - 985) * 1.7} y={1500} s={0.58} rot={-5 + 3 * Math.sin(t * 3)} burst={burstAt(t, E.peek)} wave={0.4 * flap(t * 0.6)} squash={1 + 0.06 * mouthAt(tl, frame, "popper")}
              face={{ lid: 0.15, brow: 0.3, browLift: 7, smile: 0.8, pupil: 1.1, blink: blinkAt(frame, "popper"), mouth: mouthAt(tl, frame, "popper"), lookX: -0.4, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
