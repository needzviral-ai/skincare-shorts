import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const SKIN = "#F7C3A3";
const PALM = "M -165 -90 L -170 -300 C -170 -370 -120 -400 -60 -400 L 60 -400 C 120 -400 170 -370 170 -300 L 165 -90 C 160 -40 120 -20 80 -20 L -80 -20 C -120 -20 -160 -40 -165 -90 Z";

/** A hand standing on its wrist, palm to camera, face on the palm. (x, y) = bottom of the wrist.
 *  `dry` 0..1 = cracks + flakes, `sore` 0..1 = red irritation, `soft` 0..1 = cream sheen + sparkles, `wiggle` = finger wave. */
export const Hand: React.FC<Base & { dry?: number; sore?: number; soft?: number; wiggle?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, dry = 1, sore = 0, soft = 0, wiggle = 0, t = 0,
}) => {
  const fingers: [number, number, number][] = [[-120, 190, -8], [-42, 230, -2], [40, 222, 3], [116, 180, 9]];
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      {/* wrist */}
      <rect x={-105} y={-60} width={210} height={60} rx={10} fill={SKIN} stroke={OUTLINE} strokeWidth={9} />
      {/* fingers */}
      {fingers.map(([fx, len, a], i) => {
        const w = a + wiggle * 10 * Math.sin(t * 14 + i * 1.3);
        return (
          <g key={i} transform={`translate(${fx} -360) rotate(${w})`}>
            <rect x={-36} y={-len} width={72} height={len + 40} rx={36} fill={SKIN} stroke={OUTLINE} strokeWidth={9} />
            <rect x={-22} y={-len + 10} width={44} height={40} rx={16} fill="#FFE3D6" stroke="#D99A80" strokeWidth={4} />
            {dry > 0.05 && <path d={`M -18 ${-len * 0.45} l 12 8 l -6 10 l 14 6`} stroke="#B5553F" strokeWidth={5} fill="none" strokeLinecap="round" opacity={dry} />}
          </g>
        );
      })}
      {/* thumb */}
      <g transform={`translate(-150 -200) rotate(${-48 - wiggle * 6 * Math.sin(t * 12)})`}>
        <rect x={-38} y={-170} width={76} height={190} rx={38} fill={SKIN} stroke={OUTLINE} strokeWidth={9} />
        <rect x={-24} y={-160} width={48} height={40} rx={16} fill="#FFE3D6" stroke="#D99A80" strokeWidth={4} />
      </g>
      {/* palm */}
      <path d={PALM} fill={SKIN} stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      {sore > 0.02 && <path d={PALM} fill="#FF5A5A" opacity={0.32 * sore} />}
      {soft > 0.02 && <path d={PALM} fill="#FFFFFF" opacity={0.18 * soft} />}
      <path d="M -120 -150 C -60 -120 40 -130 110 -170" stroke="#E29E82" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
      {/* cracks and flakes */}
      {dry > 0.05 && (
        <g opacity={dry} stroke="#B5553F" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M -150 -330 l 26 10 l -10 18 l 24 10" />
          <path d="M 140 -110 l -22 -10 l 8 -18 l -24 -8" />
          <path d="M 120 -350 l -14 18 l 16 10" />
          <path d="M -140 -80 l 20 -6 l 4 -18" />
        </g>
      )}
      {dry > 0.05 && [[-60, -380], [90, -60], [150, -250], [-155, -200]].map(([fx, fy], i) => (
        <path key={i} transform={`translate(${fx} ${fy + ((t * 30 + i * 9) % 20) * dry})`} d="M -10 -4 L 8 -8 L 12 4 L -6 8 Z" fill="#FFF1E8" stroke="#D99A80" strokeWidth={3} opacity={dry} />
      ))}
      {soft > 0.02 && [[-200, -420], [210, -380], [0, -640]].map(([gx, gy], i) => (
        <path key={i} transform={`translate(${gx} ${gy}) scale(${soft * (0.8 + 0.2 * Math.sin(t * 6 + i))})`}
          d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
      ))}
      <ellipse cx={-120} cy={-300} rx={14} ry={40} fill="#fff" opacity={0.3 + 0.4 * soft} transform="rotate(12 -120 -300)" />
      <Face id="hand" y={-235} s={0.8} eyeGap={110} eyeRx={36} eyeRy={42} mouthY={66} mouthW={62} lidColor={SKIN} blush={1} {...face} />
    </g>
  );
};

/** Chrome mixer tap with a red HOT lever. (x, y) = bottom centre; spout points left.
 *  `hot` 0..1 = red glow + steam, `pour` 0..1 = water stream length. */
export const Tap: React.FC<Base & { hot?: number; pour?: number; wave?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, hot = 0, pour = 0, wave = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={95} y0={-200} cx={180} cy={-170} x1={190} y1={-110 - wave * 150} hand="#fff" />
    {/* water stream from the spout */}
    {pour > 0.02 && (
      <g>
        <rect x={-262} y={-310} width={44} height={300 * pour} rx={20} fill="#9FDDFF" stroke={OUTLINE} strokeWidth={6} opacity={0.9} />
        <path d={`M -250 ${-290 + ((t * 300) % 60)} l 0 40`} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.8 * pour} />
      </g>
    )}
    {/* spout */}
    <path d="M -40 -400 C -120 -470 -250 -450 -250 -330 L -250 -310" stroke={OUTLINE} strokeWidth={74} fill="none" strokeLinecap="round" />
    <path d="M -40 -400 C -120 -470 -250 -450 -250 -330 L -250 -310" stroke="#D9E2EC" strokeWidth={56} fill="none" strokeLinecap="round" />
    <path d="M -70 -430 C -130 -462 -210 -455 -232 -380" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
    {/* base + body */}
    <ellipse cx={0} cy={-10} rx={150} ry={30} fill="#B7C3D0" stroke={OUTLINE} strokeWidth={8} />
    <rect x={-100} y={-430} width={200} height={420} rx={50} fill="#D9E2EC" stroke={OUTLINE} strokeWidth={9} />
    {hot > 0.02 && <rect x={-100} y={-430} width={200} height={420} rx={50} fill="#FF6B4A" opacity={0.35 * hot} />}
    <rect x={-74} y={-400} width={18} height={330} rx={9} fill="#fff" opacity={0.7} />
    {/* HOT lever */}
    <g transform={`rotate(${-25 * hot} 0 -440)`}>
      <rect x={-14} y={-520} width={28} height={90} rx={12} fill="#B7C3D0" stroke={OUTLINE} strokeWidth={7} />
      <circle cx={0} cy={-530} r={38} fill="#F0524F" stroke={OUTLINE} strokeWidth={8} />
      <text x={0} y={-518} textAnchor="middle" fontFamily="Luckiest" fontSize={30} fill="#fff">H</text>
    </g>
    {/* steam */}
    {hot > 0.02 && [0, 1, 2].map((i) => {
      const ph = (t * 0.7 + i / 3) % 1;
      return <path key={i} d={`M ${-260 + i * 30} ${-420 - 160 * ph} q 18 -22 0 -44 q -18 -22 0 -44`} stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={hot * Math.sin(ph * Math.PI)} />;
    })}
    <Face id="tap" y={-250} s={0.78} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={64} mouthW={62} lidColor="#D9E2EC" {...face} />
  </g>
);

/** Alcohol hand-gel pump bottle. (x, y) = bottom centre. `pump` 0..1 presses the head. */
export const Sanitiser: React.FC<Base & { pump?: number; wave?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, pump = 0, wave = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-110} y0={-200} cx={-190} cy={-170} x1={-200} y1={-110 - wave * 150} hand="#fff" />
    <Arm x0={110} y0={-200} cx={185} cy={-170} x1={170} y1={-100} hand="#fff" />
    {/* pump head */}
    <g transform={`translate(0 ${pump * 26})`}>
      <rect x={-16} y={-510} width={32} height={80} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={7} />
      <path d="M -40 -540 L 90 -540 L 90 -510 L -40 -510 Z" fill="#F3F3F3" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
      <rect x={80} y={-536} width={30} height={20} rx={6} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={6} />
    </g>
    <rect x={-50} y={-440} width={100} height={40} rx={10} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={8} />
    <path d="M -120 -400 L 120 -400 C 130 -400 136 -390 136 -380 L 136 -30 C 136 -10 120 0 100 0 L -100 0 C -120 0 -136 -10 -136 -30 L -136 -380 C -136 -390 -130 -400 -120 -400 Z"
      fill="#9ED8FF" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -116 -260 L 116 -260 L 116 -30 C 116 -18 106 -12 94 -12 L -94 -12 C -106 -12 -116 -18 -116 -30 Z" fill="#7CC4F5" opacity={0.7} />
    {[[-60, -90, 10], [50, -60, 8], [10, -150, 6]].map(([bx, by, r], i) => (
      <circle key={i} cx={bx} cy={by - ((t * 40 + i * 30) % 60)} r={r} fill="#fff" opacity={0.7} />
    ))}
    <rect x={-104} y={-150} width={208} height={96} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-108} textAnchor="middle" fontFamily="Luckiest" fontSize={40} fill="#1F78C8">HAND GEL</text>
    <text x={0} y={-70} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={24} fill="#5A4A4C">ALCOHOL</text>
    <ellipse cx={-92} cy={-320} rx={12} ry={44} fill="#fff" opacity={0.6} />
    <Face id="sani" y={-290} s={0.74} eyeGap={98} eyeRx={36} eyeRy={42} mouthY={64} mouthW={62} lidColor="#9ED8FF" {...face} />
  </g>
);

/** Fragrance-free hand cream tube standing on its cap. (x, y) = bottom centre. */
export const CreamTube: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-108} y0={-230} cx={-190} cy={-200} x1={-200} y1={-140 - wave * 150} hand="#fff" />
    <Arm x0={108} y0={-230} cx={185} cy={-190} x1={170} y1={-120} hand="#fff" />
    {/* cap */}
    <rect x={-70} y={-60} width={140} height={60} rx={12} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={8} />
    {/* tube body: narrow at the cap, wide crimp on top */}
    <path d="M -70 -60 C -100 -120 -126 -200 -128 -470 L 128 -470 C 126 -200 100 -120 70 -60 Z" fill="#FFB8D2" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-140} y={-500} width={280} height={40} rx={8} fill="#FF8FB8" stroke={OUTLINE} strokeWidth={8} />
    {[-100, -60, -20, 20, 60, 100].map((cx) => <line key={cx} x1={cx} x2={cx} y1={-494} y2={-466} stroke="#E06A96" strokeWidth={5} />)}
    <rect x={-108} y={-190} width={216} height={96} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-148} textAnchor="middle" fontFamily="Luckiest" fontSize={38} fill="#D2407A">HAND CREAM</text>
    <text x={0} y={-110} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={21} fill="#5A4A4C">FRAGRANCE FREE</text>
    <ellipse cx={-90} cy={-370} rx={12} ry={46} fill="#fff" opacity={0.6} />
    <Face id="tube" y={-330} s={0.74} eyeGap={98} eyeRx={36} eyeRy={42} mouthY={64} mouthW={62} lidColor="#FFB8D2" blush={1} {...face} />
  </g>
);
