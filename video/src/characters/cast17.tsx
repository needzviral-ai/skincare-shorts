import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

/** Party-loving athlete's foot fungus: a purple toadstool in a sweatband. (x, y) = bottom centre.
 *  `shades` 0..1 = holiday sunglasses pushed up on the cap, `dry` 0..1 = colour drains and cracks show. */
export const Fungus: React.FC<Base & { wave?: number; shades?: number; dry?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, shades = 0, dry = 0 }) => {
  const stem = "M -92 -214 C -104 -120 -136 -70 -128 -34 C -122 -4 -80 0 0 0 C 80 0 122 -4 128 -34 C 136 -70 104 -120 92 -214 Z";
  const cap = "M -208 -222 C -214 -352 -118 -432 0 -432 C 118 -432 214 -352 208 -222 C 206 -190 160 -186 112 -192 C 40 -202 -40 -202 -112 -192 C -160 -186 -206 -190 -208 -222 Z";
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-112} y0={-96} cx={-190} cy={-96} x1={-196} y1={-46 - 130 * wave} hand="#F1E2FF" />
      <Arm x0={112} y0={-96} cx={190} cy={-96} x1={196} y1={-46 - 130 * wave} hand="#F1E2FF" />
      <path d={stem} fill="#F1E2FF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 96 -40 C 102 -80 84 -120 78 -170" stroke="#CDB2EA" strokeWidth={14} strokeLinecap="round" fill="none" />
      <clipPath id="fungus-cap"><path d={cap} /></clipPath>
      <path d={cap} fill="#8E5BD6" />
      <g clipPath="url(#fungus-cap)">
        {[[-120, -352, 38], [8, -392, 30], [128, -340, 42], [-186, -256, 28], [196, -240, 26]].map(([a, b, r], i) => (
          <circle key={i} cx={a} cy={b} r={r} fill="#C9F06B" stroke="#6B3FB0" strokeWidth={6} />
        ))}
        <rect x={-230} y={-306} width={460} height={50} fill="#FF6F5E" stroke={OUTLINE} strokeWidth={8} />
        <path d="M -220 -281 L 220 -281" stroke="#fff" strokeWidth={10} />
        {dry > 0.02 && <path d={cap} fill="#B9AFC4" opacity={0.65 * dry} />}
        {dry > 0.02 && <path d="M -70 -430 L -52 -392 L -76 -366 L -56 -336 M 84 -424 L 66 -390 L 90 -362" stroke={OUTLINE} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={dry} />}
      </g>
      <path d={cap} fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -168 -334 C -148 -372 -112 -396 -76 -408" stroke="#C7A4F5" strokeWidth={12} strokeLinecap="round" fill="none" opacity={1 - dry} />
      {shades > 0.02 && (
        <g transform={`translate(0 -330) scale(${shades}) rotate(-5)`}>
          <path d="M -108 -14 L 108 -14" stroke={OUTLINE} strokeWidth={14} strokeLinecap="round" />
          {[-56, 56].map((a) => <path key={a} d={`M ${a - 46} -20 L ${a + 46} -20 L ${a + 38} 24 C ${a + 20} 40 ${a - 20} 40 ${a - 38} 24 Z`} fill="#2D3550" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />)}
          <path d="M -84 -4 L -66 20 M 28 -4 L 46 20" stroke="#8FD3FF" strokeWidth={9} strokeLinecap="round" />
        </g>
      )}
      <Face id="fungus" y={-130} s={0.72} eyeGap={92} eyeRx={36} eyeRy={41} mouthY={68} mouthW={74} lidColor="#D9C0F2" blush={1} teeth {...face} />
    </g>
  );
};

/** Worried little toe peeking out of a row of toes. (x, y) = bottom centre.
 *  `itch` 0..1 = red flaky patches, `cream` 0..1 = dab of cream on them, `scratch` 0..1 = scratching arm. */
export const Pinky: React.FC<Base & { itch?: number; cream?: number; scratch?: number; wave?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, itch = 0, cream = 0, scratch = 0, wave = 0, t = 0 }) => {
  const skin = "#D99468", shade = "#B87348", body = "M -150 0 C -166 -90 -170 -190 -146 -272 C -124 -342 -64 -372 0 -372 C 64 -372 124 -342 146 -272 C 170 -190 166 -90 150 0 Z";
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={150} y0={-110} cx={222} cy={-110} x1={212} y1={-50 - 150 * wave} hand={skin} />
      <clipPath id="pinky-body"><path d={body} /></clipPath>
      <path d={body} fill={skin} />
      <g clipPath="url(#pinky-body)">
        <path d="M 138 -20 C 152 -120 150 -220 112 -300" stroke={shade} strokeWidth={18} strokeLinecap="round" fill="none" />
        <ellipse cx={-140} cy={-70} rx={110} ry={120} fill="#E8484F" opacity={0.6 * itch * (1 - 0.5 * cream)} />
        {[[-122, -138, 20], [-96, -86, 15], [-128, -50, 22], [-80, -28, 17], [-30, -18, 12]].map(([a, b, r], i) => (
          <path key={i} d={`M ${a - r * itch} ${b} L ${a} ${b - r * 0.8 * itch} L ${a + r * itch} ${b - 2} L ${a + r * 0.3 * itch} ${b + r * 0.8 * itch} Z`} fill="#FFF3EC" stroke="#C93A44" strokeWidth={4 * itch} strokeLinejoin="round" />
        ))}
      </g>
      <path d={body} fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -66 -292 C -72 -336 -40 -352 0 -352 C 40 -352 72 -336 66 -292 C 34 -280 -34 -280 -66 -292 Z" fill="#58C7D9" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -42 -322 C -34 -334 -20 -338 -6 -338" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" />
      {cream > 0.02 && (
        <g transform={`translate(-112 -70) scale(${cream})`}>
          <path d="M -48 18 C -66 -6 -44 -30 -22 -26 C -18 -52 22 -54 28 -28 C 54 -30 62 2 44 18 C 30 32 -34 32 -48 18 Z" fill="#fff" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -20 -4 C -8 -16 10 -16 20 -4" stroke="#CFE3EE" strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
      )}
      <Face id="pinky" x={6} y={-194} s={0.88} eyeGap={100} eyeRx={39} eyeRy={45} mouthY={74} mouthW={60} lidColor={skin} blush={1} teeth {...face} />
      <Arm x0={-148} y0={-130} cx={-226} cy={-150} x1={-206 + 88 * scratch + 15 * scratch * Math.sin(t * 34)} y1={-60 - 150 * wave * (1 - scratch) - 20 * scratch} hand={skin} />
    </g>
  );
};

/** World-weary old gym shoe. (x, y) = bottom centre; toe points right. `stink` 0..1 = green wafts. */
export const Trainer: React.FC<Base & { stink?: number; wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, stink = 0, wave = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    {stink > 0.02 && [-104, -50, 4].map((a, i) => {
      const w = 12 * Math.sin(t * 5 + i), d = `M ${a} -300 q ${24 + w} -22 0 -44 q ${-24 - w} -22 0 -44`;
      return <g key={a} opacity={stink}><path d={d} stroke={OUTLINE} strokeWidth={22} strokeLinecap="round" fill="none" /><path d={d} stroke="#A8D84E" strokeWidth={11} strokeLinecap="round" fill="none" /></g>;
    })}
    <Arm x0={-160} y0={-120} cx={-226} cy={-120} x1={-214} y1={-60 - 90 * wave} hand="#FFD9C7" />
    <path d="M -168 -262 C -130 -236 -40 -236 2 -268 L 62 -206 C 110 -178 196 -170 218 -118 L 222 -46 L -176 -46 C -184 -120 -184 -200 -168 -262 Z" fill="#FF8A5C" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -168 -262 C -130 -236 -40 -236 2 -268 C -30 -292 -140 -292 -168 -262 Z" fill="#6E3B2C" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 142 -160 C 130 -120 132 -84 142 -48 L 222 -48 L 218 -118 C 206 -142 176 -154 142 -160 Z" fill="#FFF1E4" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    {[[18, -240], [46, -212], [78, -190]].map(([a, b]) => <path key={a} d={`M ${a - 20} ${b + 18} L ${a + 16} ${b - 12}`} stroke={OUTLINE} strokeWidth={20} strokeLinecap="round" />)}
    {[[18, -240], [46, -212], [78, -190]].map(([a, b]) => <path key={a} d={`M ${a - 20} ${b + 18} L ${a + 16} ${b - 12}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" />)}
    <path d="M -192 -56 L 232 -56 C 246 -30 236 0 206 0 L -166 0 C -192 0 -202 -28 -192 -56 Z" fill="#FFFDF6" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -160 -26 L 200 -26" stroke="#FFB08E" strokeWidth={10} strokeDasharray="34 18" strokeLinecap="round" />
    <g transform="translate(160 -128) rotate(20)">
      <rect x={-34} y={-13} width={68} height={26} rx={12} fill="#F3C98F" stroke={OUTLINE} strokeWidth={6} />
    </g>
    <Face id="trainer" x={-36} y={-164} s={0.78} eyeGap={98} eyeRx={37} eyeRy={41} mouthY={66} mouthW={58} lidColor="#E06F43" {...face} />
  </g>
);

/** Calm flip-flop (the narrator), standing upright on its heel. (x, y) = bottom centre. `towel` 0..1 = holds up a towel. */
export const Flop: React.FC<Base & { wave?: number; point?: number; towel?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, point = 0, towel = 0, t = 0 }) => {
  const sole = "M -104 -6 C -140 -70 -112 -150 -128 -250 C -146 -366 -98 -470 0 -470 C 98 -470 146 -366 128 -250 C 112 -150 140 -70 104 -6 C 70 12 -70 12 -104 -6 Z";
  const hx = -204 - 20 * point, hy = -110 - 130 * Math.max(wave, 0.7 * point, 0.8 * towel);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={118} y0={-150} cx={184} cy={-150} x1={172} y1={-84 - 40 * wave} hand="#BDF7EE" />
      <path d={sole} transform="translate(13 6)" fill="#138C86" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d={sole} fill="#2CC7BC" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -98 -330 C -94 -386 -64 -428 -24 -440" stroke="#BDF7EE" strokeWidth={13} strokeLinecap="round" fill="none" />
      {[[-62, -52], [0, -36], [62, -52], [-32, -90], [32, -90]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r={9} fill="#138C86" />)}
      {[[30, OUTLINE], [14, "#FFD84D"]].map(([w, c]) => (
        <path key={c} d="M -126 -262 C -112 -330 -50 -356 0 -392 C 50 -356 112 -330 126 -262" stroke={c as string} strokeWidth={(w as number) + 8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
      <circle cx={0} cy={-394} r={21} fill="#FF7FA5" stroke={OUTLINE} strokeWidth={8} />
      <Face id="flop" y={-226} s={0.84} eyeGap={96} eyeRx={37} eyeRy={42} mouthY={72} mouthW={60} lidColor="#22AFA5" blush={1} {...face} />
      {towel > 0.02 && (
        <g transform={`translate(${hx} ${hy}) scale(${towel}) rotate(${6 * Math.sin(t * 9)})`}>
          <path d="M -66 -14 L 66 -14 L 74 128 C 40 118 16 138 -12 128 C -36 120 -56 136 -76 126 Z" fill="#FFF3C9" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
          <path d="M -70 84 L 70 86" stroke="#FF9F5A" strokeWidth={14} />
        </g>
      )}
      <Arm x0={-118} y0={-150} cx={-184} cy={-160} x1={hx} y1={hy} hand="#BDF7EE" />
    </g>
  );
};
