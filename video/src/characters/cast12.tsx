import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const DOME = "M -152 12 C -142 -70 -112 -206 0 -210 C 112 -206 142 -70 152 12 Z";

/** A keratosis pilaris bump with a keratin plug for a hat. (x, y) = where it meets the skin.
 *  `sore` 0..1 = redness, `soft` 0..1 = creamed and smoother (the plug shrinks but the bump stays). */
export const ArmBump: React.FC<Base & { id: string; sore?: number; soft?: number; wave?: number; cream?: number; t?: number }> = ({
  id, x, y, s = 1, rot = 0, squash = 1, face, sore = 0, soft = 0, wave = 0, cream = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-118} y0={-76} cx={-186} cy={-80} x1={-178} y1={-30 - wave * 130} hand="#FBC9B4" />
    <Arm x0={118} y0={-76} cx={186} cy={-80} x1={178} y1={-30 - wave * 130} hand="#FBC9B4" />
    <g transform={`translate(0 -196) scale(${1 - 0.4 * soft})`}>
      <path d="M -46 14 C -58 -26 -44 -66 -6 -70 C 34 -76 56 -34 46 14 Z" fill="#FFF3CF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -26 -14 q 12 -12 26 -2 M -14 -42 q 12 -10 24 0" stroke="#E0C480" strokeWidth={8} strokeLinecap="round" fill="none" />
    </g>
    <path d={DOME} fill="#F9B9A0" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d={DOME} fill="#F0544F" opacity={0.75 * sore} />
    <path d="M 120 -20 C 114 -84 98 -140 62 -172" stroke="#D9705F" strokeWidth={15} strokeLinecap="round" fill="none" opacity={0.75} />
    <path d="M -112 -58 C -104 -110 -88 -146 -60 -168" stroke="#FFE3D6" strokeWidth={14} strokeLinecap="round" fill="none" />
    {cream > 0.02 && (
      <g transform={`translate(0 -196) scale(${cream})`}>
        <path d="M -96 40 C -118 4 -70 -34 -30 -32 C -26 -70 24 -84 30 -40 C 78 -44 116 0 92 38 C 76 60 62 26 44 34 C 24 46 14 30 -8 34 C -34 42 -44 26 -60 38 C -72 50 -86 54 -96 40 Z" fill="#fff" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
        <path d="M -50 0 q 24 -18 48 -4" stroke="#CFE2F5" strokeWidth={9} strokeLinecap="round" fill="none" />
      </g>
    )}
    <Face id={id} y={-108} s={0.86} eyeGap={96} eyeRx={37} eyeRy={43} mouthY={70} mouthW={62} lidColor="#F9B9A0" blush={1} {...face} />
    {soft > 0.02 && [[-150, -190], [158, -210], [104, -282]].map(([a, b], i) => (
      <path key={i} transform={`translate(${a} ${b}) scale(${soft * (0.9 + 0.25 * Math.sin(t * 6 + i))})`}
        d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
    ))}
  </g>
);

const RED = "#E5484D";
/** Kind, nosy woolly jumper on a hanger. (x, y) = centre of the face. */
export const Jumper: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => {
  const sway = 6 * Math.sin(t * 2.3);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <path d="M 0 -150 L 0 -196 C 0 -222 40 -222 36 -250 C 32 -276 -6 -276 -10 -252" stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" fill="none" />
      <path d="M 0 -150 L 0 -196 C 0 -222 40 -222 36 -250 C 32 -276 -6 -276 -10 -252" stroke="#C9CFDA" strokeWidth={10} strokeLinecap="round" fill="none" />
      {[-1, 1].map((k) => {
        const lift = k === 1 ? wave : wave * 0.3;
        const ex = k * (186 + 14 * lift), ey = 118 - 190 * lift + sway * k;
        const d = `M ${k * 112} -84 Q ${k * 176} ${-50 - 20 * lift} ${ex} ${ey}`;
        return (
          <g key={k}>
            <path d={d} stroke={OUTLINE} strokeWidth={80} strokeLinecap="round" fill="none" />
            <path d={d} stroke={RED} strokeWidth={61} strokeLinecap="round" fill="none" />
            <circle cx={ex} cy={ey} r={33} fill="#fff" stroke={OUTLINE} strokeWidth={8} />
          </g>
        );
      })}
      <path d="M -132 -112 C -90 -138 -60 -146 -50 -146 L 50 -146 C 60 -146 90 -138 132 -112 L 124 158 C 60 172 -60 172 -124 158 Z" fill={RED} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -60 -150 C -40 -118 40 -118 60 -150 L 48 -166 C 30 -150 -30 -150 -48 -166 Z" fill="#fff" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -122 112 L -98 86 L -74 112 L -50 86 L -26 112 L -2 86 L 22 112 L 46 86 L 70 112 L 94 86 L 120 112" stroke="#fff" strokeWidth={11} strokeLinejoin="round" fill="none" />
      <path d="M -124 146 C -60 160 60 160 124 146" stroke="#A92B33" strokeWidth={15} fill="none" />
      <path d="M 112 -76 L 108 66" stroke="#B9333A" strokeWidth={14} strokeLinecap="round" />
      {[[-126, -30, -20], [-124, 40, -16], [128, -50, 18], [124, 24, 18], [-84, -134, -8], [96, -132, 10]].map(([a, b, c], i) => (
        <path key={i} d={`M ${a} ${b} q ${c * 0.4} -12 ${c} -6`} stroke={OUTLINE} strokeWidth={6} strokeLinecap="round" fill="none" />
      ))}
      <Face id="jumper" y={-34} s={0.84} eyeGap={96} eyeRx={37} eyeRy={42} mouthY={72} mouthW={62} lidColor={RED} {...face} />
    </g>
  );
};

/** Gung-ho pumice stone in a sweatband. (x, y) = bottom centre. `flex` 0..1 raises both fists. */
export const Pumice: React.FC<Base & { flex?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, flex = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-134} y0={-120} cx={-214} cy={-116 + 26 * flex} x1={-186} y1={-52 - 152 * flex} hand="#A9A3BD" w={18} />
    <Arm x0={134} y0={-120} cx={214} cy={-116 + 26 * flex} x1={186} y1={-52 - 152 * flex} hand="#A9A3BD" w={18} />
    <path d="M -10 -262 C -60 -330 40 -350 22 -262" stroke={OUTLINE} strokeWidth={24} fill="none" />
    <path d="M -10 -262 C -60 -330 40 -350 22 -262" stroke="#F4E3BD" strokeWidth={10} fill="none" />
    <path d="M -128 -6 C -166 -60 -158 -190 -118 -236 C -70 -282 70 -286 116 -238 C 160 -190 166 -64 130 -6 C 80 10 -80 10 -128 -6 Z" fill="#A9A3BD" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 124 -40 C 142 -100 136 -170 106 -212" stroke="#7F7896" strokeWidth={17} strokeLinecap="round" fill="none" />
    {[[-112, -60, 13], [-88, -28, 9], [96, -36, 13], [-52, -18, 7], [58, -20, 9], [118, -92, 8], [-126, -104, 8]].map(([a, b, r]) => (
      <ellipse key={a} cx={a} cy={b} rx={r} ry={r * 0.8} fill="#6E6786" />
    ))}
    <path d="M -132 -216 C -60 -240 60 -240 132 -214 L 142 -178 C 60 -204 -60 -204 -146 -178 Z" fill="#FFD84D" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <Face id="pumice" y={-126} s={0.84} eyeGap={96} eyeRx={36} eyeRy={40} mouthY={68} mouthW={72} lidColor="#A9A3BD" teeth {...face} />
  </g>
);

/** Calm pump tub of urea moisturiser. (x, y) = bottom centre. `pump` 0..1 presses the top down. */
export const UreaTub: React.FC<Base & { wave?: number; pump?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, pump = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-126} y0={-130} cx={-192} cy={-130} x1={-180} y1={-80 - 140 * wave} hand="#fff" />
    <Arm x0={126} y0={-130} cx={184} cy={-130} x1={172} y1={-80} hand="#fff" />
    <g transform={`translate(0 ${26 * pump})`}>
      <rect x={-15} y={-372} width={30} height={76} fill="#fff" stroke={OUTLINE} strokeWidth={9} />
      <path d="M -112 -366 C -112 -398 -80 -404 -40 -404 L 44 -404 C 66 -404 66 -362 44 -362 L -78 -362 L -84 -344 L -112 -344 Z" fill="#fff" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    </g>
    <rect x={-84} y={-326} width={168} height={46} rx={14} fill="#fff" stroke={OUTLINE} strokeWidth={9} />
    <rect x={-130} y={-290} width={260} height={290} rx={48} fill="#4C93F2" stroke={OUTLINE} strokeWidth={10} />
    <path d="M 104 -240 L 104 -92" stroke="#2D6CC4" strokeWidth={15} strokeLinecap="round" />
    <path d="M -104 -240 L -104 -196" stroke="#B8D8FF" strokeWidth={13} strokeLinecap="round" />
    <rect x={-92} y={-78} width={184} height={56} rx={14} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={7} />
    <text y={-35} textAnchor="middle" fontFamily="Luckiest" fontSize={42} fill={OUTLINE}>UREA</text>
    <Face id="tub" y={-196} s={0.86} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={72} mouthW={60} lidColor="#4C93F2" blush={1} {...face} />
  </g>
);
