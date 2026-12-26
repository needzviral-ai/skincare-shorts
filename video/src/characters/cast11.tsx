import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const HAIR = "#A9683C", HAIR_DARK = "#7C4526", HAIR_LIGHT = "#D79A66";
const TUFT = "M -78 -226 C -84 -330 -40 -400 40 -420 C 104 -436 156 -400 146 -350 C 138 -312 92 -312 90 -344 C 60 -322 74 -270 78 -226 Z";

/** The bit of hair that gets shaved off (also used flying through the air). */
export const HairTuft: React.FC = () => (
  <g>
    <path d={TUFT} fill={HAIR} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -46 -250 C -44 -320 -8 -368 44 -386" stroke={HAIR_LIGHT} strokeWidth={13} strokeLinecap="round" fill="none" />
    <path d="M 34 -244 C 26 -286 34 -318 54 -340" stroke={HAIR_DARK} strokeWidth={9} strokeLinecap="round" fill="none" />
  </g>
);

/** A leg hair standing in its follicle. (x, y) = where it meets the skin. `tuft` 0..1 = how much of the top is there. */
export const LegHair: React.FC<Base & { tuft?: number; wave?: number; joy?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, tuft = 1, wave = 0, joy = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-76} y0={-84} cx={-150} cy={-84} x1={-146} y1={-36 - wave * 130} hand={HAIR_LIGHT} />
    <Arm x0={76} y0={-84} cx={150} cy={-84} x1={146} y1={-36 - wave * 130} hand={HAIR_LIGHT} />
    {tuft > 0.02 && <g transform={`translate(0 -222) rotate(${3 * Math.sin(t * 2.6)}) scale(${tuft}) translate(0 222)`}><HairTuft /></g>}
    <path d="M -66 14 C -84 -60 -92 -160 -82 -236 L 82 -250 C 92 -160 84 -60 66 14 Z" fill={HAIR} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    {tuft < 0.98 && <path d="M -82 -236 L 82 -250 L 74 -226 L -76 -214 Z" fill="#F0C79A" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />}
    <path d="M -66 -40 C -72 -70 -74 -96 -74 -118" stroke={HAIR_LIGHT} strokeWidth={12} strokeLinecap="round" fill="none" />
    <path d="M 66 -20 C 74 -80 76 -130 72 -190" stroke={HAIR_DARK} strokeWidth={13} strokeLinecap="round" fill="none" />
    <Face id="curl" y={-142} s={0.8} eyeGap={92} eyeRx={36} eyeRy={42} mouthY={72} mouthW={54} lidColor={HAIR} {...face} />
    {joy > 0.02 && [[-170, -250], [190, -260], [-130, -370]].map(([a, b], i) => (
      <path key={i} transform={`translate(${a} ${b}) scale(${joy * (0.9 + 0.25 * Math.sin(t * 6 + i))})`}
        d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
    ))}
  </g>
);

/** The same hair curled up in a sore bump under the skin. (x, y) = centre of the coil. */
export const CoiledHair: React.FC<Base & { t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <ellipse rx={178} ry={150} fill="#D9536A" stroke={OUTLINE} strokeWidth={10} />
    <ellipse rx={158} ry={130} fill="#8E2B45" />
    <g transform={`rotate(${2 * Math.sin(t * 3)})`}>
      <circle r={112} fill={HAIR} stroke={OUTLINE} strokeWidth={10} />
      <path d="M -96 -46 C -66 -104 10 -120 62 -86" stroke={HAIR_LIGHT} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M 98 28 C 82 84 20 112 -34 96 C -64 86 -84 66 -92 40" stroke={HAIR_DARK} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d="M 26 -108 C 20 -140 26 -168 34 -196" stroke={OUTLINE} strokeWidth={38} strokeLinecap="round" fill="none" />
      <path d="M 24 -96 C 20 -140 26 -168 34 -196" stroke={HAIR} strokeWidth={21} strokeLinecap="round" fill="none" />
      <path d="M 84 -52 C 112 0 88 66 30 84 C -10 94 -50 82 -70 54" stroke={HAIR_DARK} strokeWidth={9} strokeLinecap="round" fill="none" />
    </g>
    <Face id="curl" y={-20} s={0.8} eyeGap={92} eyeRx={36} eyeRy={42} mouthY={70} mouthW={54} lidColor={HAIR} {...face} />
  </g>
);

/** Rusty, overconfident razor that stands on its blade head. (x, y) = bottom centre. */
export const Razor: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-88} y0={-180} cx={-166} cy={-176} x1={-158} y1={-120 - 140 * wave} hand="#FF8A3D" />
    <Arm x0={88} y0={-180} cx={166} cy={-176} x1={158} y1={-120 - 140 * wave} hand="#FF8A3D" />
    <path d="M -92 -92 C -108 -210 -100 -330 -66 -396 C -46 -430 46 -430 66 -396 C 100 -330 108 -210 92 -92 Z" fill="#FF8A3D" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 78 -130 C 88 -220 82 -310 56 -370" stroke="#D9621B" strokeWidth={15} strokeLinecap="round" fill="none" />
    {[-392, -368, -344].map((a) => <path key={a} d={`M -34 ${a} L 34 ${a}`} stroke="#7A3310" strokeWidth={10} strokeLinecap="round" />)}
    <rect x={-150} y={-104} width={300} height={98} rx={24} fill="#5B6B86" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -130 -84 L 130 -84" stroke="#8FA1BF" strokeWidth={12} strokeLinecap="round" />
    <path d="M -132 -58 L 132 -58 L 132 -34 L 112 -26 L 96 -36 L 70 -24 L 44 -36 L 22 -26 L -8 -36 L -30 -24 L -62 -36 L -86 -26 L -110 -36 L -132 -28 Z" fill="#DDE4EE" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
    {[[-96, -46, 15], [-20, -48, 11], [54, -44, 17], [108, -48, 9]].map(([a, b, r]) => <ellipse key={a} cx={a} cy={b} rx={r} ry={9} fill="#B4551F" />)}
    <Face id="razor" y={-246} s={0.82} eyeGap={92} eyeRx={36} eyeRy={42} mouthY={70} mouthW={70} lidColor="#FF8A3D" teeth {...face} />
  </g>
);

/** Nosy tweezers, tips pointing down. (x, y) = centre of the face plate. `pinch` 0..1 closes the tips. */
export const Tweezers: React.FC<Base & { pinch?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, pinch = 0 }) => {
  const g = 58 - 48 * pinch;
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-104} y0={10} cx={-166} cy={14} x1={-160} y1={-46} hand="#B9A4FF" />
      <Arm x0={104} y0={10} cx={166} cy={14} x1={160} y1={-46} hand="#B9A4FF" />
      {[-1, 1].map((k) => (
        <path key={k} d={`M ${k * 104} 40 C ${k * 100} 130 ${k * (g + 24)} 190 ${k * g} 252 L ${k * (g - 12)} 252 C ${k * (g - 4)} 190 ${k * 34} 130 ${k * 26} 60 Z`}
          fill="#9C82F2" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      ))}
      <path d="M -108 60 C -122 -40 -92 -138 0 -142 C 92 -138 122 -40 108 60 C 70 92 -70 92 -108 60 Z" fill="#B9A4FF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 90 40 C 98 -30 78 -92 34 -114" stroke="#8D74E0" strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M -84 -34 C -78 -70 -62 -94 -40 -108" stroke="#E4DBFF" strokeWidth={12} strokeLinecap="round" fill="none" />
      <Face id="tweezers" y={-32} s={0.82} eyeGap={92} eyeRx={36} eyeRy={42} mouthY={70} mouthW={62} lidColor="#B9A4FF" {...face} />
    </g>
  );
};

/** Calm can of shaving gel with a foam hairdo. (x, y) = bottom centre. */
export const FoamCan: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-112} y0={-120} cx={-180} cy={-120} x1={-168} y1={-70 - 140 * wave} hand="#fff" />
    <Arm x0={112} y0={-120} cx={180} cy={-120} x1={168} y1={-70 - 140 * wave} hand="#fff" />
    <rect x={-118} y={-300} width={236} height={300} rx={36} fill="#37BFB0" stroke={OUTLINE} strokeWidth={10} />
    <rect x={-113} y={-66} width={226} height={30} fill="#fff" />
    <path d="M 90 -256 L 90 -84" stroke="#23978B" strokeWidth={15} strokeLinecap="round" />
    <path d="M -92 -250 L -92 -206" stroke="#B5F0E8" strokeWidth={13} strokeLinecap="round" />
    <path d="M -126 -290 C -166 -318 -140 -366 -98 -356 C -104 -404 -40 -420 -18 -390 C 0 -446 78 -434 70 -384 C 116 -396 142 -346 112 -326 C 146 -300 118 -276 92 -284 C 60 -262 30 -270 14 -284 C -12 -262 -46 -266 -62 -284 C -84 -266 -110 -272 -126 -290 Z" fill="#fff" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -76 -322 q 22 -20 42 0 M 10 -350 q 24 -20 44 2" stroke="#BFE0EE" strokeWidth={10} strokeLinecap="round" fill="none" />
    <Face id="foam" y={-186} s={0.86} eyeGap={96} eyeRx={36} eyeRy={41} mouthY={70} mouthW={60} lidColor="#37BFB0" blush={1} {...face} />
  </g>
);

/** Magnified blunt, rusty blade edge. (x, y) = centre. */
export const BluntBlade: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${2 * Math.sin(t * 7)})`}>
    <clipPath id="blunt-lens"><circle r={136} /></clipPath>
    <circle r={140} fill="#FFE27A" />
    <g clipPath="url(#blunt-lens)">
      <path d="M -160 -160 L 160 -160 L 160 34 L 122 54 L 96 20 L 62 62 L 30 26 L 2 50 L -34 14 L -62 58 L -96 24 L -124 52 L -160 30 Z" fill="#DDE4EE" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -160 -60 L 160 -60" stroke="#A9B5C8" strokeWidth={12} />
      {[[-80, -10, 30], [6, -4, 22], [84, -18, 34], [-20, -96, 18]].map(([a, b, r]) => <ellipse key={a} cx={a} cy={b} rx={r} ry={r * 0.7} fill="#B4551F" />)}
    </g>
    <circle r={140} fill="none" stroke={OUTLINE} strokeWidth={12} />
  </g>
);
