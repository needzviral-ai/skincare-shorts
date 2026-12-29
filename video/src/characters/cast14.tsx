import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(",")})`;

const KNIT = "#3DBE8B", KNIT_DARK = "#248A62", KNIT_LIGHT = "#BDF2DA";

/** Freezing, dramatic big toe. (x, y) = bottom centre. cold / itchy / cosy are 0..1. */
export const Toe: React.FC<Base & { cold?: number; itchy?: number; cosy?: number; wave?: number; scratch?: number; t?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, cold = 0, itchy = 0, cosy = 0, wave = 0, scratch = 0, t = 0 }) => {
  const skin = mix([246, 184, 152], [172, 196, 232], cold), shade = mix([222, 143, 112], [120, 148, 200], cold);
  const c = Math.min(1, cosy);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      {c > 0.02 && (
        <g transform={`translate(0 ${(1 - c) * 60}) scale(1 ${cosy})`}>
          <path d="M -178 0 L -184 -190 C -186 -330 -110 -404 0 -404 C 110 -404 186 -330 184 -190 L 178 0 Z" fill={KNIT} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
          <path d="M -140 -300 C -100 -360 -50 -380 0 -380 C 50 -380 100 -360 140 -300" stroke={KNIT_LIGHT} strokeWidth={14} strokeDasharray="20 16" strokeLinecap="round" fill="none" />
          <g transform="translate(0 -418)">
            <circle r={40} fill={KNIT_LIGHT} stroke={OUTLINE} strokeWidth={9} />
            <path d="M -16 -8 L 0 6 L 18 -12" stroke={KNIT} strokeWidth={8} strokeLinecap="round" fill="none" />
          </g>
        </g>
      )}
      {c < 0.5 && <Arm x0={-132} y0={-90} cx={-200} cy={-92} x1={-188} y1={-34 - 130 * wave} hand={skin} />}
      <path d="M -138 0 L -142 -190 C -142 -300 -84 -356 0 -356 C 84 -356 142 -300 142 -190 L 138 0 Z" fill={skin} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M 120 -40 L 122 -186 C 122 -240 108 -284 84 -308" stroke={shade} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M -74 -262 C -82 -318 -50 -338 0 -338 C 50 -338 82 -318 74 -262 C 40 -248 -40 -248 -74 -262 Z" fill={mix([255, 226, 214], [222, 232, 250], cold)} stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -50 -306 C -40 -320 -24 -324 -8 -324" stroke="#fff" strokeWidth={10} strokeLinecap="round" fill="none" />
      {itchy > 0.02 && [[-106, -214, 19], [-104, -52, 24], [100, -108, 21], [98, -230, 15], [56, -34, 18], [-52, -30, 13]].map(([a, b, r], i) => (
        <g key={i} opacity={Math.min(1, itchy)}>
          <ellipse cx={a} cy={b} rx={r * (1.1 + 0.06 * Math.sin(t * 6 + i))} ry={r * 0.9} fill="#D8486B" opacity={0.85} />
          <ellipse cx={a} cy={b} rx={r * 0.55} ry={r * 0.45} fill="#A8336F" opacity={0.75} />
        </g>
      ))}
      <Face id="toe" y={-166} s={0.86} eyeGap={96} eyeRx={37} eyeRy={42} mouthY={72} mouthW={62} lidColor={skin} blush={1} teeth {...face} />
      {c < 0.5 && <Arm x0={132} y0={-90} cx={214 - 20 * scratch} cy={-92 - 30 * scratch} x1={188 - 74 * scratch} y1={-34 - 130 * wave - 60 * scratch + 16 * scratch * Math.sin(t * 30)} hand={skin} />}
      {c > 0.02 && (
        <g transform={`translate(0 ${(1 - c) * 60}) scale(1 ${cosy})`}>
          <path d="M -184 -52 L 184 -52 L 178 0 L -178 0 Z" fill={KNIT} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
          {[-140, -100, -60, -20, 20, 60, 100, 140].map((a) => <path key={a} d={`M ${a} -36 L ${a} -14`} stroke={KNIT_LIGHT} strokeWidth={10} strokeLinecap="round" />)}
        </g>
      )}
    </g>
  );
};

/** Over-friendly radiator. (x, y) = bottom centre. `heat` 0..1 = wavy heat lines, `towel` drapes a towel on top. */
export const Radiator: React.FC<Base & { heat?: number; t?: number; wave?: number; towel?: boolean }> = ({ x, y, s = 1, rot = 0, squash = 1, face, heat = 0, t = 0, wave = 0, towel = false }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    {heat > 0.02 && [-120, -40, 40, 120].map((a, i) => {
      const w = 14 * Math.sin(t * 7 + i);
      const d = `M ${a} -352 q ${22 + w} -26 0 -52 q ${-22 - w} -26 0 -52`;
      return <g key={a} opacity={heat}><path d={d} stroke={OUTLINE} strokeWidth={24} strokeLinecap="round" fill="none" /><path d={d} stroke="#FFC23C" strokeWidth={12} strokeLinecap="round" fill="none" /></g>;
    })}
    <Arm x0={-176} y0={-150} cx={-236} cy={-150} x1={-222} y1={-90 - 120 * wave} hand="#FFD3BD" />
    <Arm x0={176} y0={-150} cx={244} cy={-150} x1={230} y1={-90 - 150 * wave} hand="#FFD3BD" />
    {[-128, 128].map((a) => <rect key={a} x={a - 22} y={-44} width={44} height={44} rx={10} fill="#C74F2E" stroke={OUTLINE} strokeWidth={9} />)}
    <rect x={-190} y={-286} width={380} height={34} rx={14} fill="#C74F2E" stroke={OUTLINE} strokeWidth={9} />
    <rect x={-190} y={-74} width={380} height={34} rx={14} fill="#C74F2E" stroke={OUTLINE} strokeWidth={9} />
    {[-144, -72, 0, 72, 144].map((a) => (
      <g key={a}>
        <rect x={a - 37} y={-330} width={74} height={304} rx={35} fill="#FF7A4D" stroke={OUTLINE} strokeWidth={10} />
        <path d={`M ${a - 16} -290 L ${a - 16} -252`} stroke="#FFC4A8" strokeWidth={11} strokeLinecap="round" />
        <path d={`M ${a + 20} -86 L ${a + 20} -62`} stroke="#D9552F" strokeWidth={11} strokeLinecap="round" />
      </g>
    ))}
    <rect x={-108} y={-248} width={216} height={172} rx={64} fill="#FF7A4D" />
    {towel && (
      <g>
        <path d="M -128 -352 L 128 -352 L 136 -262 L -136 -262 Z" fill="#8FD3FF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
        <path d="M -128 -288 L 128 -288" stroke="#fff" strokeWidth={12} />
      </g>
    )}
    <Face id="rad" y={-184} s={0.88} eyeGap={98} eyeRx={37} eyeRy={41} mouthY={70} mouthW={76} lidColor="#FF7A4D" teeth {...face} />
  </g>
);

/** Deadpan hot water bottle. (x, y) = bottom centre. */
export const HotBottle: React.FC<Base & { open?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, open = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-134} y0={-130} cx={-200} cy={-130} x1={-186} y1={-70 - 70 * open} hand="#FFC2CF" w={16} />
    <Arm x0={134} y0={-130} cx={206} cy={-130} x1={196} y1={-70 - 70 * open} hand="#FFC2CF" w={16} />
    <rect x={-36} y={-404} width={72} height={46} rx={14} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -58 -366 L 58 -366 L 44 -290 L -44 -290 Z" fill="#C63C5B" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -56 -308 L 56 -308 C 118 -304 146 -270 146 -214 L 146 -62 C 146 -20 118 0 78 0 L -78 0 C -118 0 -146 -20 -146 -62 L -146 -214 C -146 -270 -118 -304 -56 -308 Z" fill="#EE6480" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 122 -222 L 122 -70" stroke="#C63C5B" strokeWidth={14} strokeLinecap="round" />
    <path d="M -120 -220 C -120 -254 -106 -272 -84 -280" stroke="#FFC2CF" strokeWidth={13} strokeLinecap="round" fill="none" />
    {[-72, -36, 0, 36, 72].map((a) => <path key={a} d={`M ${a} -44 L ${a} -22`} stroke="#C63C5B" strokeWidth={10} strokeLinecap="round" />)}
    <Face id="hottie" y={-188} s={0.84} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={74} mouthW={58} lidColor="#EE6480" {...face} />
  </g>
);

/** Calm, cosy sock (the narrator). (x, y) = bottom centre of the leg; the foot points left. */
export const Sock: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={116} y0={-180} cx={182} cy={-180} x1={164} y1={-120} hand={KNIT_LIGHT} />
    <path d="M -122 -360 L 122 -360 L 124 -70 C 124 -20 96 0 56 0 L -148 0 C -204 0 -222 -34 -214 -62 C -206 -92 -172 -100 -124 -104 Z" fill={KNIT} stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -152 -8 C -204 -8 -214 -36 -206 -60 C -200 -80 -178 -90 -148 -94 C -128 -70 -128 -34 -152 -8 Z" fill={KNIT_LIGHT} stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 118 -96 C 80 -92 58 -56 62 -6" stroke={OUTLINE} strokeWidth={7} fill="none" />
    <path d="M 104 -296 L 104 -130" stroke={KNIT_DARK} strokeWidth={13} strokeLinecap="round" />
    <path d="M -92 -44 L 26 -44" stroke={KNIT_LIGHT} strokeWidth={12} strokeDasharray="18 16" strokeLinecap="round" />
    <rect x={-142} y={-404} width={284} height={78} rx={28} fill={KNIT_LIGHT} stroke={OUTLINE} strokeWidth={10} />
    {[-100, -60, -20, 20, 60, 100].map((a) => <path key={a} d={`M ${a} -384 L ${a} -346`} stroke={KNIT} strokeWidth={10} strokeLinecap="round" />)}
    <Face id="sock" y={-222} s={0.86} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={74} mouthW={60} lidColor={KNIT} blush={1} {...face} />
    <Arm x0={-116} y0={-180} cx={-190} cy={-180} x1={-184} y1={-140 - 130 * wave} hand={KNIT_LIGHT} />
  </g>
);
