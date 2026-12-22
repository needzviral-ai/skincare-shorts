import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const SKIN = "#FBCBA8";
const NOSE = "M -84 -330 C -96 -250 -108 -190 -140 -150 C -214 -130 -226 -10 -150 0 C -110 6 -90 -4 -66 -10 C -30 12 30 12 66 -10 C 90 -4 110 6 150 0 C 226 -10 214 -130 140 -150 C 108 -190 96 -250 84 -330 C 60 -366 -60 -366 -84 -330 Z";

/** A nose in a Santa hat. (x, y) = bottom centre. `burn` 0..1 = red + steam, `calm` 0..1 = sparkles. */
export const Nose: React.FC<Base & { burn?: number; calm?: number; wave?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, burn = 0, calm = 0, wave = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-176} y0={-90} cx={-250} cy={-90} x1={-232} y1={-30 - wave * 150 - burn * 90 + burn * 10 * Math.sin(t * 28)} hand={SKIN} />
    <Arm x0={176} y0={-90} cx={250} cy={-90} x1={232} y1={-30 - burn * 90 - burn * 10 * Math.sin(t * 28)} hand={SKIN} />
    <path d={NOSE} fill={SKIN} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    {burn > 0.02 && <path d={NOSE} fill="#FF3B3B" opacity={0.5 * burn} />}
    <path d="M -128 -120 C -108 -100 -104 -66 -112 -44 M 128 -120 C 108 -100 104 -66 112 -44" stroke="#D98F72" strokeWidth={9} strokeLinecap="round" fill="none" />
    <ellipse cx={-70} cy={-30} rx={27} ry={14} fill="#7A3B32" stroke={OUTLINE} strokeWidth={6} transform="rotate(-10 -70 -30)" />
    <ellipse cx={70} cy={-30} rx={27} ry={14} fill="#7A3B32" stroke={OUTLINE} strokeWidth={6} transform="rotate(10 70 -30)" />
    <ellipse cx={-168} cy={-82} rx={12} ry={24} fill="#fff" opacity={0.5} transform="rotate(20 -168 -82)" />
    {/* steam puffs while burning */}
    {burn > 0.05 && [-1, 1].map((sg) => [0, 1].map((i) => {
      const k = (t * 1.3 + i * 0.5) % 1;
      return <circle key={`${sg}${i}`} cx={sg * (150 + k * 60)} cy={-215 - k * 110} r={12 + 16 * k} fill="#fff" stroke={OUTLINE} strokeWidth={5} opacity={burn * (1 - k)} />;
    }))}
    {/* Santa hat */}
    <g transform={`translate(0 -330) rotate(${3 * Math.sin(t * 2.3)})`}>
      <path d="M -100 0 C -84 -90 -20 -150 60 -138 C 120 -128 150 -90 158 -44 C 130 -72 110 -78 88 -66 C 96 -40 100 -20 100 0 Z" fill="#E8413F" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <circle cx={158} cy={-30} r={27} fill="#fff" stroke={OUTLINE} strokeWidth={8} />
      <rect x={-122} y={-26} width={244} height={50} rx={25} fill="#fff" stroke={OUTLINE} strokeWidth={9} />
    </g>
    {calm > 0.02 && [[-215, -290], [220, -250], [-190, -400]].map(([gx, gy], i) => (
      <path key={i} transform={`translate(${gx} ${gy}) scale(${calm * (0.9 + 0.25 * Math.sin(t * 6 + i))})`}
        d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
    ))}
    <Face id="nose" y={-212} s={0.84} eyeGap={98} eyeRx={36} eyeRy={42} mouthY={74} mouthW={60} lidColor={SKIN} {...face} />
  </g>
);

/** Over-excited gift box. (x, y) = bottom centre. `open` 0..1 lifts the lid. */
export const GiftBox: React.FC<Base & { open?: number; wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, open = 0, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-150} y0={-120} cx={-215} cy={-110} x1={-205} y1={-60 - wave * 160} hand="#fff" />
    <Arm x0={150} y0={-120} cx={215} cy={-110} x1={205} y1={-60 - wave * 160} hand="#fff" />
    {open > 0.02 && <rect x={-140} y={-300} width={280} height={70} fill="#7A1F4E" stroke={OUTLINE} strokeWidth={8} />}
    <rect x={-158} y={-262} width={316} height={258} rx={20} fill="#3FB56B" stroke={OUTLINE} strokeWidth={10} />
    {[[-126, -222], [126, -222], [-128, -40], [128, -40], [-60, -26], [60, -26], [-134, -130], [134, -130]].map(([px, py], i) => (
      <circle key={i} cx={px} cy={py} r={10} fill="#C9F2D3" />
    ))}
    <path d="M 138 -238 L 138 -26" stroke="#2A8C4E" strokeWidth={14} strokeLinecap="round" />
    <Face id="gift" y={-158} s={0.88} eyeGap={104} eyeRx={37} eyeRy={43} mouthY={70} mouthW={76} lidColor="#3FB56B" teeth {...face} />
    <g transform={`translate(0 ${-262 - 90 * open}) rotate(${-14 * open})`}>
      <rect x={-176} y={-54} width={352} height={64} rx={16} fill="#58CF85" stroke={OUTLINE} strokeWidth={10} />
      <rect x={-30} y={-54} width={60} height={64} fill="#FF5C7A" stroke={OUTLINE} strokeWidth={8} />
      <path d="M 0 -58 C -40 -140 -130 -140 -116 -86 C -108 -56 -50 -52 0 -58 Z" fill="#FF5C7A" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 0 -58 C 40 -140 130 -140 116 -86 C 108 -56 50 -52 0 -58 Z" fill="#FF5C7A" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={0} cy={-66} r={22} fill="#FF8DA2" stroke={OUTLINE} strokeWidth={8} />
    </g>
  </g>
);

/** Snooty luxury serum with a gold dropper and a monocle. (x, y) = bottom centre. */
export const LuxSerum: React.FC<Base & { wave?: number; point?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, point = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-140} y0={-170} cx={-205} cy={-150} x1={-196 - 40 * point} y1={-90 - wave * 150 - 80 * point} hand="#fff" />
    <Arm x0={140} y0={-170} cx={210} cy={-150} x1={192} y1={-90} hand="#fff" />
    <path d="M -34 -478 C -40 -530 40 -530 34 -478 L 30 -430 L -30 -430 Z" fill="#4B2A63" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-54} y={-436} width={108} height={62} rx={12} fill="#F6C544" stroke={OUTLINE} strokeWidth={9} />
    {[-28, 0, 28].map((lx) => <line key={lx} x1={lx} x2={lx} y1={-424} y2={-388} stroke="#C8932A" strokeWidth={6} strokeLinecap="round" />)}
    <path d="M -62 -374 L 62 -374 L 156 -270 L 156 -90 L 110 0 L -110 0 L -156 -90 L -156 -270 Z" fill="#E58BC4" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 62 -374 L 104 -270 L 104 -90 L 78 -8 L 108 -8 L 150 -90 L 150 -268 Z" fill="#C964A6" opacity={0.75} />
    <path d="M -62 -366 L -112 -276 L -112 -200" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={0.6} />
    <rect x={-92} y={-98} width={184} height={74} rx={12} fill="#FFF6DC" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-44} textAnchor="middle" fontFamily="Luckiest" fontSize={46} fill="#B7791F">LUXE</text>
    <Face id="serum" y={-238} s={0.82} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={66} mouthW={56} lidColor="#F0A9D6" {...face} />
    <ellipse cx={43} cy={-238} rx={40} ry={45} fill="none" stroke="#F6C544" strokeWidth={9} />
    <path d="M 82 -226 C 116 -190 118 -150 104 -112" stroke="#F6C544" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="4 11" />
  </g>
);

/** Kind face towel hanging on a rail. (x, y) = middle of the rail; `rod` = length of the rods going up. */
export const Towel: React.FC<Base & { rod?: number; wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, rod = 700, wave = 0, t = 0 }) => {
  const sway = 7 * Math.sin(t * 2);
  return (
    <g transform={tf(x, y, s, rot, 1)}>
      {rod > 0 && [-190, 190].map((rx) => (
        <g key={rx}>
          <line x1={rx} x2={rx} y1={0} y2={-rod} stroke={OUTLINE} strokeWidth={24} />
          <line x1={rx} x2={rx} y1={0} y2={-rod} stroke="#D5DAE2" strokeWidth={10} />
        </g>
      ))}
      <rect x={-216} y={-15} width={432} height={30} rx={15} fill="#D5DAE2" stroke={OUTLINE} strokeWidth={8} />
      <g transform={`scale(${1 / Math.sqrt(squash)} ${squash})`}>
        <Arm x0={-146} y0={170} cx={-215} cy={180} x1={-208} y1={240 - wave * 150} hand="#BFE3FF" />
        <Arm x0={146} y0={170} cx={215} cy={180} x1={206} y1={240} hand="#BFE3FF" />
        {[-120, -80, -40, 0, 40, 80, 120].map((fx) => (
          <line key={fx} x1={fx + sway} x2={fx + sway * 1.4} y1={336} y2={362} stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" />
        ))}
        <path d={`M -156 -18 C -150 -34 150 -34 156 -18 L ${152 + sway} 336 Q ${sway} 352 ${-152 + sway} 336 Z`} fill="#8CCBFF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M -152 24 L 152 24`} stroke="#5FA6E0" strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${-148 + sway * 0.8} 272 L ${148 + sway * 0.8} 272 M ${-148 + sway * 0.9} 304 L ${148 + sway * 0.9} 304`} stroke="#FFFFFF" strokeWidth={15} />
        <path d="M 132 50 L 132 240" stroke="#5FA6E0" strokeWidth={14} strokeLinecap="round" />
        <Face id="towel" y={128} s={0.88} eyeGap={106} eyeRx={36} eyeRy={42} mouthY={68} mouthW={62} lidColor="#8CCBFF" blush={1} {...face} />
      </g>
    </g>
  );
};

/** Small faceless product, for flying out of the box or the "all you need" row. (x, y) = centre. */
export const Mini: React.FC<{ x: number; y: number; s?: number; rot?: number; color: string; label: string; kind?: "bottle" | "tube" | "jar" }> = ({ x, y, s = 1, rot = 0, color, label, kind = "bottle" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {kind === "bottle" && <rect x={-22} y={-92} width={44} height={36} rx={8} fill="#fff" stroke={OUTLINE} strokeWidth={7} />}
    {kind === "jar" ? (
      <>
        <rect x={-82} y={-34} width={164} height={104} rx={24} fill={color} stroke={OUTLINE} strokeWidth={8} />
        <rect x={-88} y={-62} width={176} height={40} rx={12} fill="#fff" stroke={OUTLINE} strokeWidth={8} />
      </>
    ) : kind === "tube" ? (
      <>
        <path d="M -72 -84 L 72 -84 L 54 42 L -54 42 Z" fill={color} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
        <rect x={-40} y={40} width={80} height={32} rx={8} fill="#fff" stroke={OUTLINE} strokeWidth={8} />
      </>
    ) : <rect x={-62} y={-60} width={124} height={130} rx={24} fill={color} stroke={OUTLINE} strokeWidth={8} />}
    <text x={0} y={kind === "jar" ? 30 : kind === "tube" ? -10 : 18} textAnchor="middle" fontFamily="Luckiest" fontSize={label.length > 5 ? 23 : 34} fill="#fff" stroke={OUTLINE} strokeWidth={6} paintOrder="stroke">{label}</text>
  </g>
);
