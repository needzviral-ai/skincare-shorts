import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const PLUG = "M -138 0 C -150 -120 -110 -232 0 -232 C 110 -232 150 -120 138 0 C 128 90 70 190 0 200 C -70 190 -128 90 -138 0 Z";
const FOAM: [number, number, number][] = [[-84, -186, 36], [-34, -222, 46], [28, -228, 50], [84, -190, 38], [0, -196, 40]];

/** Dignified blackhead in a bow tie, sitting in its pore. (x, y) = skin surface. */
export const Blackhead: React.FC<Base & { sore?: number; foam?: number; calm?: number; wave?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, sore = 0, foam = 0, calm = 0, wave = 0, t = 0,
}) => (
  <g>
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M -196 -8 C -160 0 -164 60 -140 120 C -110 210 -50 250 0 252 C 50 250 110 210 140 120 C 164 60 160 0 196 -8 Z"
      fill="#E9A08C" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-128} y0={-70} cx={-196} cy={-60} x1={-190} y1={-34 - wave * 120} hand="#FBC3A6" />
      <Arm x0={128} y0={-70} cx={196} cy={-60} x1={190} y1={-34 - wave * 120} hand="#FBC3A6" />
      <path d={PLUG} fill="#F9A98C" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 108 -40 C 112 -110 92 -172 54 -202" stroke="#DE8468" strokeWidth={14} strokeLinecap="round" fill="none" />
      {sore > 0.02 && <path d={PLUG} fill="#F0302F" opacity={0.42 * sore} />}
      {/* the dark plug: only the top of a blackhead is dark */}
      <path d="M -72 -206 C -52 -258 52 -258 72 -206 C 44 -186 -44 -186 -72 -206 Z" fill="#54444E" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -40 -222 Q -18 -236 6 -236" stroke="#9C8794" strokeWidth={9} strokeLinecap="round" fill="none" />
      {foam > 0.02 && FOAM.map(([fx, fy, r], i) => (
        <circle key={i} cx={fx} cy={fy + 4 * Math.sin(t * 5 + i)} r={r * foam} fill="#fff" stroke={OUTLINE} strokeWidth={7} />
      ))}
      {foam > 0.02 && <ellipse cx={0} cy={-206} rx={84 * foam} ry={28 * foam} fill="#fff" />}
      <g transform="translate(0 34)">
        <path d="M 0 0 L -58 -30 L -58 30 Z M 0 0 L 58 -30 L 58 30 Z" fill="#2FB7B0" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
        <circle r={15} fill="#7FE0DA" stroke={OUTLINE} strokeWidth={7} />
      </g>
      {calm > 0.02 && [[-205, -190], [205, -215], [-150, -300]].map(([gx, gy], i) => (
        <path key={i} transform={`translate(${gx} ${gy}) scale(${calm * (0.9 + 0.25 * Math.sin(t * 6 + i))})`}
          d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
      ))}
      <Face id="dot" y={-118} s={0.82} eyeGap={100} eyeRx={37} eyeRy={42} mouthY={72} mouthW={60} lidColor="#F9A98C" {...face} />
    </g>
  </g>
);

const SPIKES = 26;
const HEAD = Array.from({ length: SPIKES * 2 }).map((_, i) => {
  const a = (i / (SPIKES * 2)) * Math.PI * 2, r = i % 2 ? 122 : 152;
  return `${i ? "L" : "M"} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
}).join(" ") + " Z";

/** Drill-sergeant scrubbing brush. (x, y) = bottom of the handle, bristly head on top. `cup` = sits in a toilet-brush pot. */
export const BrushGuy: React.FC<Base & { flex?: number; cup?: boolean }> = ({ x, y, s = 1, rot = 0, squash = 1, face, flex = 0, cup = false }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <rect x={-26} y={-290} width={52} height={290} rx={24} fill="#3E8FE0" stroke={OUTLINE} strokeWidth={10} />
    <path d="M 10 -230 L 10 -40" stroke="#2C6DB4" strokeWidth={10} strokeLinecap="round" />
    <Arm x0={-24} y0={-190} cx={-110} cy={-170} x1={-104} y1={-120 - 90 * flex} hand="#9CCBFF" />
    <Arm x0={24} y0={-190} cx={110} cy={-170} x1={104} y1={-120 - 90 * flex} hand="#9CCBFF" />
    {cup && (
      <g>
        <path d="M -92 -120 L 92 -120 L 74 10 L -74 10 Z" fill="#fff" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
        <path d="M 58 -96 L 48 -14" stroke="#C9D4DE" strokeWidth={12} strokeLinecap="round" />
        <rect x={-104} y={-136} width={208} height={30} rx={14} fill="#fff" stroke={OUTLINE} strokeWidth={9} />
      </g>
    )}
    <g transform="translate(0 -390)">
      <path d={HEAD} fill="#F7F3E6" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return <line key={i} x1={104 * Math.cos(a)} y1={104 * Math.sin(a)} x2={124 * Math.cos(a)} y2={124 * Math.sin(a)} stroke="#CFC6AC" strokeWidth={8} strokeLinecap="round" />;
      })}
      {/* headband */}
      <path d="M -112 -62 Q 0 -108 112 -62 L 104 -92 Q 0 -138 -104 -92 Z" fill="#F0524F" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <Face id="brush" y={2} s={0.84} eyeGap={96} eyeRx={36} eyeRy={40} mouthY={64} mouthW={76} lidColor="#F7F3E6" teeth {...face} />
    </g>
  </g>
);

/** Over-keen scratchy flannel hanging from a peg. (x, y) = peg at the top. */
export const Flannel: React.FC<Base & { t?: number; hung?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, t = 0, hung = 1 }) => {
  const w = 8 * Math.sin(t * 3);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      {hung > 0.02 && <line x1={0} y1={0} x2={0} y2={-900} stroke={OUTLINE} strokeWidth={9} opacity={hung} />}
      <path d={`M -134 26 Q -60 46 0 14 Q 60 46 134 26 C 146 110 ${132 + w} 200 ${142 + w} 268 L ${104 + w} 256 L ${70 + w} 276 L ${34 + w} 256 L ${w} 276 L ${-34 + w} 256 L ${-70 + w} 276 L ${-104 + w} 256 L ${-142 + w} 268 C ${-132 + w} 200 -146 110 -134 26 Z`}
        fill="#FF9F5A" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M -132 222 Q 0 236 ${134 + w} 222`} stroke="#fff" strokeWidth={14} fill="none" />
      {[[-104, 70], [104, 74], [-108, 130], [108, 134], [-100, 184], [98, 186]].map(([a, b], i) => (
        <path key={i} d={`M ${a - 9} ${b - 6} L ${a + 9} ${b + 6} M ${a + 9} ${b - 6} L ${a - 9} ${b + 6}`} stroke="#D97732" strokeWidth={6} strokeLinecap="round" />
      ))}
      <rect x={-17} y={-26} width={34} height={64} rx={9} fill="#F2D49B" stroke={OUTLINE} strokeWidth={8} />
      <Face id="flannel" y={104} s={0.78} eyeGap={98} eyeRx={36} eyeRy={42} mouthY={68} mouthW={64} lidColor="#FF9F5A" blush={1} {...face} />
    </g>
  );
};

/** Wise rubber duck in a shower cap. (x, y) = bottom centre. */
export const Duck: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <path d="M -150 -96 C -196 -130 -186 -172 -176 -178 C -150 -150 -120 -146 -90 -146 L 100 -146 C 176 -130 176 -20 96 0 L -84 0 C -150 -10 -160 -56 -150 -96 Z"
      fill="#FFD63D" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -90 -22 C 0 -8 70 -14 118 -40" stroke="#E5AE1C" strokeWidth={13} strokeLinecap="round" fill="none" />
    <g transform={`translate(96 -96) rotate(${-62 * wave})`}>
      <path d="M -16 -26 C 40 -46 88 -20 92 20 C 60 34 10 36 -16 20 Z" fill="#FFC21F" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    </g>
    <circle cy={-238} r={132} fill="#FFD63D" stroke={OUTLINE} strokeWidth={10} />
    {/* shower cap */}
    <path d="M -126 -290 C -140 -420 140 -420 126 -290 Q 0 -336 -126 -290 Z" fill="#8FE0F2" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    {[[-62, -344], [0, -366], [64, -342], [-24, -330], [36, -328]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={10} fill="#fff" />)}
    <path d="M -134 -286 q 22 -30 44 -10 q 22 -28 45 -8 q 22 -26 45 -2 q 22 -24 45 2 q 22 -20 45 8 q 24 -14 44 10" stroke={OUTLINE} strokeWidth={22} strokeLinecap="round" fill="none" />
    <path d="M -134 -286 q 22 -30 44 -10 q 22 -28 45 -8 q 22 -26 45 -2 q 22 -24 45 2 q 22 -20 45 8 q 24 -14 44 10" stroke="#fff" strokeWidth={9} strokeLinecap="round" fill="none" />
    {/* beak: the mouth sits on it */}
    <path d="M -66 -176 C -50 -208 50 -208 66 -176 C 60 -126 -60 -126 -66 -176 Z" fill="#FF8A2B" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <Face id="duck" y={-246} s={0.8} eyeGap={104} eyeRx={35} eyeRy={39} mouthY={86} mouthW={56} lidColor="#FFD63D" blush={1} {...face} />
  </g>
);

/** Two clean fingertips reaching down. (x, y) = the tips. */
export const Fingertips: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[-46, 46].map((dx, i) => (
      <g key={dx} transform={`translate(${dx} ${i ? 0 : -22})`}>
        <path d="M -44 -900 L -44 -44 C -44 12 44 12 44 -44 L 44 -900 Z" fill="#C68A5C" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
        <path d="M -26 -150 Q 0 -140 26 -150 M -24 -134 Q 0 -124 24 -134" stroke="#A56C42" strokeWidth={7} strokeLinecap="round" fill="none" />
        <path d="M -27 -74 C -28 -20 28 -20 27 -74 C 16 -84 -16 -84 -27 -74 Z" fill="#F7C9B4" stroke={OUTLINE} strokeWidth={6} />
      </g>
    ))}
  </g>
);
