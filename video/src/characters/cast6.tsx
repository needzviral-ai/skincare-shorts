import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const SKIN = "#F9C8AC";
const DOME = "M -195 0 C -215 -170 -160 -340 0 -340 C 160 -340 215 -170 195 0 Z";

const Daisy: React.FC<{ x: number; y: number; r?: number; rot?: number; droop?: number }> = ({ x, y, r = 1, rot = 0, droop = 0 }) => (
  <g transform={`translate(${x} ${y + droop * 6}) rotate(${rot}) scale(${r})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <ellipse key={a} cx={0} cy={-22} rx={13} ry={19} fill={droop > 0.5 ? "#F1E4C8" : "#FFFFFF"} stroke={OUTLINE} strokeWidth={5} transform={`rotate(${a})`} />
    ))}
    <circle r={14} fill="#FFD23F" stroke={OUTLINE} strokeWidth={5} />
  </g>
);

/** A round cheek in a daisy crown. (x, y) = bottom centre. `burn` 0..1 = red sting, `itch` 0..1 = bumps + scratching, `calm` 0..1 = sparkles. */
export const Cheek: React.FC<Base & { burn?: number; itch?: number; calm?: number; wave?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, burn = 0, itch = 0, calm = 0, wave = 0, t = 0,
}) => {
  const scratch = itch * Math.sin(t * 30);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <path d={DOME} fill={SKIN} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {burn > 0.02 && <path d={DOME} fill="#FF4A4A" opacity={0.45 * burn} />}
      <ellipse cx={-120} cy={-110} rx={42} ry={28} fill="#FF8F9C" opacity={0.55} />
      <ellipse cx={120} cy={-110} rx={42} ry={28} fill="#FF8F9C" opacity={0.55} />
      <path d="M -140 -200 C -128 -250 -104 -282 -72 -300" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.6} />
      {itch > 0.02 && [[-150, -60], [-96, -44], [-148, -160], [150, -58], [100, -40], [152, -165], [40, -34], [-40, -30]].map(([bx, by], i) => (
        <circle key={i} cx={bx} cy={by} r={(11 + (i % 3) * 3) * itch} fill="#F2585E" stroke="#B93440" strokeWidth={4} />
      ))}
      <Arm x0={-170} y0={-90} cx={-250} cy={-90} x1={-215 + 50 * itch + 12 * scratch} y1={-30 - wave * 150 - itch * 45} hand={SKIN} />
      <Arm x0={170} y0={-90} cx={250} cy={-90} x1={215 - 50 * itch + 12 * scratch} y1={-30 - itch * 45} hand={SKIN} />
      {/* daisy crown */}
      <path d="M -142 -262 Q 0 -372 142 -262" stroke="#4DA85B" strokeWidth={14} fill="none" strokeLinecap="round" />
      <Daisy x={-128} y={-272} rot={-20} droop={burn} /><Daisy x={-68} y={-312} r={1.05} rot={10} droop={burn} />
      <Daisy x={0} y={-326} r={1.2} droop={burn} /><Daisy x={68} y={-312} r={1.05} rot={-8} droop={burn} /><Daisy x={128} y={-272} rot={24} droop={burn} />
      {calm > 0.02 && [[-225, -300], [225, -270], [205, -400]].map(([gx, gy], i) => (
        <path key={i} transform={`translate(${gx} ${gy}) scale(${calm * (0.9 + 0.25 * Math.sin(t * 6 + i))})`}
          d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
      ))}
      <Face id="cheek" y={-178} s={0.86} eyeGap={112} eyeRx={38} eyeRy={44} mouthY={68} mouthW={66} lidColor={SKIN} {...face} />
    </g>
  );
};

/** Loud lemon. (x, y) = bottom centre. `squeeze` 0..1 squashes it as juice shoots out. */
export const Lemon: React.FC<Base & { squeeze?: number; wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, squeeze = 0, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <path d="M -50 -40 L -56 0 M 50 -40 L 56 0" stroke={OUTLINE} strokeWidth={14} strokeLinecap="round" />
    <ellipse cx={-68} cy={-4} rx={30} ry={15} fill="#fff" stroke={OUTLINE} strokeWidth={7} />
    <ellipse cx={68} cy={-4} rx={30} ry={15} fill="#fff" stroke={OUTLINE} strokeWidth={7} />
    <Arm x0={150} y0={-190} cx={215} cy={-160} x1={205} y1={-90 - wave * 170} hand="#fff" />
    <Arm x0={-150} y0={-190} cx={-215} cy={-160} x1={-205} y1={-100 - squeeze * 90} hand="#fff" />
    <g transform={`translate(0 -200) scale(${1 + 0.1 * squeeze} ${1 - 0.14 * squeeze})`}>
      {/* leaf + stalk */}
      <path d="M 0 -170 L 6 -204" stroke="#7A5B2E" strokeWidth={16} strokeLinecap="round" />
      <path d="M 8 -196 C 50 -250 120 -240 140 -206 C 100 -170 46 -170 8 -196 Z" fill="#59B35F" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 24 -200 Q 74 -220 118 -208" stroke="#3B8A45" strokeWidth={5} fill="none" />
      <path d="M 0 -178 C 26 -178 34 -160 60 -150 C 190 -100 190 90 62 142 C 36 152 28 172 0 172 C -28 172 -36 152 -62 142 C -190 90 -190 -100 -60 -150 C -34 -160 -26 -178 0 -178 Z"
        fill="#FFE14A" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 100 -108 C 160 -40 150 70 66 126" stroke="#F2B91F" strokeWidth={20} strokeLinecap="round" fill="none" opacity={0.8} />
      {[[-110, 60], [-84, 96], [-40, 122], [88, 84], [20, 130], [-60, -118], [40, -124]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={5} fill="#E3A714" />)}
      <ellipse cx={-104} cy={-54} rx={14} ry={36} fill="#fff" opacity={0.7} transform="rotate(24 -104 -54)" />
      <Face id="lemon" y={-24} s={0.86} eyeGap={108} eyeRx={38} eyeRy={44} mouthY={68} mouthW={78} lidColor="#FFE14A" teeth {...face} />
    </g>
  </g>
);

/** Serene lavender-oil bottle with a sprig in its cork. (x, y) = bottom centre. `tip` 0..1 = pouring glow. */
export const LavenderOil: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-124} y0={-170} cx={-196} cy={-150} x1={-180} y1={-100} hand="#fff" />
    <Arm x0={124} y0={-170} cx={200} cy={-150} x1={196} y1={-90 - wave * 150} hand="#fff" />
    {/* sprig */}
    <g transform={`translate(0 -440) rotate(${6 * Math.sin(t * 1.8)})`}>
      <path d="M 0 40 L 0 -120" stroke="#5FA45E" strokeWidth={10} strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => [-1, 1].map((sg) => (
        <ellipse key={`${i}${sg}`} cx={sg * 16} cy={-40 - i * 26} rx={17} ry={12} fill="#B58CF0" stroke={OUTLINE} strokeWidth={5} transform={`rotate(${sg * -28} ${sg * 16} ${-40 - i * 26})`} />
      )))}
      <ellipse cx={0} cy={-142} rx={12} ry={17} fill="#B58CF0" stroke={OUTLINE} strokeWidth={5} />
    </g>
    <rect x={-44} y={-440} width={88} height={56} rx={12} fill="#D8A36A" stroke={OUTLINE} strokeWidth={8} />
    <path d="M -46 -390 L 46 -390 L 46 -350 C 110 -336 138 -290 138 -230 L 138 -50 C 138 -18 116 0 88 0 L -88 0 C -116 0 -138 -18 -138 -50 L -138 -230 C -138 -290 -110 -336 -46 -350 Z"
      fill="#9A78DB" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 104 -270 C 116 -240 114 -120 110 -40" stroke="#7655BC" strokeWidth={18} strokeLinecap="round" fill="none" />
    <rect x={-108} y={-104} width={216} height={76} rx={12} fill="#FFF8E8" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-52} textAnchor="middle" fontFamily="Luckiest" fontSize={36} fill="#6B47B8">LAVENDER</text>
    <ellipse cx={-104} cy={-250} rx={12} ry={36} fill="#fff" opacity={0.55} transform="rotate(14 -104 -250)" />
    <Face id="lavender" y={-232} s={0.8} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={64} mouthW={58} lidColor="#B79AEC" {...face} />
  </g>
);

const LEAF = "M 0 -120 C 60 -128 116 -84 122 -26 L 104 -14 L 118 20 C 104 84 50 128 0 166 C -50 128 -104 84 -118 20 L -104 -14 L -122 -26 C -116 -84 -60 -128 0 -120 Z";

/** Poison ivy: three leaves on a vine, face on the middle leaf. (x, y) = centre of that leaf; the vine runs up from it. */
export const PoisonIvy: React.FC<Base & { vine?: number; hug?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, vine = 900, hug = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <path d={`M 0 -110 C 40 ${-110 - vine * 0.3} -40 ${-110 - vine * 0.6} 0 ${-110 - vine}`} stroke={OUTLINE} strokeWidth={30} fill="none" strokeLinecap="round" />
    <path d={`M 0 -110 C 40 ${-110 - vine * 0.3} -40 ${-110 - vine * 0.6} 0 ${-110 - vine}`} stroke="#A9573C" strokeWidth={16} fill="none" strokeLinecap="round" />
    {[-1, 1].map((sg) => (
      <g key={sg} transform={`translate(0 -104) rotate(${-sg * (72 + 5 * Math.sin(t * 2.4 + sg))}) translate(0 104) scale(0.86)`}>
        <path d={LEAF} fill="#3E9A4C" stroke={OUTLINE} strokeWidth={11} strokeLinejoin="round" />
        <path d="M 0 -100 L 0 130 M 0 -20 L 60 -50 M 0 -20 L -60 -50 M 0 50 L 54 20 M 0 50 L -54 20" stroke="#2C7639" strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <Arm x0={-96} y0={40} cx={-160} cy={70} x1={-180 - 10 * hug} y1={110 - 90 * hug + 10 * Math.sin(t * 9) * hug} hand="#5FC36C" />
    <Arm x0={96} y0={40} cx={160} cy={70} x1={180 + 10 * hug} y1={110 - 90 * hug - 10 * Math.sin(t * 9) * hug} hand="#5FC36C" />
    <path d={LEAF} fill="#5FC36C" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 0 -104 L 0 -64 M 0 112 L 0 146 M 96 -20 L 78 -8 M -96 -20 L -78 -8" stroke="#3E9A4C" strokeWidth={7} strokeLinecap="round" />
    <Face id="ivy" y={-14} s={0.84} eyeGap={98} eyeRx={35} eyeRy={41} mouthY={64} mouthW={66} lidColor="#5FC36C" {...face} />
  </g>
);

/** Sensible plain-cream jar with a screw lid. (x, y) = bottom centre. */
export const PlainJar: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-150} y0={-160} cx={-222} cy={-150} x1={-214} y1={-90 - wave * 150} hand="#fff" />
    <Arm x0={150} y0={-160} cx={218} cy={-150} x1={204} y1={-90} hand="#fff" />
    <rect x={-160} y={-316} width={320} height={300} rx={54} fill="#8EDCD0" stroke={OUTLINE} strokeWidth={10} />
    <path d="M 128 -250 L 128 -66" stroke="#5DB9AC" strokeWidth={18} strokeLinecap="round" />
    <rect x={-172} y={-378} width={344} height={78} rx={22} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={10} />
    {[-120, -80, -40, 0, 40, 80, 120].map((lx) => <line key={lx} x1={lx} x2={lx} y1={-360} y2={-318} stroke="#C9D6DA" strokeWidth={7} strokeLinecap="round" />)}
    <rect x={-122} y={-112} width={244} height={82} rx={12} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-72} textAnchor="middle" fontFamily="Luckiest" fontSize={37} fill="#1E8577">PLAIN CREAM</text>
    <text x={0} y={-43} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={22} fill="#5A4A4C">FRAGRANCE FREE</text>
    <ellipse cx={-130} cy={-230} rx={11} ry={36} fill="#fff" opacity={0.7} />
    <Face id="jar" y={-222} s={0.8} eyeGap={106} eyeRx={36} eyeRy={42} mouthY={62} mouthW={60} lidColor="#8EDCD0" blush={1} {...face} />
  </g>
);
