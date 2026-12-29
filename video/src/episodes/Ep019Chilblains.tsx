import React from "react";
import timelineJson from "../../public/019-chilblains/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { HotBottle, Radiator, Sock, Toe } from "../characters/cast14";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const cosy = (t: number) => popIn(t, E.wrap, 0.55);
/** cold = 1 at the start, thaws once the sock is on */
const cold = (t: number) => 1 - 0.78 * ramp(t, E.itch, 0.5) - 0.22 * ramp(t, E.snug, 0.8);
const itchy = (t: number) => ramp(t, E.itch, 0.35) * (1 - 0.55 * ramp(t, E.snug, 0.6));

const toePose = (t: number) => {
  const p = popIn(t, E.toe_pop, 0.45);
  const lean = window_(t, E.lean, E.stop + 0.1, 0.25);
  const shiver = (1 - ramp(t, E.itch, 0.4)) * (1 - lean);
  const x = 555 - 40 * lean + 3 * shiver * Math.sin(t * 40);
  return { x, y: GROUND, fx: x, fy: GROUND - 166 * 0.74, s: 0.74 * p, rot: Math.sin(t * 1.9) * 1.5 - 9 * lean + 1.2 * shiver * Math.sin(t * 37), show: p > 0.02 };
};
const radPose = (t: number) => {
  const x = lerp(lerp(-300, 226, easeOutBack(clamp((t - E.rad_in) / 0.65))), -340, ramp(t, E.rad_out, 0.45));
  return { x, y: GROUND, fx: x, fy: GROUND - 184 * 0.68, s: 0.68, rot: 1.4 * Math.sin(t * 2), show: t > E.rad_in - 0.1 && t < E.rad_out + 0.6 };
};
const hottiePose = (t: number) => {
  const x = lerp(-280, 212, easeOutBack(clamp((t - E.hottie_in + 0.35) / 0.65)));
  return { x, y: GROUND, fx: x, fy: GROUND - 188 * 0.7, s: 0.7, rot: 1.6 * Math.sin(t * 1.6) - 5 * window_(t, L.story.start, L.rules.start, 0.4), show: t > E.hottie_in - 0.4 };
};
const sockPose = (t: number) => {
  const x = lerp(1360, 896, easeOutBack(clamp((t - E.sock_in) / 0.6)));
  return { x, y: GROUND, fx: x, fy: GROUND - 222 * 0.7, s: 0.7, rot: 1.4 * Math.sin(t * 1.7), show: t > E.sock_in - 0.1 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string; size?: number }> = ({ x, y, k, text, w, fill = "#FFFDF6", size = 56 }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={size} fill={OUTLINE}>{text}</text>
  </g>
);

/** Snowy window above the radiator. */
const SnowWindow: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <clipPath id="ep19win"><rect x={70} y={110} width={330} height={360} rx={20} /></clipPath>
    <rect x={70} y={110} width={330} height={360} rx={20} fill="#6E8FD0" />
    <g clipPath="url(#ep19win)">
      <path d="M 40 440 C 120 380 190 400 250 420 C 320 380 380 400 440 430 L 440 500 L 40 500 Z" fill="#F4FAFF" stroke={OUTLINE} strokeWidth={7} />
      {Array.from({ length: 18 }).map((_, i) => {
        const q = (t * (0.16 + 0.03 * (i % 4)) + i * 0.171) % 1;
        return <circle key={i} cx={80 + (i * 97) % 320 + 14 * Math.sin(t * 1.8 + i)} cy={lerp(95, 480, q)} r={6 + (i % 3) * 3} fill="#fff" />;
      })}
    </g>
    <path d="M 235 110 L 235 470 M 70 285 L 400 285" stroke={OUTLINE} strokeWidth={24} />
    <path d="M 235 110 L 235 470 M 70 285 L 400 285" stroke="#fff" strokeWidth={10} />
    <rect x={70} y={110} width={330} height={360} rx={20} fill="none" stroke={OUTLINE} strokeWidth={30} />
    <rect x={70} y={110} width={330} height={360} rx={20} fill="none" stroke="#fff" strokeWidth={14} />
    <rect x={44} y={468} width={382} height={34} rx={14} fill="#fff" stroke={OUTLINE} strokeWidth={9} />
  </g>
);

export const Ep019Chilblains: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "rad", pose: radPose, base: { lid: 0.1, brow: -0.2, browLift: 9, smile: 1, pupil: 1.1 },
      keys: [
        [L.stop.start + 0.2, { lid: 0, brow: -0.8, browLift: 11, smile: -0.3, pupil: 0.85 }],
        [L.rude.start, { lid: 0.18, brow: 0.8, browLift: 4, smile: -0.2, pupil: 1 }],
        [L.fast.start + 0.5, { lid: 0.1, brow: -0.7, browLift: 8, smile: -0.5 }],
        [L.patches.start + 0.6, { lid: 0.35, brow: -1, browLift: 5, smile: -0.8 }],
      ],
      talkLook: { x: 0.6, y: 0.1 },
      draw: (p, face, sq, t) => <Radiator x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face}
        heat={window_(t, E.rad_in + 0.4, L.patches.start, 0.3)}
        wave={Math.max(window_(t, L.toasty.start, E.stop, 0.3) * (0.5 + 0.5 * flap(t * 0.7)), 0.7 * window_(t, L.rude.start, L.rude.end, 0.25))}
        squash={sq + boing(t, E.rad_in + 0.5, 0.1) + boing(t, L.rude.start, 0.1)} />,
    },
    {
      id: "hottie", pose: hottiePose, base: { lid: 0.42, brow: -0.3, browLift: 5, smile: 0, pupil: 1 },
      keys: [
        [L.toohot.start + 0.4, { lid: 0.3, brow: -0.8, browLift: 6, smile: -0.5 }],
        [L.story.start, { lid: 0.52, brow: -0.2, browLift: 3, smile: -0.3 }],
        [L.duvet.start, { lid: 0.3, brow: -0.2, browLift: 7, smile: 0.7 }],
      ],
      talkLook: { x: 0.6, y: 0.1 },
      draw: (p, face, sq, t) => <HotBottle x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        open={window_(t, L.cuddle.start, L.toohot.start + 0.5, 0.4)} squash={sq + boing(t, E.hottie_in + 0.2, 0.12)} />,
    },
    {
      id: "toe", pose: toePose, base: { lid: 0.12, brow: -0.9, browLift: 8, smile: -0.6, pupil: 0.85 },
      keys: [
        [L.toasty.start + 0.3, { lid: 0, brow: -0.3, browLift: 11, smile: 0.9, pupil: 1.2 }],
        [E.lean, { lid: 0.65, brow: -0.2, browLift: 7, smile: 1 }],
        [E.stop, { lid: 0, brow: -1, browLift: 12, smile: -0.7, pupil: 0.7 }],
        [L.rude.start, { lid: 0.1, brow: -0.6, browLift: 7, smile: -0.2, pupil: 1 }],
        [L.what.start - 0.1, { lid: 0, brow: -1, browLift: 12, smile: -0.5, pupil: 0.75 }],
        [L.patches.start + 0.5, { lid: 0.1, brow: -1, browLift: 8, smile: -0.8, pupil: 0.85 }],
        [L.toohot.start, { lid: 0.15, brow: -0.6, browLift: 6, smile: -0.2, pupil: 1 }],
        [L.scratch.start, { lid: 0.2, brow: -0.7, browLift: 8, smile: 0.7, pupil: 1.2 }],
        [E.noscratch, { lid: 0, brow: -1, browLift: 11, smile: -0.6, pupil: 0.8 }],
        [L.slowly.start + 0.2, { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.4, pupil: 1.05 }],
        [E.snug, { lid: 0.4, brow: -0.2, browLift: 9, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0.1 },
      draw: (p, face, sq, t) => <Toe x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} face={face} cold={cold(t)} itchy={itchy(t)} cosy={cosy(t)}
        wave={Math.max(window_(t, L.cold.start, L.cold.end, 0.3) * (0.4 + 0.4 * flap(t * 0.8)), window_(t, E.stop, E.stop + 0.6, 0.15), 0.8 * window_(t, L.what.start, L.what.end, 0.2))}
        scratch={window_(t, L.scratch.start + 0.1, E.noscratch + 0.1, 0.2)}
        squash={sq + boing(t, E.toe_pop, 0.15) + boing(t, E.stop, 0.13) + boing(t, E.noscratch, 0.1) + boing(t, E.snug, 0.14)} />,
    },
    {
      id: "sock", pose: sockPose, base: { lid: 0.15, brow: -0.2, browLift: 6, smile: 0.8, pupil: 1.05 },
      keys: [
        [L.stop.start, { lid: 0, brow: 0.7, browLift: 4, smile: -0.2 }],
        [L.rude.start + 0.3, { lid: 0.3, brow: 0.1, browLift: 5, smile: 0.2 }],
        [L.fast.start, { lid: 0.15, brow: -0.2, browLift: 6, smile: 0.6 }],
        [L.toohot.start, { lid: 0.15, brow: -0.7, browLift: 6, smile: 0.4 }],
        [E.noscratch, { lid: 0.05, brow: 0.8, browLift: 3, smile: -0.2 }],
        [L.slowly.start, { lid: 0.18, brow: -0.2, browLift: 6, smile: 1 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <Sock x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.stop.start, L.stop.end, 0.2), 0.6 * window_(t, L.fast.start, L.fast.end, 0.3), 0.6 * window_(t, L.patches.start, L.patches.end, 0.3) * flap(t / 2), window_(t, E.noscratch, L.noscratch.end, 0.2), 0.8 * window_(t, L.slowly.start, E.snug, 0.3))}
        squash={sq + boing(t, E.sock_in + 0.45, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="019-chilblains/mix.wav" actors={actors}
      captionColors={{ toe: "#FFD9C4", rad: "#FFB03A", hottie: "#FF9DB3", sock: "#8DF0C4" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={0.7 * itchy(t)} spotX={555} />}
      under={(t) => {
        // the vessel under the skin suddenly widens when the skin warms too fast
        const wide = window_(t, E.toofast, L.patches.end, 0.4), w = 40 + 10 * Math.sin(t * 9);
        const d = "M -20 1300 C 250 1240 400 1380 640 1300 S 1000 1250 1100 1320";
        return (
          <g>
            <g transform="translate(36 0)"><SnowWindow t={t} /></g>
            {wide > 0.02 && (
              <g>
                <path d={d} stroke={OUTLINE} strokeWidth={26 + (w + 16) * wide} fill="none" />
                <path d={d} stroke="#F0394F" strokeWidth={26 + w * wide} fill="none" />
                <path d={d} stroke="#FF8B96" strokeWidth={10 * wide} strokeDasharray="44 60" strokeDashoffset={-t * 420} strokeLinecap="round" fill="none" />
              </g>
            )}
          </g>
        );
      }}
      over={(t) => {
        const fast = popIn(t, E.toofast, 0.35, E.chil - 0.12, 0.12), chil = popIn(t, E.chil, 0.35, L.patches.start + 0.3, 0.25);
        const itch = popIn(t, L.patches.start + 0.45, 0.35, L.patches.end, 0.25), slow = popIn(t, L.slowly.start + 0.15, 0.35, L.duvet.start, 0.25);
        const z = window_(t, L.duvet.start, L.rules.start, 0.3);
        return (
          <g>
            {fast > 0.02 && <Sign x={728} y={310} k={fast} text="TOO FAST!" w={350} fill="#FFB199" size={60} />}
            {chil > 0.02 && <Sign x={728} y={310} k={chil} text="CHILBLAINS" w={400} fill="#D9C2FF" size={62} />}
            {itch > 0.02 && <Sign x={728} y={310} k={itch} text="ITCHY + SWOLLEN" w={490} fill="#FFC2CF" size={54} />}
            {slow > 0.02 && <Sign x={728} y={310} k={slow} text="NICE AND SLOW" w={450} fill="#BDF2DA" size={54} />}
            {z > 0.02 && [0, 1, 2].map((i) => {
              const q = (t * 0.6 + i / 3) % 1;
              return <path key={i} transform={`translate(${470 + i * 90 + 14 * Math.sin(t * 3 + i)} ${lerp(470, 330, q)}) scale(${0.7 + 0.5 * q})`} opacity={z * Math.sin(Math.PI * q)}
                d="M 0 20 C -44 -10 -24 -42 0 -20 C 24 -42 44 -10 0 20 Z" fill="#FF6F8E" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />;
            })}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "COLD TOE RULES", titleSize: 84, footer: "Diabetic or no better in 3 weeks? See a GP.",
        rules: [
          { good: true, text: "WARM UP SLOWLY", at: E.rule1 },
          { good: true, text: "WARM SOCKS, ROOMY SHOES", at: E.rule2 },
          { good: false, text: "FEET ON THE RADIATOR", at: E.rule3 },
          { good: false, text: "SCRATCHING OR PICKING", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Sock x={880} y={440 + y} s={0.56 * pop} rot={5} squash={1 + 0.05 * mouthAt(tl, frame, "sock") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "sock"), mouth: mouthAt(tl, frame, "sock"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Radiator x={925 + (x - 985) * 1.7} y={1500} s={0.56} rot={-5 + 3 * Math.sin(t * 3)} t={t} towel squash={1 + 0.06 * mouthAt(tl, frame, "rad")}
              face={{ lid: 0.18, brow: 0.5, browLift: 6, smile: 0.5, pupil: 1.1, blink: blinkAt(frame, "rad"), mouth: mouthAt(tl, frame, "rad"), lookX: -0.4, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
