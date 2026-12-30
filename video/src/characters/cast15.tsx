import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const CONFETTI = ["#FFD84D", "#FF6F8E", "#5CC8FF", "#6EDC9A", "#C79BFF"];

/** Loud party popper. (x, y) = bottom centre. `burst` 0..1 = progress of a streamer burst (0 or 1 = nothing showing). */
export const Popper: React.FC<Base & { wave?: number; burst?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, burst = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    {burst > 0 && burst < 1 && (
      <g opacity={Math.min(1, (1 - burst) * 3)}>
        {[-150, -76, 0, 76, 150].map((a, i) => {
          const h = 190 * Math.sqrt(burst);
          const d = `M ${a * 0.5} -330 q ${28} ${-h * 0.3} 0 ${-h * 0.5} q -28 ${-h * 0.25} ${a * 0.5 * burst} ${-h * 0.5}`;
          return <g key={a}><path d={d} stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" fill="none" /><path d={d} stroke={CONFETTI[i]} strokeWidth={13} strokeLinecap="round" fill="none" /></g>;
        })}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = -Math.PI * (0.12 + 0.76 * (i / 15)), r = (150 + (i % 4) * 48) * Math.sqrt(burst);
          return <rect key={i} x={-12} y={-8} width={24} height={16} rx={4} fill={CONFETTI[i % 5]} stroke={OUTLINE} strokeWidth={5}
            transform={`translate(${Math.cos(a) * r} ${-330 + Math.sin(a) * r + 90 * burst * burst}) rotate(${i * 47 + burst * 420})`} />;
        })}
      </g>
    )}
    <Arm x0={-98} y0={-150} cx={-190} cy={-150} x1={-196} y1={-90 - 150 * wave} hand="#FFE9A8" />
    <Arm x0={98} y0={-150} cx={194} cy={-150} x1={204} y1={-90 - 150 * wave} hand="#FFE9A8" />
    <path d="M 30 -14 C 74 -40 92 -6 122 -20" stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" fill="none" />
    <circle cx={138} cy={-22} r={16} fill="none" stroke={OUTLINE} strokeWidth={17} />
    <circle cx={138} cy={-22} r={16} fill="none" stroke="#FF6F8E" strokeWidth={7} />
    <clipPath id="popbody"><path d="M -166 -322 L 166 -322 L 50 0 L -50 0 Z" /></clipPath>
    <path d="M -166 -322 L 166 -322 L 50 0 L -50 0 Z" fill="#7A5CE0" />
    <g clipPath="url(#popbody)">
      <path d="M -190 -20 L 190 -90 L 190 -40 L -190 30 Z" fill="#FFD84D" />
      <path d="M 100 -340 L 180 -340 L 60 10 L 20 10 Z" fill="#5A3FBC" opacity={0.55} />
    </g>
    <path d="M -166 -322 L 166 -322 L 50 0 L -50 0 Z" fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <rect x={-182} y={-352} width={364} height={50} rx={20} fill="#FFD84D" stroke={OUTLINE} strokeWidth={10} />
    {[-130, -65, 0, 65, 130].map((a) => <circle key={a} cx={a} cy={-327} r={9} fill="#FF6F8E" />)}
    <Face id="popper" y={-206} s={0.84} eyeGap={96} eyeRx={37} eyeRy={41} mouthY={70} mouthW={74} lidColor="#7A5CE0" teeth {...face} />
  </g>
);

/** Needy, over-friendly cold sore: a cluster of little blisters. (x, y) = bottom centre. `cream` 0..1 = cupcake swirl on top. */
export const ColdSore: React.FC<Base & { wave?: number; cream?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, cream = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-158} y0={-90} cx={-226} cy={-96} x1={-222} y1={-40 - 150 * wave} hand="#FF9DA0" />
    <Arm x0={158} y0={-90} cx={226} cy={-96} x1={222} y1={-40 - 150 * wave} hand="#FF9DA0" />
    {[[-104, -222, 52], [104, -220, 50], [-44, -272, 58], [52, -274, 54]].map(([a, b, r], i) => (
      <g key={i} transform={`translate(${a} ${b}) scale(${1 + 0.035 * Math.sin(t * 5 + i * 1.9)})`}>
        <circle r={r} fill="#FFC2B0" stroke={OUTLINE} strokeWidth={10} />
        <path d={`M ${-r * 0.5} ${-r * 0.2} C ${-r * 0.45} ${-r * 0.5} ${-r * 0.2} ${-r * 0.62} 0 ${-r * 0.62}`} stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" />
      </g>
    ))}
    <path d="M -196 0 C -204 -70 -190 -130 -168 -170 C -140 -236 -70 -258 0 -258 C 70 -258 140 -236 168 -170 C 190 -130 204 -70 196 0 Z" fill="#F0656B" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 168 -40 C 170 -90 160 -130 142 -160" stroke="#C93F50" strokeWidth={14} strokeLinecap="round" fill="none" />
    {[[-160, -44, 13], [-138, -20, 9], [134, -22, 11], [-154, -128, 10]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="#FFC2B0" stroke="#C93F50" strokeWidth={5} />)}
    <Face id="sore" y={-150} s={0.86} eyeGap={98} eyeRx={38} eyeRy={43} mouthY={72} mouthW={66} lidColor="#F0656B" blush={1} teeth {...face} />
    {cream > 0.02 && (
      <g transform={`translate(0 -216) scale(${cream})`}>
        <path d="M -168 14 C -196 -14 -166 -52 -126 -46 C -138 -86 -92 -106 -62 -92 C -62 -128 -22 -138 2 -168 C 14 -136 62 -128 60 -92 C 96 -106 136 -84 126 -46 C 166 -52 196 -14 168 14 C 140 34 112 10 84 -4 C 40 8 -40 8 -84 -4 C -112 10 -140 34 -168 14 Z" fill="#FFFDF6" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
        <path d="M -112 -42 C -50 -20 50 -20 108 -44 M -54 -90 C -20 -76 24 -76 54 -90" stroke="#D8E4EE" strokeWidth={10} strokeLinecap="round" fill="none" />
      </g>
    )}
  </g>
);

/** Deadpan champagne flute covered in other people's lip prints. (x, y) = bottom centre. */
export const Flute: React.FC<Base & { open?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, open = 0, t = 0 }) => {
  const bowl = "M -128 -430 L 128 -430 C 140 -290 116 -140 0 -112 C -116 -140 -140 -290 -128 -430 Z";
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-108} y0={-220} cx={-180} cy={-214} x1={-172} y1={-150 - 70 * open} hand="#FFF3C4" />
      <Arm x0={108} y0={-220} cx={184} cy={-214} x1={176} y1={-150 - 70 * open} hand="#FFF3C4" />
      <rect x={-12} y={-120} width={24} height={100} fill="#DDF1F8" stroke={OUTLINE} strokeWidth={9} />
      <path d="M -96 0 C -90 -26 -30 -34 0 -34 C 30 -34 90 -26 96 0 Z" fill="#DDF1F8" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <clipPath id="flutebowl"><path d={bowl} /></clipPath>
      <path d={bowl} fill="#E9F7FC" />
      <g clipPath="url(#flutebowl)">
        <rect x={-150} y={-366 + 4 * Math.sin(t * 3)} width={300} height={300} fill="#FFD774" />
        {Array.from({ length: 9 }).map((_, i) => {
          const q = (t * (0.22 + 0.04 * (i % 3)) + i * 0.137) % 1;
          return <circle key={i} cx={-100 + (i * 61) % 200} cy={-120 - 240 * q} r={5 + (i % 3) * 2} fill="#FFF6D6" />;
        })}
      </g>
      <path d="M 104 -396 C 108 -330 104 -270 88 -226" stroke="#fff" strokeWidth={12} strokeLinecap="round" fill="none" />
      <path d={bowl} fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {[[-74, -396, -10, "#E8406A"], [4, -392, 6, "#B5367F"], [74, -398, 12, "#F0653F"]].map(([a, b, r, c], i) => (
        <g key={i} transform={`translate(${a} ${b}) rotate(${r}) scale(0.95)`} fill={c as string}>
          <path d="M -30 0 C -20 -18 -8 -18 0 -10 C 8 -18 20 -18 30 0 C 14 -4 -14 -4 -30 0 Z" />
          <path d="M -28 5 C -12 2 12 2 28 5 C 16 22 -16 22 -28 5 Z" />
        </g>
      ))}
      <Face id="flute" y={-276} s={0.78} eyeGap={96} eyeRx={37} eyeRy={42} mouthY={72} mouthW={56} lidColor="#FFD774" {...face} />
    </g>
  );
};

/** Calm cotton bud (the narrator) holding a tube of cream. (x, y) = bottom centre. `reach` 0..1 stretches the tube toward the left. */
export const CottonBud: React.FC<Base & { wave?: number; reach?: number; tube?: boolean }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, reach = 0, tube = true }) => {
  const hx = -138 - 90 * reach, hy = -96 - 150 * wave - 270 * reach;
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={14} y0={-150} cx={92} cy={-160} x1={116} y1={-96} hand="#BFE6FF" />
      <rect x={-20} y={-200} width={40} height={170} fill="#5CB8F2" stroke={OUTLINE} strokeWidth={10} />
      <path d="M 8 -180 L 8 -60" stroke="#2F8CCB" strokeWidth={9} strokeLinecap="round" />
      <path d="M -40 -62 C -54 -20 -34 0 0 0 C 34 0 54 -20 40 -62 C 26 -76 -26 -76 -40 -62 Z" fill="#fff" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -52 -178 C -120 -186 -158 -240 -148 -300 C -158 -368 -110 -428 -48 -434 C -18 -452 22 -452 50 -434 C 112 -426 158 -366 148 -300 C 158 -238 118 -184 52 -178 C 20 -166 -20 -166 -52 -178 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 118 -232 C 132 -262 134 -300 126 -334 M 92 -206 C 100 -212 106 -218 110 -224" stroke="#CFE0EC" strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M -108 -372 C -96 -392 -78 -406 -56 -412 M -22 -422 C -8 -426 6 -426 18 -422" stroke="#DCE8F1" strokeWidth={11} strokeLinecap="round" fill="none" />
      <Face id="bud" y={-318} s={0.9} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={74} mouthW={60} lidColor="#E6EFF6" blush={1} {...face} />
      <Arm x0={-14} y0={-150} cx={-100} cy={-150 - 60 * reach} x1={hx} y1={hy} hand="#BFE6FF" />
      {tube && (
        <g transform={`translate(${hx} ${hy}) rotate(${-14 - 112 * reach})`}>
          <rect x={-15} y={-106} width={30} height={26} rx={6} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={8} />
          <path d="M -30 -82 L 30 -82 L 38 22 L -38 22 Z" fill="#6EDC9A" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
          <rect x={-42} y={16} width={84} height={16} rx={5} fill="#3DAE70" stroke={OUTLINE} strokeWidth={7} />
          <path d="M 0 -58 L 0 -10 M -24 -34 L 24 -34" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
          <circle cx={-34} cy={2} r={17} fill="#BFE6FF" stroke={OUTLINE} strokeWidth={7} />
        </g>
      )}
    </g>
  );
};
