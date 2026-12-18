import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { lerp, OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [A, B] = [p(a), p(b)];
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], Math.max(0, Math.min(1, k))))).join(",")})`;
};

/** A pair of lips with big eyes on the upper lip; the face's mouth opens at the seam.
 *  (x, y) = bottom centre. dry 0..1 = pale, cracked, flaky. wet 0..1 = spit shine. gloss 0..1 = balm shine. */
export const Lips: React.FC<Base & { dry?: number; wet?: number; gloss?: number; frost?: number; flake?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, dry = 0, wet = 0, gloss = 0, frost = 0, flake = 0, t = 0,
}) => {
  const top = mix("#FF5E86", "#D99AA6", dry);
  const bot = mix("#FF7C9B", "#E3AEB7", dry);
  const upper = "M -230 -160 C -200 -230 -130 -330 -60 -330 C -30 -330 -12 -310 0 -292 C 12 -310 30 -330 60 -330 C 130 -330 200 -230 230 -160 C 150 -150 60 -148 0 -150 C -60 -148 -150 -150 -230 -160 Z";
  const lower = "M -230 -160 C -150 -150 -60 -148 0 -150 C 60 -148 150 -150 230 -160 C 210 -60 120 0 0 0 C -120 0 -210 -60 -230 -160 Z";
  const cracks = [[-150, -290, 1], [-70, -320, -1], [70, -318, 1], [150, -285, -1], [-120, -40, 1], [-20, -6, -1], [90, -20, 1], [170, -80, -1]];
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <path d={lower} fill={bot} stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <path d={upper} fill={top} stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      {/* soft shading */}
      <path d="M -170 -110 C -100 -60 100 -60 170 -110" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.25 * (1 - dry)} />
      {/* cracks */}
      {dry > 0.02 && cracks.map(([cx, cy, sg], i) => {
        const len = 30 + (i % 3) * 8;
        const dir = cy < -150 ? 1 : -1;
        return (
          <path key={i} d={`M ${cx} ${cy} l ${sg * 8} ${dir * len * 0.4} l ${-sg * 10} ${dir * len * 0.3} l ${sg * 6} ${dir * len * 0.3}`}
            stroke={OUTLINE} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={dry} />
        );
      })}
      {dry > 0.02 && [[-185, -205], [-30, -312], [120, -40], [195, -120]].map(([fx, fy], i) => (
        <path key={i} d={`M ${fx} ${fy} l 18 -14 l 10 16 l -14 6 Z`} fill="#FFF4F2" stroke={OUTLINE} strokeWidth={4} opacity={dry} />
      ))}
      {/* the one tempting flaky bit */}
      {flake > 0.02 && (
        <g transform={`translate(110 -20) rotate(${Math.sin(t * 14) * 14 * flake})`} opacity={Math.min(1, dry * 2 + flake)}>
          <path d="M 0 0 l 34 26 l -6 -30 l 22 -6 Z" fill="#FFF4F2" stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />
        </g>
      )}
      {/* frost after the spit evaporates */}
      {frost > 0.02 && [[-160, -250], [150, -250], [-90, -60], [100, -70]].map(([fx, fy], i) => (
        <path key={i} transform={`translate(${fx} ${fy}) scale(${0.8 + 0.2 * frost})`} d="M 0 -18 L 0 18 M -16 -9 L 16 9 M -16 9 L 16 -9"
          stroke="#E8FBFF" strokeWidth={6} strokeLinecap="round" opacity={frost} />
      ))}
      {/* spit shine */}
      {wet > 0.02 && (
        <g opacity={wet}>
          <path d="M -200 -175 C -120 -160 120 -160 200 -175" stroke="#BFEFFF" strokeWidth={12} strokeLinecap="round" fill="none" />
          {[-120, 30, 140].map((dx, i) => (
            <path key={i} d={`M ${dx} -10 q -10 ${18 + (t * 40 + i * 9) % 30} 0 ${26 + (t * 40 + i * 9) % 30} q 10 -8 0 ${-26 - (t * 40 + i * 9) % 30} Z`}
              fill="#BFEFFF" stroke={OUTLINE} strokeWidth={4} />
          ))}
        </g>
      )}
      {/* balm gloss */}
      {gloss > 0.02 && (
        <g opacity={gloss}>
          <path d="M -150 -270 C -110 -300 -70 -305 -50 -300" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" />
          <path d="M -120 -60 C -60 -30 30 -30 90 -50" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" />
          <path transform={`translate(190 -270) scale(${0.8 + 0.25 * Math.sin(t * 6)})`} d="M 0 -26 l 8 18 l 18 8 l -18 8 l -8 18 l -8 -18 l -18 -8 l 18 -8 Z" fill="#fff" stroke={OUTLINE} strokeWidth={4} />
        </g>
      )}
      <Face id="lips" y={-236} s={0.78} eyeGap={110} eyeRx={36} eyeRy={42} mouthY={110} mouthW={92} lidColor={top} {...face} />
    </g>
  );
};

/** Over-eager tongue. (x, y) = bottom centre. `wave` lifts the left arm. */
export const Tongue: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-112} y0={-200} cx={-190} cy={-170} x1={-200} y1={-110 - wave * 150} hand="#fff" />
    <Arm x0={112} y0={-200} cx={185} cy={-160} x1={170} y1={-90} hand="#fff" />
    <path d="M -120 0 L -120 -300 C -120 -440 120 -440 120 -300 L 120 0 Z" fill="#FF7FA0" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 0 -390 C -6 -300 -6 -150 0 -20" stroke="#E2547B" strokeWidth={10} strokeLinecap="round" fill="none" />
    {[[-70, -120], [60, -90], [-50, -40], [70, -170], [-80, -200]].map(([bx, by], i) => (
      <circle key={i} cx={bx} cy={by} r={7} fill="#F06A90" />
    ))}
    <ellipse cx={-80} cy={-330} rx={14} ry={40} fill="#fff" opacity={0.5} />
    {/* little drip of spit */}
    <path d={`M 96 ${-250} q -10 ${20 + Math.sin(t * 3) * 6} 0 ${30 + Math.sin(t * 3) * 6} q 10 -10 0 ${-30 - Math.sin(t * 3) * 6} Z`} fill="#BFEFFF" stroke={OUTLINE} strokeWidth={4} />
    <Face id="tongue" y={-290} s={0.74} eyeGap={96} eyeRx={36} eyeRy={42} mouthY={64} mouthW={64} lidColor="#FF7FA0" {...face} />
  </g>
);

/** Fragrance-free lip balm stick with its cap off. (x, y) = bottom centre. */
export const LipBalm: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-100} y0={-200} cx={-180} cy={-170} x1={-190} y1={-110 - wave * 150} hand="#fff" />
    <Arm x0={100} y0={-200} cx={175} cy={-160} x1={160} y1={-90} hand="#fff" />
    {/* wax bullet */}
    <path d="M -70 -430 L -70 -500 C -70 -560 70 -540 70 -500 L 70 -430 Z" fill="#FFE7B0" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-84} y={-440} width={168} height={30} rx={8} fill="#F5F5F5" stroke={OUTLINE} strokeWidth={7} />
    {/* tube */}
    <rect x={-104} y={-416} width={208} height={416} rx={30} fill="#7FC8F8" stroke={OUTLINE} strokeWidth={9} />
    <rect x={-104} y={-150} width={208} height={98} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-108} textAnchor="middle" fontFamily="Luckiest" fontSize={40} fill="#2D7FC1">LIP BALM</text>
    <text x={0} y={-68} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={21} fill="#5A4A4C">FRAGRANCE FREE</text>
    <ellipse cx={-70} cy={-330} rx={12} ry={40} fill="#fff" opacity={0.6} />
    <Face id="balm" y={-290} s={0.74} eyeGap={98} eyeRx={36} eyeRy={42} mouthY={64} mouthW={62} lidColor="#7FC8F8" blush={1} {...face} />
  </g>
);
