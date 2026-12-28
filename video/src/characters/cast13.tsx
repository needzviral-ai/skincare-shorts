import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

export const FLAKE = "M -150 -40 L -166 -118 L -122 -150 L -112 -214 L -44 -206 L -4 -250 L 52 -212 L 118 -222 L 130 -152 L 170 -112 L 144 -58 L 156 -8 L 74 6 L 20 -8 L -40 8 L -92 -10 Z";

/** Drama-queen dandruff flake. (x, y) = bottom centre. `foam` 0..1 = shampoo lather on top. */
export const Flake: React.FC<Base & { id: string; wave?: number; foam?: number }> = ({ id, x, y, s = 1, rot = 0, squash = 1, face, wave = 0, foam = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-140} y0={-84} cx={-206} cy={-86} x1={-198} y1={-30 - wave * 140} hand="#FFF6E2" />
    <Arm x0={140} y0={-84} cx={206} cy={-86} x1={198} y1={-30 - wave * 140} hand="#FFF6E2" />
    <path d={FLAKE} fill="#FFF6E2" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 148 -108 L 126 -62 L 134 -22 L 74 -12" stroke="#E3CFA6" strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    <path d="M -142 -112 L -104 -138 L -96 -194" stroke="#fff" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" fill="none" />
    <path d="M -30 -190 L -6 -206 L 14 -188 M -132 -52 L -112 -34" stroke="#E3CFA6" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {foam > 0.02 && <Lather k={foam} />}
    <Face id={id} y={-122} s={0.86} eyeGap={98} eyeRx={38} eyeRy={43} mouthY={72} mouthW={64} lidColor="#FFF6E2" blush={1} {...face} />
  </g>
);

const Lather: React.FC<{ k: number }> = ({ k }) => (
  <g transform={`translate(0 -216) scale(${k})`}>
    <path d="M -128 26 C -156 -10 -112 -44 -78 -30 C -74 -78 -14 -84 0 -48 C 22 -88 82 -72 78 -30 C 118 -42 152 -4 126 26 C 96 44 80 22 52 30 C 30 42 6 24 -20 32 C -48 42 -66 24 -88 32 C -104 40 -118 36 -128 26 Z" fill="#fff" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    {[[-70, 0, 14], [-10, -26, 18], [54, -8, 13], [96, 4, 9]].map(([a, b, r]) => <circle key={a} cx={a} cy={b} r={r} fill="#DDF3FF" stroke="#9CCBE8" strokeWidth={5} />)}
  </g>
);

/** Dry, seen-it-all bobble hat. (x, y) = bottom centre. */
export const Beanie: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-140} y0={-60} cx={-196} cy={-64} x1={-184} y1={-14} hand="#C9A7F2" w={16} />
    <Arm x0={140} y0={-60} cx={200} cy={-64} x1={188} y1={-14 - 150 * wave} hand="#C9A7F2" w={16} />
    <g transform={`translate(0 -336) rotate(${7 * Math.sin(t * 3)})`}>
      <path d={Array.from({ length: 24 }).map((_, i) => { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 46 : 60; return `${i ? "L" : "M"} ${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join(" ") + " Z"}
        fill="#FFD84D" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    </g>
    <path d="M -146 -60 C -152 -220 -86 -300 0 -300 C 86 -300 152 -220 146 -60 Z" fill="#8E5BD0" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -76 -262 C -46 -238 46 -238 76 -262" stroke="#C9A7F2" strokeWidth={14} strokeLinecap="round" fill="none" />
    <path d="M 122 -100 C 122 -170 104 -220 80 -244" stroke="#6A3DA8" strokeWidth={15} strokeLinecap="round" fill="none" />
    <rect x={-164} y={-72} width={328} height={72} rx={30} fill="#C9A7F2" stroke={OUTLINE} strokeWidth={10} />
    {[-120, -80, -40, 0, 40, 80, 120].map((a) => <path key={a} d={`M ${a} -54 L ${a} -18`} stroke="#8E5BD0" strokeWidth={9} strokeLinecap="round" />)}
    <Face id="beanie" y={-176} s={0.84} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={68} mouthW={60} lidColor="#8E5BD0" {...face} />
  </g>
);

/** Over-keen shower head on a pipe from the ceiling. (x, y) = centre of the face. `spray` 0..1 = water. */
export const ShowerHead: React.FC<Base & { spray?: number; t?: number; reach?: number; pipe?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, spray = 0, t = 0, reach = 560, pipe = 900 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    {spray > 0.02 && [-3, -2, -1, 0, 1, 2, 3].map((i) => [0, 1, 2, 3].map((j) => {
      const q = (t * 2.6 + j / 4 + Math.abs(i) * 0.09) % 1;
      return <path key={`${i}-${j}`} transform={`translate(${i * 40 + i * 16 * q} ${170 + q * reach})`} opacity={spray * (1 - 0.4 * q)}
        d="M 0 -30 C 16 -4 16 14 0 16 C -16 14 -16 -4 0 -30 Z" fill="#6CC4FF" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />;
    }))}
    <path d={`M 0 -120 L 0 ${-pipe}`} stroke={OUTLINE} strokeWidth={62} fill="none" />
    <path d={`M 0 -120 L 0 ${-pipe}`} stroke="#C9D3E0" strokeWidth={42} fill="none" />
    <path d={`M -10 -130 L -10 ${-pipe}`} stroke="#fff" strokeWidth={9} fill="none" />
    <rect x={-58} y={-162} width={116} height={50} rx={16} fill="#8FA1B8" stroke={OUTLINE} strokeWidth={10} />
    <path d="M -74 -120 C -120 -112 -152 -40 -164 92 L 164 92 C 152 -40 120 -112 74 -120 Z" fill="#C9D3E0" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 138 62 C 130 -20 110 -70 84 -92" stroke="#8FA1B8" strokeWidth={16} strokeLinecap="round" fill="none" />
    <rect x={-182} y={84} width={364} height={50} rx={25} fill="#5B9BE8" stroke={OUTLINE} strokeWidth={10} />
    {[-120, -72, -24, 24, 72, 120].map((a) => <circle key={a} cx={a} cy={112} r={9} fill={OUTLINE} />)}
    <Face id="shower" y={-28} s={0.84} eyeGap={98} eyeRx={37} eyeRy={41} mouthY={66} mouthW={74} lidColor="#C9D3E0" teeth {...face} />
  </g>
);

/** Calm anti-dandruff shampoo bottle. (x, y) = bottom centre. `tip` 0..1 squeezes. */
export const Shampoo: React.FC<Base & { wave?: number; tip?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, tip = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-116} y0={-150} cx={-186} cy={-150} x1={-176} y1={-96 - 140 * wave} hand="#fff" />
    <Arm x0={116} y0={-150} cx={178} cy={-150} x1={166} y1={-96} hand="#fff" />
    <g transform={`translate(0 ${18 * tip})`}>
      <rect x={-62} y={-420} width={124} height={70} rx={18} fill="#fff" stroke={OUTLINE} strokeWidth={10} />
      <path d="M -40 -384 L 40 -384" stroke="#CFD8E6" strokeWidth={9} strokeLinecap="round" />
    </g>
    <path d="M -74 -356 L 74 -356 C 122 -340 128 -300 124 -240 L 116 -30 C 114 -8 100 0 80 0 L -80 0 C -100 0 -114 -8 -116 -30 L -124 -240 C -128 -300 -122 -340 -74 -356 Z" fill="#22B8A6" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M 100 -290 L 94 -100" stroke="#12897B" strokeWidth={15} strokeLinecap="round" />
    <path d="M -100 -286 L -98 -226" stroke="#A9F0E6" strokeWidth={13} strokeLinecap="round" />
    <rect x={-96} y={-92} width={192} height={66} rx={14} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={7} />
    <text y={-65} textAnchor="middle" fontFamily="Luckiest" fontSize={23} fill="#12897B">ANTI-DANDRUFF</text>
    <text y={-37} textAnchor="middle" fontFamily="Luckiest" fontSize={27} fill={OUTLINE}>SHAMPOO</text>
    <Face id="shampoo" y={-228} s={0.86} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={72} mouthW={60} lidColor="#22B8A6" blush={1} {...face} />
  </g>
);
