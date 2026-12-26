import React from "react";
import timelineJson from "../../public/016-ingrown-hairs/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeInOut, easeOutBack, lerp, mouthAt, OUTLINE, ramp, Timeline, window_ } from "../kit/util";
import { BluntBlade, CoiledHair, FoamCan, HairTuft, LegHair, Razor, Tweezers } from "../characters/cast11";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const GROUND = SURFACE_Y + 8, HS = 0.9, COIL_Y = 985;
const flap = (t: number) => 0.5 + 0.5 * Math.sin(t * 16);
const under = (t: number) => ramp(t, E.dive, 0.3) * (1 - ramp(t, E.free - 0.1, 0.25));   // 1 = curled up in the skin
const cut = (t: number) => t > E.cut;
const razorX = (t: number) => lerp(lerp(1330, 862, easeOutBack(clamp((t - E.razor_in) / 0.65))), 206, easeInOut(clamp((t - E.swipe) / 0.55)));

const curlPose = (t: number) => {
  const p = popIn(t, E.curl_pop, 0.45), u = under(t);
  const fy = lerp(GROUND - 142 * HS, COIL_Y - 20, u);
  return { x: 540, y: GROUND, fx: 540, fy, s: p, rot: Math.sin(t * 1.9) * 2, show: p > 0.02 };
};
const razorPose = (t: number) => {
  const x = razorX(t), sw = window_(t, E.swipe, E.swipe + 0.5, 0.2);
  return { x, y: GROUND, fx: x, fy: GROUND - 246 * 0.76, s: 0.76, rot: 2.5 * Math.sin(t * 2.6) * (1 - sw) + 12 * sw, show: t > E.razor_in - 0.1 };
};
const tweezPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.tweez_in) / 0.65)), back = ramp(t, L.down.start + 0.5, 0.5);
  const x = lerp(540, 858, back);
  const y = lerp(lerp(-330, 470, enter), 188, back) - 620 * ramp(t, L.free.start - 0.5, 0.5) + 12 * Math.sin(t * 5) * (1 - back);
  return { x, y, fx: x, fy: y - 26, s: lerp(0.78, 0.64, back), rot: 3 * Math.sin(t * 2.2), show: t > E.tweez_in - 0.1 && t < L.free.start + 0.2 };
};
const foamPose = (t: number) => {
  const x = lerp(1330, 872, easeOutBack(clamp((t - E.foam_in) / 0.7)));
  return { x, y: GROUND, fx: x, fy: GROUND - 186 * 0.76, s: 0.76, rot: 1.6 * Math.sin(t * 1.7), show: t > E.foam_in - 0.1 };
};

const Sign: React.FC<{ x: number; y: number; k: number; text: string; w: number; fill?: string }> = ({ x, y, k, text, w, fill = "#FFFDF6" }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(-2)`}>
    <rect x={-w / 2} y={-52} width={w} height={104} rx={26} fill={fill} stroke={OUTLINE} strokeWidth={10} />
    <text y={21} textAnchor="middle" fontFamily="Luckiest" fontSize={58} fill={OUTLINE}>{text}</text>
  </g>
);

const STUBBLE = [300, 385, 455, 640, 715, 800];

export const Ep016IngrownHairs: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "curl", pose: curlPose, base: { lid: 0.1, brow: -0.2, browLift: 6, smile: 1, pupil: 1.1 },
      keys: [
        [L.razor_in.start + 0.4, { lid: 0, brow: -0.8, browLift: 10, smile: -0.4, pupil: 0.8 }],
        [L.closer.start, { lid: 0, brow: -1, browLift: 12, smile: -0.8, pupil: 0.65 }],
        [E.swipe + 0.1, { lid: 0.95 }],
        [L.chop.start, { lid: 0, brow: -1, browLift: 12, smile: -0.7, pupil: 0.7 }],
        [L.regrow.start, { lid: 0.4, brow: -0.3, browLift: 4, smile: 0.1, pupil: 1 }],
        [E.dive, { lid: 0.8, brow: 0.4, browLift: 2, smile: 0.4 }],
        [E.bump + 0.25, { lid: 0.05, brow: -0.8, browLift: 8, smile: -0.5, pupil: 1.25 }],
        [L.found.start + 0.2, { lid: 0, brow: -1, browLift: 11, smile: -0.8, pupil: 0.7 }],
        [L.down.end, { lid: 0.12, brow: -0.7, browLift: 7, smile: -0.2, pupil: 1.1 }],
        [L.break.start, { lid: 0.2, brow: -0.4, browLift: 6, smile: 0.5 }],
        [E.free, { lid: 0.05, brow: -0.3, browLift: 10, smile: 1, pupil: 1.2 }],
      ],
      talkLook: { x: 0, y: 0 },
      draw: (p, face, sq, t) => {
        const u = under(t), up = (p.s ?? 1) * HS * (1 - clamp(u * 2));
        return (
          <g>
            {up > 0.03 && <LegHair x={p.x} y={p.y} s={up} rot={p.rot} t={t} face={face}
              tuft={cut(t) ? 0.55 * ramp(t, E.free, 0.5) : 1} joy={ramp(t, E.free + 0.1, 0.4)}
              wave={Math.max(window_(t, L.hi.start, L.hi.start + 1.1, 0.3) * flap(t), window_(t, L.wrong.start, L.closer.end, 0.25) * (0.6 + 0.4 * flap(t)), window_(t, L.chop.start, L.chop.end, 0.2), window_(t, E.free, L.free.end + 0.2, 0.25) * (0.5 + 0.5 * flap(t)))}
              squash={sq + boing(t, E.curl_pop, 0.15) + boing(t, E.cut, 0.14) + boing(t, E.free, 0.2)} />}
            {u > 0.52 && <CoiledHair x={540} y={COIL_Y} s={u * 2 - 1} t={t} face={face} squash={sq + boing(t, E.bump, 0.1)} />}
          </g>
        );
      },
    },
    {
      id: "razor", pose: razorPose, base: { lid: 0.22, brow: 0.4, browLift: 4, smile: 1, pupil: 1 },
      keys: [
        [L.wrong.start, { lid: 0.35, brow: 0.1, browLift: 6, smile: 1 }],
        [E.swipe, { lid: 0.1, brow: 1, browLift: 2, smile: 1 }],
        [L.chop.start, { lid: 0.3, brow: -0.1, browLift: 7, smile: 1 }],
        [E.dive + 0.4, { lid: 0.1, brow: -0.5, browLift: 8, smile: 0, pupil: 0.9 }],
        [L.down.start, { lid: 0.2, brow: -0.3, browLift: 6, smile: 0.2 }],
        [E.blunt_hit, { lid: 0, brow: -0.9, browLift: 11, smile: -0.5, pupil: 0.75 }],
        [L.honest.start + 0.7, { lid: 0.42, brow: 0.2, browLift: 5, smile: 0.7, pupil: 1 }],
        [E.free, { lid: 0.2, brow: -0.4, browLift: 6, smile: 0.7 }],
      ],
      talkLook: { x: 0.5, y: 0.1 },
      draw: (p, face, sq, t) => <Razor x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.razor_in.start, L.razor_in.end, 0.3) * (0.4 + 0.6 * flap(t)), 0.8 * window_(t, L.honest.start, L.honest.end, 0.25))}
        squash={sq + boing(t, E.razor_in + 0.5, 0.12) + boing(t, E.swipe + 0.55, 0.12)} />,
    },
    {
      id: "foam", pose: foamPose, base: { lid: 0.2, brow: -0.1, browLift: 4, smile: 0.6, pupil: 1.05 },
      keys: [
        [L.down.start, { lid: 0.3, brow: 0.6, browLift: 2, smile: 0 }],
        [L.pick.start, { lid: 0.18, brow: 0.2, browLift: 4, smile: 0.1 }],
        [L.ingrown.start, { lid: 0.15, brow: -0.3, browLift: 6, smile: 0.7 }],
        [L.blunt.start, { lid: 0.4, brow: 0.4, browLift: 3, smile: 0.2 }],
        [L.break.start, { lid: 0.12, brow: -0.3, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: -0.6, y: 0.2 },
      draw: (p, face, sq, t) => <FoamCan x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        wave={Math.max(window_(t, L.down.start, L.down.end, 0.3), 0.7 * window_(t, L.ingrown.start, L.ingrown.end, 0.3) * flap(t / 2), 0.6 * window_(t, L.break.start, L.break.end, 0.3))}
        squash={sq + boing(t, E.foam_in + 0.5, 0.1)} />,
    },
    {
      id: "tweezers", pose: tweezPose, base: { lid: 0.08, brow: 0.3, browLift: 6, smile: 1, pupil: 1 },
      keys: [
        [L.down.start + 0.3, { lid: 0, brow: -0.9, browLift: 10, smile: -0.5, pupil: 0.8 }],
        [L.pick.start + 0.8, { lid: 0.3, brow: -0.8, browLift: 5, smile: -0.4, pupil: 1 }],
      ],
      talkLook: { x: 0, y: 0.8 },
      draw: (p, face, sq, t) => <Tweezers x={p.x} y={p.y} s={p.s} rot={p.rot} face={face}
        pinch={window_(t, L.found.start, L.down.start + 0.4, 0.2) * flap(t * 0.8)} squash={sq + boing(t, E.tweez_in + 0.5, 0.1)} />,
    },
  ];

  return (
    <Stage tl={tl} audio="016-ingrown-hairs/mix.wav" actors={actors}
      captionColors={{ curl: "#FFD0A0", razor: "#FFA25C", tweezers: "#CDBEFF", foam: "#8FF0E4" }}
      restFocus={{ x: 540, y: 720, s: 1.04 }}
      background={(t) => <Background redness={under(t)} />}
      under={(t) => {
        const u = under(t), rx = razorX(t), grow = ramp(t, L.regrow.start, 1.2);
        return (
          <g>
            {/* follicle of the star hair */}
            <g opacity={1 - clamp(u * 2)}>
            <path d="M 540 1150 C 536 1040 540 940 540 822" stroke={OUTLINE} strokeWidth={104} fill="none" />
            <path d="M 540 1150 C 536 1040 540 940 540 818" stroke="#D98476" strokeWidth={86} fill="none" />
            <path d="M 540 1150 L 540 818" stroke={OUTLINE} strokeWidth={54} fill="none" />
            <path d="M 540 1150 L 540 818" stroke="#A9683C" strokeWidth={36} fill="none" />
            </g>
            <ellipse cx={540} cy={1160} rx={78} ry={56} fill="#C96A5E" stroke={OUTLINE} strokeWidth={9} />
            {/* small neighbours, all growing to the right; the razor shortens them as it passes */}
            {STUBBLE.map((x, i) => {
              const h = t > E.swipe && rx < x ? lerp(0.25, 0.8, grow) : 1;
              return <path key={x} d={`M ${x} 822 q ${4 * h} ${-46 * h} ${(34 + 3 * Math.sin(t * 2 + i)) * h} ${-84 * h}`} stroke="#7C4526" strokeWidth={13} strokeLinecap="round" fill="none" />;
            })}
            {/* sore bump, with the hair looping out of the skin and back in */}
            {u > 0.02 && (
              <g opacity={clamp(u * 2)}>
                <path d="M 540 1150 C 372 1120 334 960 376 822" stroke={OUTLINE} strokeWidth={84} fill="none" />
                <path d="M 540 1150 C 372 1120 334 960 376 818" stroke="#D98476" strokeWidth={66} fill="none" />
                {([[OUTLINE, 38], ["#A9683C", 21]] as [string, number][]).map(([c, w]) => (
                  <path key={c} d="M 540 1150 C 372 1120 334 960 376 822 C 400 640 540 590 566 770" stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" />
                ))}
                <ellipse cx={540} cy={1160} rx={78} ry={56} fill="#C96A5E" stroke={OUTLINE} strokeWidth={9} />
              </g>
            )}
            {u > 0.02 && (
              <g transform={`translate(0 ${SURFACE_Y}) scale(1 ${u}) translate(0 ${-SURFACE_Y})`}>
                <path d="M 410 822 C 460 814 480 736 575 736 C 665 736 690 816 750 822 L 750 850 L 410 850 Z" fill="#F07A78" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
                <rect x={402} y={828} width={356} height={30} fill="#F07A78" />
                <path d="M 610 764 C 636 770 652 784 664 798" stroke="#FFC2BC" strokeWidth={14} strokeLinecap="round" fill="none" />
              </g>
            )}
          </g>
        );
      }}
      over={(t) => {
        const fly = clamp((t - E.cut) / 0.9);
        const arrow = popIn(t, L.wrong.start, 0.4, E.swipe, 0.2), later = popIn(t, L.chop.end + 0.1, 0.4, L.regrow.start + 1.1, 0.3);
        const tag = popIn(t, E.label, 0.4, L.blunt.start - 0.1, 0.25), blade = popIn(t, E.blunt_hit, 0.4, L.honest.end, 0.3);
        return (
          <g>
            {fly > 0 && fly < 1 && (
              <g transform={`translate(${540 + 330 * fly} ${GROUND - 300 - 420 * fly + 560 * fly * fly}) rotate(${430 * fly}) scale(${HS * (1 - 0.35 * fly)}) translate(-20 320)`} opacity={1 - ramp(t, E.cut + 0.65, 0.25)}><HairTuft /></g>
            )}
            {arrow > 0.02 && (
              <g transform={`translate(${470 + 10 * Math.sin(t * 8)} 300) scale(${arrow})`}>
                <path d="M -300 -58 L 210 -58 L 210 -108 L 330 0 L 210 108 L 210 58 L -300 58 Z" fill="#5BD07C" stroke={OUTLINE} strokeWidth={11} strokeLinejoin="round" />
                <text x={-30} y={20} textAnchor="middle" fontFamily="Luckiest" fontSize={50} fill="#fff" stroke={OUTLINE} strokeWidth={9} paintOrder="stroke">I GROW THIS WAY</text>
              </g>
            )}
            {later > 0.02 && <Sign x={540} y={330} k={later} text="A FEW DAYS LATER..." w={640} />}
            {tag > 0.02 && <Sign x={400} y={400} k={tag} text="INGROWN HAIR" w={490} fill="#FFD84D" />}
            {blade > 0.02 && <BluntBlade x={400} y={330} s={blade} t={t} />}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "SHAVING RULES", titleSize: 86, footer: "Painful or swollen? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "WARM WATER + SHAVING GEL", at: E.rule1 },
          { good: true, text: "SHAVE THE WAY HAIR GROWS", at: E.rule2 },
          { good: true, text: "SHARP RAZOR, RINSE EACH STROKE", at: E.rule3 },
          { good: false, text: "PICKING INGROWN HAIRS", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <FoamCan x={872} y={440 + y} s={0.6 * pop} rot={5} squash={1 + 0.05 * mouthAt(tl, frame, "foam") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "foam"), mouth: mouthAt(tl, frame, "foam"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Razor x={940 + (x - 985) * 1.7} y={1400} s={0.52} rot={-6 + 3 * Math.sin(t * 3)} squash={1 + 0.06 * mouthAt(tl, frame, "razor")}
              face={{ lid: 0.15, brow: -0.7, browLift: 7, smile: 0.2, pupil: 1.05, blink: blinkAt(frame, "razor"), mouth: mouthAt(tl, frame, "razor"), lookX: -0.5, lookY: 0.1 }} />
          ),
        },
      }}
    />
  );
};
