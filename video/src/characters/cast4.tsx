import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

/** A pore: a little skin-coloured mound with its (fixed-size) opening on top. (x, y) = bottom centre.
 *  `strain` 0..1 = trying hard to open/close (cheeks puff, sweat drop). `shiver` = frosty tint. `glow` = happy clean shine. */
export const Pore: React.FC<Base & { strain?: number; frost?: number; glow?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, strain = 0, frost = 0, glow = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-150} y0={-150} cx={-230} cy={-140} x1={-240} y1={-80 - strain * 90} hand="#FFD9C7" />
    <Arm x0={150} y0={-150} cx={230} cy={-140} x1={240} y1={-80 - strain * 90} hand="#FFD9C7" />
    <path d="M -210 0 C -200 -170 -150 -300 -100 -320 L 100 -320 C 150 -300 200 -170 210 0 Z" fill="#F5B79E" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    {/* frost tint */}
    {frost > 0.02 && <path d="M -210 0 C -200 -170 -150 -300 -100 -320 L 100 -320 C 150 -300 200 -170 210 0 Z" fill="#CDEFFF" opacity={0.5 * frost} />}
    {/* the opening: same size no matter what anyone says */}
    <ellipse cx={0} cy={-320} rx={104} ry={30} fill="#7A3B3B" stroke={OUTLINE} strokeWidth={8} />
    <ellipse cx={0} cy={-314} rx={70} ry={14} fill="#4E2125" />
    <ellipse cx={-120} cy={-170} rx={16} ry={44} fill="#fff" opacity={0.35} transform="rotate(18 -120 -170)" />
    {/* clean glow */}
    {glow > 0.02 && [[-150, -300], [160, -260], [0, -390]].map(([gx, gy], i) => (
      <path key={i} transform={`translate(${gx} ${gy}) scale(${glow * (0.8 + 0.2 * Math.sin(t * 6 + i))})`}
        d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
    ))}
    {/* strain sweat */}
    {strain > 0.02 && (
      <path transform={`translate(150 ${-270 + ((t * 60) % 40)})`} d="M 0 -18 C 8 -6 14 2 14 9 C 14 17 7 22 0 22 C -7 22 -14 17 -14 9 C -14 2 -8 -6 0 -18 Z"
        fill="#9FE0FF" stroke={OUTLINE} strokeWidth={4} opacity={strain} />
    )}
    {frost > 0.02 && [[-170, -60], [170, -90], [-90, -280], [110, -290]].map(([fx, fy], i) => (
      <path key={i} transform={`translate(${fx} ${fy}) scale(${0.8 + 0.2 * frost})`} d="M 0 -16 L 0 16 M -14 -8 L 14 8 M -14 8 L 14 -8"
        stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={frost} />
    ))}
    <Face id="pore" y={-170} s={0.8} eyeGap={110} eyeRx={36} eyeRy={42} mouthY={66} mouthW={62} lidColor="#F5B79E" blush={1} {...face} />
  </g>
);

/** Swirly steam puff, floating. (x, y) = centre of the puff. */
export const Steam: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => {
  const puffs = [[-120, 10, 80], [-60, -70, 95], [55, -80, 100], [130, -5, 80], [0, 30, 110], [-30, -130, 70], [60, -150, 55]];
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      {/* wispy tail */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M ${-40 + i * 40} 120 q ${30 * Math.sin(t * 3 + i)} 50 0 100 q ${-30 * Math.sin(t * 3 + i)} 50 0 100`}
          stroke="#F4F0FF" strokeWidth={30 - i * 6} strokeLinecap="round" fill="none" opacity={0.9} />
      ))}
      <Arm x0={-150} y0={20} cx={-230} cy={40} x1={-250} y1={70 - wave * 170} hand="#fff" />
      <Arm x0={150} y0={20} cx={230} cy={40} x1={250} y1={80} hand="#fff" />
      {puffs.map(([px, py, r], i) => <circle key={"o" + i} cx={px} cy={py} r={r + 9} fill={OUTLINE} />)}
      {puffs.map(([px, py, r], i) => <circle key={"i" + i} cx={px} cy={py} r={r} fill={i % 2 ? "#F7F3FF" : "#EEE8FF"} />)}
      {/* swirl marks */}
      <path d="M -110 -40 c 20 -30 60 -10 40 15 c -12 14 -32 4 -22 -8" stroke="#C9BDF2" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M 90 50 c 20 -30 60 -10 40 15 c -12 14 -32 4 -22 -8" stroke="#C9BDF2" strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={-70} cy={-120} rx={34} ry={15} fill="#fff" opacity={0.95} />
      <Face id="steam" y={-20} s={0.82} eyeGap={112} eyeRx={36} eyeRy={42} mouthY={66} mouthW={66} lidColor="#EEE8FF" blush={1} {...face} />
    </g>
  );
};

/** Ice cube with a cool attitude. (x, y) = bottom centre. `melt` 0..1 = smaller, droopier, puddle. */
export const IceCube: React.FC<Base & { melt?: number; wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, melt = 0, wave = 0, t = 0 }) => {
  const h = 300 - 50 * melt, w = 300 - 20 * melt;
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      {melt > 0.02 && <ellipse cx={0} cy={0} rx={w * 0.65 * (0.6 + 0.4 * melt)} ry={22} fill="#A8E4FF" stroke={OUTLINE} strokeWidth={6} opacity={Math.min(1, melt * 2)} />}
      <Arm x0={-w / 2 + 6} y0={-h * 0.55} cx={-w / 2 - 70} cy={-h * 0.5} x1={-w / 2 - 80} y1={-h * 0.3 - wave * 150} hand="#fff" />
      <Arm x0={w / 2 - 6} y0={-h * 0.55} cx={w / 2 + 70} cy={-h * 0.5} x1={w / 2 + 75} y1={-h * 0.28} hand="#fff" />
      <rect x={-w / 2} y={-h} width={w} height={h} rx={46} fill="#BFEBFF" stroke={OUTLINE} strokeWidth={9} />
      <rect x={-w / 2 + 22} y={-h + 22} width={w - 44} height={h - 44} rx={30} fill="#D9F5FF" opacity={0.8} />
      <path d={`M ${-w / 2 + 40} ${-h + 50} L ${-w / 2 + 40} ${-h + 130}`} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
      <path d={`M ${-w / 2 + 70} ${-h + 40} L ${-w / 2 + 120} ${-h + 40}`} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
      {/* drips */}
      {[[-w / 2 + 50, 1], [w / 2 - 60, 2]].map(([dx, k], i) => (
        <path key={i} transform={`translate(${dx} ${-30 + ((t * 50 * k) % 30)})`} d="M 0 -14 C 6 -4 10 2 10 8 C 10 14 5 18 0 18 C -5 18 -10 14 -10 8 C -10 2 -6 -4 0 -14 Z"
          fill="#A8E4FF" stroke={OUTLINE} strokeWidth={4} opacity={0.4 + 0.6 * melt} />
      ))}
      <Face id="ice" y={-h * 0.55} s={0.78} eyeGap={110} eyeRx={36} eyeRy={42} mouthY={64} mouthW={64} lidColor="#BFEBFF" {...face} />
    </g>
  );
};

/** Gentle foaming cleanser bottle with a bubble crown. (x, y) = bottom centre. */
export const Cleanser: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-110} y0={-210} cx={-190} cy={-180} x1={-200} y1={-120 - wave * 150} hand="#fff" />
    <Arm x0={110} y0={-210} cx={185} cy={-170} x1={170} y1={-100} hand="#fff" />
    {/* foam bubbles */}
    {[[-50, -470, 34], [0, -500, 42], [52, -468, 32], [-20, -530, 24], [34, -540, 20]].map(([bx, by, r], i) => (
      <circle key={i} cx={bx} cy={by + Math.sin(t * 3 + i) * 4} r={r} fill="#fff" stroke={OUTLINE} strokeWidth={6} />
    ))}
    <rect x={-60} y={-460} width={120} height={56} rx={14} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={8} />
    <path d="M -116 -410 L 116 -410 L 124 -30 C 124 -10 110 0 90 0 L -90 0 C -110 0 -124 -10 -124 -30 Z" fill="#8EE3C8" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-104} y={-150} width={208} height={100} rx={10} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-106} textAnchor="middle" fontFamily="Luckiest" fontSize={42} fill="#1E9C78">GENTLE</text>
    <text x={0} y={-66} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={24} fill="#5A4A4C">CLEANSER</text>
    <ellipse cx={-80} cy={-320} rx={12} ry={44} fill="#fff" opacity={0.55} />
    <Face id="cleanser" y={-290} s={0.74} eyeGap={98} eyeRx={36} eyeRy={42} mouthY={64} mouthW={62} lidColor="#8EE3C8" blush={1} {...face} />
  </g>
);
