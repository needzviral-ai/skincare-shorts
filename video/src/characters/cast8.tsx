import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const DOME = "M -178 12 C -150 -20 -150 -250 0 -250 C 150 -250 150 -20 178 12 Z";

/** Party-loving whitehead. (x, y) = where it meets the skin. `sore` 0..1 = angry red, `hat` 1 = on .. 0 = flown off. */
export const Whitehead: React.FC<Base & { sore?: number; hat?: number; wave?: number; dab?: number; calm?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, sore = 0, hat = 1, wave = 0, dab = 0, calm = 0, t = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-138} y0={-80} cx={-205} cy={-80} x1={-196} y1={-40 - wave * 130} hand="#F79C96" />
    <Arm x0={138} y0={-80} cx={205} cy={-80} x1={196} y1={-40 - wave * 130} hand="#F79C96" />
    <path d={DOME} fill="#F79C96" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    {sore > 0.02 && <path d={DOME} fill="#F0302F" opacity={0.55 * sore} />}
    <path d="M 118 -60 C 118 -120 104 -170 76 -204" stroke="#D96A68" strokeWidth={13} strokeLinecap="round" fill="none" />
    <path d="M -74 -212 C -50 -262 50 -262 74 -212 C 44 -194 -44 -194 -74 -212 Z" fill="#FFF8E4" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={-26} cy={-230} rx={16} ry={6} fill="#fff" />
    {dab > 0.02 && (
      <g transform={`translate(0 -238) scale(${dab})`}>
        <path d="M -62 14 C -76 -12 -40 -30 -18 -26 C -8 -50 22 -46 26 -26 C 54 -32 76 -8 58 16 C 30 30 -36 30 -62 14 Z" fill="#8FE8D4" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -38 0 C -30 -10 -20 -12 -12 -10" stroke="#fff" strokeWidth={8} strokeLinecap="round" fill="none" />
      </g>
    )}
    {hat > 0.01 && (
      <g transform={`translate(${34 + (1 - hat) * 260} ${-240 - Math.sin((1 - hat) * Math.PI) * 220}) rotate(${12 + (1 - hat) * 300})`} opacity={Math.min(1, hat * 4)}>
        <path d="M -52 8 L 0 -112 L 52 8 Q 0 24 -52 8 Z" fill="#7B5CE0" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
        <path d="M -34 -34 L 18 -70 M -44 -4 L 34 -36" stroke="#FFD84D" strokeWidth={11} strokeLinecap="round" />
        <circle cx={0} cy={-116} r={19} fill="#FF6FA5" stroke={OUTLINE} strokeWidth={7} />
      </g>
    )}
    {calm > 0.02 && [[-205, -190], [205, -215], [-150, -300]].map(([gx, gy], i) => (
      <path key={i} transform={`translate(${gx} ${gy}) scale(${calm * (0.9 + 0.25 * Math.sin(t * 6 + i))})`}
        d="M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z" fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
    ))}
    <Face id="pip" y={-140} s={0.82} eyeGap={100} eyeRx={37} eyeRy={42} mouthY={70} mouthW={60} lidColor="#F79C96" {...face} />
  </g>
);

const FINGER = "M -92 0 L -92 -370 C -92 -500 92 -500 92 -370 L 92 0 Z";
const TONE = "#C68A5C", TONE_D = "#A56C42";

/** Bossy finger in a Christmas jumper cuff. (x, y) = bottom centre; leave `face` out for the silent partner (thumb). */
export const Finger: React.FC<Omit<Base, "face"> & { face?: FaceIn; id?: string }> = ({ x, y, s = 1, rot = 0, squash = 1, face }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <path d={FINGER} fill={TONE} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 70 -80 L 70 -360" stroke={TONE_D} strokeWidth={14} strokeLinecap="round" />
    {/* nail, with a grubby edge */}
    <path d="M -58 -350 C -62 -480 62 -480 58 -350 C 40 -334 -40 -334 -58 -350 Z" fill="#F7C9B4" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -46 -412 C -34 -456 34 -456 46 -412 C 24 -432 -24 -432 -46 -412 Z" fill="#8FA65A" />
    <path d="M -30 -370 L -30 -392" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    {face ? (
      <Face id="finger" y={-256} s={0.8} eyeGap={88} eyeRx={35} eyeRy={41} mouthY={70} mouthW={68} lidColor={TONE} teeth {...face} />
    ) : (
      <path d="M -50 -236 Q 0 -222 50 -236 M -42 -208 Q 0 -196 42 -208" stroke={TONE_D} strokeWidth={9} strokeLinecap="round" fill="none" />
    )}
    <path d="M -48 -122 Q 0 -110 48 -122" stroke={TONE_D} strokeWidth={9} strokeLinecap="round" fill="none" />
    <rect x={-112} y={-84} width={224} height={92} rx={22} fill="#2F9E64" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -96 -38 L -64 -58 L -32 -38 L 0 -58 L 32 -38 L 64 -58 L 96 -38" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);

/** Cheeky germ. (x, y) = centre. */
export const Germ: React.FC<Base & { t?: number; wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, t = 0, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    {Array.from({ length: 9 }).map((_, i) => {
      const a = (i / 9) * Math.PI * 2 + 0.2, w = 0.08 * Math.sin(t * 7 + i * 2);
      return (
        <g key={i}>
          <line x1={78 * Math.cos(a)} y1={66 * Math.sin(a)} x2={112 * Math.cos(a + w)} y2={98 * Math.sin(a + w)} stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" />
          <circle cx={112 * Math.cos(a + w)} cy={98 * Math.sin(a + w)} r={11} fill="#6CBF3F" stroke={OUTLINE} strokeWidth={6} />
        </g>
      );
    })}
    <Arm x0={74} y0={20} cx={130} cy={20} x1={132} y1={-10 - 60 * wave} hand="#B9EC7A" w={12} />
    <ellipse rx={92} ry={80} fill="#97DB5B" stroke={OUTLINE} strokeWidth={10} />
    <path d="M 70 -20 C 76 10 64 38 42 54" stroke="#66AE36" strokeWidth={12} strokeLinecap="round" fill="none" />
    <Face id="germ" y={-14} s={0.68} eyeGap={92} eyeRx={36} eyeRy={42} mouthY={66} mouthW={66} lidColor="#97DB5B" {...face} />
  </g>
);

/** Wise vanity mirror. (x, y) = bottom centre of the stand. */
export const Mirror: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <rect x={-17} y={-170} width={34} height={150} fill="#F2B84B" stroke={OUTLINE} strokeWidth={9} />
    <path d="M -100 0 C -96 -44 96 -44 100 0 Z" fill="#F2B84B" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <Arm x0={-140} y0={-270} cx={-196} cy={-250} x1={-172} y1={-180} hand="#FFE0A0" />
    <Arm x0={140} y0={-270} cx={204} cy={-250} x1={186} y1={-180 - 150 * wave} hand="#FFE0A0" />
    <circle cy={-310} r={158} fill="#F2B84B" stroke={OUTLINE} strokeWidth={10} />
    <circle cy={-310} r={128} fill="#CDEFFA" stroke={OUTLINE} strokeWidth={8} />
    <path d="M -98 -340 L -48 -404 M -92 -296 L -76 -316" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
    {/* bow */}
    <g transform="translate(0 -470)">
      <path d="M 0 0 C -26 -46 -84 -44 -78 -4 C -74 28 -26 26 0 0 Z M 0 0 C 26 -46 84 -44 78 -4 C 74 28 26 26 0 0 Z" fill="#F0524F" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <circle r={17} fill="#FF8C86" stroke={OUTLINE} strokeWidth={7} />
    </g>
    <Face id="mirror" y={-322} s={0.8} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={68} mouthW={60} lidColor="#CDEFFA" blush={1} {...face} />
  </g>
);

/** Spot-treatment tube, nozzle pointing down. (x, y) = nozzle tip. */
export const SpotGel: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M -14 0 L -26 -44 L 26 -44 L 14 0 Z" fill="#fff" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -54 -44 L -70 -210 L 70 -210 L 54 -44 Z" fill="#3FC1A5" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-76} y={-228} width={152} height={26} rx={8} fill="#2C9C84" stroke={OUTLINE} strokeWidth={8} />
    <text y={-136} textAnchor="middle" fontFamily="Luckiest" fontSize={36} fill="#fff" stroke={OUTLINE} strokeWidth={7} paintOrder="stroke">SPOT</text>
    <text y={-96} textAnchor="middle" fontFamily="Luckiest" fontSize={36} fill="#fff" stroke={OUTLINE} strokeWidth={7} paintOrder="stroke">GEL</text>
  </g>
);
