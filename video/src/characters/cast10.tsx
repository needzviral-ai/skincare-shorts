import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const SKIN = "#F9B79E", MAKEUP = "#D9985F", CREAM = "#E3A872";
const CHIN = "M -196 12 C -166 -20 -178 -268 -66 -268 C -24 -268 -12 -244 0 -232 C 12 -244 24 -268 66 -268 C 178 -268 166 -20 196 12 Z";
const STAR = "M 0 -26 L 7 -7 L 26 0 L 7 7 L 0 26 L -7 7 L -26 0 L -7 -7 Z";

/** Party-going chin with a cleft and a tinsel scarf. (x, y) = where it meets the skin.
 *  `wiped` 0..1 clears the make-up from left to right, `smudge` = morning-after mascara, `bumps` = little spots. */
export const Chin: React.FC<Base & { wiped?: number; smudge?: number; bumps?: number; wave?: number; fresh?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, wiped = 0, smudge = 0, bumps = 0, wave = 0, fresh = 0, t = 0,
}) => {
  const edge = -210 + 420 * wiped;
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-150} y0={-84} cx={-222} cy={-84} x1={-214} y1={-40 - wave * 130} hand={SKIN} />
      <Arm x0={150} y0={-84} cx={222} cy={-84} x1={214} y1={-40 - wave * 130} hand={SKIN} />
      <defs>
        <clipPath id="chin-shape"><path d={CHIN} /></clipPath>
        <clipPath id="chin-made"><rect x={edge} y={-320} width={420} height={360} /></clipPath>
      </defs>
      <path d={CHIN} fill={SKIN} />
      {wiped < 0.99 && (
        <g clipPath="url(#chin-made)">
          <path d={CHIN} fill={MAKEUP} />
          <g clipPath="url(#chin-shape)">
            <ellipse cx={-104} cy={-84} rx={36} ry={22} fill="#EE6B7F" opacity={0.6} />
            <ellipse cx={104} cy={-84} rx={36} ry={22} fill="#EE6B7F" opacity={0.6} />
            {smudge > 0.02 && [-41, 41].map((ex) => (
              <path key={ex} d={`M ${ex - 44} -134 C ${ex - 46} -84 ${ex - 22} -74 ${ex - 12} -82 C ${ex - 8} -58 ${ex + 6} -58 ${ex + 10} -82 C ${ex + 26} -74 ${ex + 46} -90 ${ex + 44} -134 Z`} fill="#3B2E3A" opacity={0.75 * smudge} />
            ))}
            {[[-120, -150], [128, -172], [-84, -222], [92, -230], [126, -40], [-134, -44]].map(([a, b], i) => (
              <path key={i} transform={`translate(${a} ${b}) scale(${0.32 + 0.1 * Math.sin(t * 5 + i * 2)})`} d={STAR} fill="#FFF2A0" />
            ))}
          </g>
        </g>
      )}
      <path d="M 140 -60 C 144 -140 132 -200 100 -234" stroke="#000" opacity={0.16} strokeWidth={15} strokeLinecap="round" fill="none" />
      <path d="M 0 -230 C 4 -216 3 -206 0 -198" stroke={OUTLINE} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d={CHIN} fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      {bumps > 0.02 && [[-118, -196], [124, -128], [66, -252]].map(([a, b], i) => (
        <g key={i} transform={`translate(${a} ${b}) scale(${bumps})`}>
          <circle r={17} fill="#F2766F" stroke={OUTLINE} strokeWidth={6} /><circle cx={-4} cy={-5} r={5} fill="#FFD9CF" />
        </g>
      ))}
      <Face id="chin" y={-134} s={0.82} eyeGap={100} eyeRx={37} eyeRy={42} mouthY={74} mouthW={60} lidColor={wiped > 0.6 ? SKIN : MAKEUP} {...face} />
      {wiped < 0.7 && [-1, 1].map((sg) => (
        <path key={sg} d={`M ${sg * 62} -160 l ${sg * 16} -17 M ${sg * 69} -150 l ${sg * 21} -10 M ${sg * 72} -138 l ${sg * 22} -2`} stroke={OUTLINE} strokeWidth={7} strokeLinecap="round" />
      ))}
      {/* tinsel scarf */}
      {Array.from({ length: 13 }).map((_, i) => {
        const a = -180 + i * 30, b = 2 + 16 * Math.sin((i / 12) * Math.PI);
        return <path key={i} transform={`translate(${a} ${b}) rotate(${i * 23 + 6 * Math.sin(t * 3 + i)}) scale(1.05)`} d={STAR} fill={i % 2 ? "#3FC08A" : "#FFD84D"} stroke={OUTLINE} strokeWidth={5} strokeLinejoin="round" />;
      })}
      {fresh > 0.02 && [[-215, -200], [215, -225], [-140, -320]].map(([gx, gy], i) => (
        <path key={i} transform={`translate(${gx} ${gy}) scale(${fresh * (0.9 + 0.25 * Math.sin(t * 6 + i))})`} d={STAR} fill="#FFF6A8" stroke={OUTLINE} strokeWidth={4} />
      ))}
    </g>
  );
};

/** Party-animal foundation bottle with a gold cap and bow tie. (x, y) = bottom centre. */
export const Foundation: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-112} y0={-120} cx={-186} cy={-120} x1={-172} y1={-70 - 150 * wave} hand="#FFD84D" />
    <Arm x0={112} y0={-120} cx={186} cy={-120} x1={172} y1={-70 - 150 * wave} hand="#FFD84D" />
    <rect x={-42} y={-336} width={84} height={50} fill="#C99A2E" stroke={OUTLINE} strokeWidth={9} />
    <rect x={-62} y={-436} width={124} height={112} rx={16} fill="#FFD84D" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -36 -414 L -36 -348" stroke="#FFF3B8" strokeWidth={14} strokeLinecap="round" />
    <path d="M 38 -416 L 38 -346" stroke="#D9A92B" strokeWidth={12} strokeLinecap="round" />
    <rect x={-120} y={-300} width={240} height={300} rx={48} fill="#F7E3D0" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -100 -238 Q -50 -256 0 -240 T 100 -240 L 100 -50 Q 100 -20 70 -20 L -70 -20 Q -100 -20 -100 -50 Z" fill={CREAM} />
    <path d="M 84 -210 L 84 -60" stroke="#C08650" strokeWidth={14} strokeLinecap="round" />
    <path d="M -90 -250 L -90 -272" stroke="#fff" strokeWidth={14} strokeLinecap="round" />
    <g transform="translate(0 -44)">
      <path d="M 0 0 L -52 -26 L -52 26 Z M 0 0 L 52 -26 L 52 26 Z" fill="#7B5CE0" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <circle r={14} fill="#B9A4FF" stroke={OUTLINE} strokeWidth={7} />
    </g>
    <Face id="foundation" y={-182} s={0.86} eyeGap={96} eyeRx={37} eyeRy={42} mouthY={68} mouthW={74} lidColor={CREAM} teeth {...face} />
  </g>
);

const PILLOW = "M -166 -8 C -140 -60 -140 -210 -166 -272 C -178 -300 -140 -304 -120 -290 C -60 -272 60 -272 120 -290 C 140 -304 178 -300 166 -272 C 140 -210 140 -60 166 -8 C 178 18 140 22 120 8 C 60 -8 -60 -8 -120 8 C -140 22 -178 18 -166 -8 Z";
/** Long-suffering, freshly washed pillow. (x, y) = bottom centre. `print` 0..1 = last night's face on the pillowcase. */
export const Pillow: React.FC<Base & { print?: number; wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, print = 0, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-142} y0={-110} cx={-196} cy={-104} x1={-182} y1={-56 - 120 * wave} hand="#fff" />
    <Arm x0={142} y0={-110} cx={196} cy={-104} x1={182} y1={-56 - 120 * wave} hand="#fff" />
    <clipPath id="pillow-shape"><path d={PILLOW} /></clipPath>
    <path d={PILLOW} fill="#F4F8FF" />
    <g clipPath="url(#pillow-shape)">
      {[-120, -72, 72, 120].map((a) => <rect key={a} x={a - 8} y={-310} width={16} height={340} fill="#BFD4F7" />)}
      {print > 0.02 && (
        <g transform={`translate(66 -226) rotate(12) scale(${print})`}>
          <path d="M -74 -8 C -80 -58 74 -62 76 -8 C 80 44 34 60 0 58 C -40 58 -72 38 -74 -8 Z" fill={MAKEUP} opacity={0.9} />
          <path d="M -46 -14 q 16 14 32 0 M -44 -8 l -8 12 M -30 -4 l 0 14 M -16 -8 l 8 11 M 14 -14 q 16 14 32 0 M 16 -8 l -8 11 M 30 -4 l 0 14 M 44 -8 l 8 12" stroke="#3B2E3A" strokeWidth={6} strokeLinecap="round" fill="none" />
          <path d="M -22 30 C -14 20 -6 20 0 26 C 6 20 14 20 22 30 C 12 44 -12 44 -22 30 Z" fill="#D8324F" />
        </g>
      )}
    </g>
    <path d={PILLOW} fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <Face id="pillow" y={-138} s={0.8} eyeGap={98} eyeRx={36} eyeRy={41} mouthY={70} mouthW={62} lidColor="#F4F8FF" {...face} />
  </g>
);

/** Kind cotton pad on a drawstring. (x, y) = centre. `dirty` 0..1 = make-up picked up on the rim. */
export const CottonPad: React.FC<Base & { dirty?: number; wave?: number; hung?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, dirty = 0, wave = 0, hung = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    {hung > 0.02 && <line x1={0} y1={-130} x2={0} y2={-1100} stroke={OUTLINE} strokeWidth={8} opacity={hung} />}
    <Arm x0={-126} y0={20} cx={-184} cy={26} x1={-170} y1={76 - 130 * wave} hand="#fff" />
    <Arm x0={126} y0={20} cx={184} cy={26} x1={170} y1={76 - 130 * wave} hand="#fff" />
    <circle r={138} fill="#FFFDF8" stroke={OUTLINE} strokeWidth={10} />
    <path d="M 60 104 A 120 120 0 0 0 118 -26" stroke="#E3DCEB" strokeWidth={15} strokeLinecap="round" fill="none" />
    <circle r={116} fill="none" stroke="#A9DDF0" strokeWidth={7} strokeDasharray="20 15" strokeLinecap="round" />
    {dirty > 0.02 && <path d="M -88 90 C -50 74 50 74 88 90 C 50 142 -50 142 -88 90 Z" fill={MAKEUP} opacity={0.9 * dirty} />}
    {/* water-drop hair clip */}
    <path d="M -78 -150 C -46 -112 -46 -78 -78 -78 C -110 -78 -110 -112 -78 -150 Z" fill="#6CCBF0" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -88 -104 q 0 12 9 13" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" />
    <Face id="pad" y={-22} s={0.84} eyeGap={98} eyeRx={36} eyeRy={41} mouthY={70} mouthW={60} lidColor="#FFFDF8" blush={1} {...face} />
  </g>
);

/** Red, watery eye with runny mascara (illustration only). (x, y) = centre. */
export const SoreEye: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${2 * Math.sin(t * 9)})`}>
    <circle r={150} fill="#FFE27A" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -108 6 Q 0 -96 108 6 Q 0 92 -108 6 Z" fill="#FFE3E0" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -92 6 q 18 -10 30 0 q 8 8 20 2 M -70 -14 q 14 2 22 10 M 92 6 q -18 -10 -30 0 q -8 8 -20 2 M 70 26 q -14 0 -24 -8" stroke="#E8303A" strokeWidth={6} strokeLinecap="round" fill="none" />
    <circle cy={2} r={35} fill="#6BA6D6" stroke={OUTLINE} strokeWidth={8} /><circle cy={2} r={15} fill="#1a1012" /><circle cx={9} cy={-8} r={7} fill="#fff" />
    <path d="M -92 -16 l -18 -26 M -58 -40 l -12 -32 M -18 -52 l -4 -34 M 22 -52 l 6 -34 M 60 -38 l 14 -30 M 94 -14 l 18 -24" stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" />
    <path d="M -48 52 C -44 74 -54 92 -46 112 M 34 54 C 40 70 32 84 38 98" stroke="#3B2E3A" strokeWidth={15} strokeLinecap="round" fill="none" />
  </g>
);
