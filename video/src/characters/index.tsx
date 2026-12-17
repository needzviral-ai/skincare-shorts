import React from "react";
import { Face, FaceProps } from "../kit/Face";
import { OUTLINE } from "../kit/util";

type FaceIn = Omit<FaceProps, "id" | "lidColor">;

/** Spot: a red dome on the skin surface. (x, y) = centre of its base on the surface. */
export const Spot: React.FC<{ x: number; y: number; size: number; squash?: number; face: FaceIn }> = ({ x, y, size, squash = 1, face }) => {
  const w = 270, h = 180;
  return (
    <g transform={`translate(${x} ${y}) scale(${size / Math.sqrt(squash)} ${size * squash})`}>
      <defs>
        <radialGradient id="spotG" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#FF8A80" /><stop offset="0.6" stopColor="#F0524F" /><stop offset="1" stopColor="#C93636" />
        </radialGradient>
      </defs>
      <ellipse cx={0} cy={40} rx={w * 0.62} ry={70} fill="#E45A55" opacity={0.55} />
      <path d={`M ${-w / 2} 6 C ${-w / 2} ${-h * 0.8} ${-w * 0.28} ${-h} 0 ${-h} C ${w * 0.28} ${-h} ${w / 2} ${-h * 0.8} ${w / 2} 6 Z`}
        fill="url(#spotG)" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <ellipse cx={-w * 0.22} cy={-h * 0.62} rx={26} ry={14} fill="#fff" opacity={0.35} transform={`rotate(-30 ${-w * 0.22} ${-h * 0.62})`} />
      <ellipse cx={0} cy={-h * 0.94} rx={34} ry={16} fill="#FFF3C4" stroke={OUTLINE} strokeWidth={6} />
      <Face id="spot" y={-h * 0.48} s={0.78} eyeGap={98} eyeRx={36} eyeRy={40} mouthY={62} mouthW={62} lidColor="#E9504D" {...face} />
    </g>
  );
};

/** Toothpaste tube standing on its cap. (x, y) = bottom of cap. Rotates about its middle. */
export const Toothpaste: React.FC<{ x: number; y: number; tilt?: number; squash?: number; scale?: number; wave?: number; face: FaceIn }> = ({
  x, y, tilt = 0, squash = 1, scale = 1, wave = 0, face,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt} 0 -280) translate(0 -280) scale(${1 / Math.sqrt(squash)} ${squash}) translate(0 280)`}>
    <defs>
      <linearGradient id="tubeG" x1="0" x2="1">
        <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F2F7FA" /><stop offset="1" stopColor="#D3E2EA" />
      </linearGradient>
    </defs>
    {/* arms */}
    <path d={`M -100 -260 Q -175 -230 -190 ${-170 - wave * 140}`} stroke={OUTLINE} strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={-190} cy={-170 - wave * 140} r={24} fill="#fff" stroke={OUTLINE} strokeWidth={8} />
    <path d="M 100 -260 Q 170 -220 168 -160" stroke={OUTLINE} strokeWidth={14} fill="none" strokeLinecap="round" />
    <circle cx={168} cy={-160} r={24} fill="#fff" stroke={OUTLINE} strokeWidth={8} />
    {/* body */}
    <path d="M -38 -80 L -98 -140 L -118 -470 L 118 -470 L 98 -140 L 38 -80 Z" fill="url(#tubeG)" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <path d="M -108 -230 L 108 -230 L 104 -160 L -104 -160 Z" fill="#2E9BE0" />
    <path d="M -110 -255 L 110 -255" stroke="#F0524F" strokeWidth={14} />
    <text x={0} y={-180} textAnchor="middle" fontFamily="Luckiest" fontSize={50} fill="#fff" stroke={OUTLINE} strokeWidth={5} paintOrder="stroke">MINT</text>
    <path d="M -118 -470 L -122 -505 L 122 -505 L 118 -470" fill="#E6EEF2" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    {[-90, -54, -18, 18, 54, 90].map((k) => <line key={k} x1={k} x2={k} y1={-503} y2={-472} stroke="#9FB3BE" strokeWidth={5} />)}
    {/* cap */}
    <rect x={-48} y={-84} width={96} height={84} rx={14} fill="#2E9BE0" stroke={OUTLINE} strokeWidth={9} />
    {[-26, -8, 10, 28].map((k) => <line key={k} x1={k} x2={k} y1={-72} y2={-12} stroke="#1D6FA8" strokeWidth={5} />)}
    <Face id="tp" y={-370} s={0.9} eyeGap={100} eyeRx={38} eyeRy={44} mouthY={70} mouthW={86} lidColor="#F2F5F7" teeth {...face} />
  </g>
);

/** Skin cell: round blob in the epidermis. `dry` 0..1 dulls the colour and adds cracks; `panic` adds sweat. */
export const Cell: React.FC<{ id: string; x: number; y: number; r?: number; squash?: number; dry?: number; panic?: number; face: FaceIn }> = ({
  id, x, y, r = 72, squash = 1, dry = 0, panic = 0, face,
}) => {
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * dry)).join(",")})`;
  const fill = mix([255, 214, 200], [226, 170, 140]);
  return (
    <g transform={`translate(${x} ${y}) scale(${1 / Math.sqrt(squash)} ${squash})`}>
      <ellipse cx={0} cy={0} rx={r * 1.08} ry={r} fill={fill} stroke={OUTLINE} strokeWidth={8} />
      <ellipse cx={-r * 0.35} cy={-r * 0.5} rx={r * 0.32} ry={r * 0.16} fill="#fff" opacity={0.4} />
      <circle cx={r * 0.62} cy={-r * 0.45} r={r * 0.16} fill="#F2A1A0" stroke={OUTLINE} strokeWidth={5} />
      {dry > 0.05 && (
        <path d={`M ${-r * 0.9} ${r * 0.1} l 18 -10 l 10 16 l 16 -12 M ${r * 0.55} ${r * 0.5} l 12 -14 l 12 10`} stroke={OUTLINE}
          strokeWidth={5} fill="none" opacity={dry} strokeLinejoin="round" />
      )}
      {panic > 0.05 && (
        <path d={`M ${r * 0.95} ${-r * 0.2} q -14 26 0 32 q 14 -6 0 -32 Z`} fill="#8FD3FF" stroke={OUTLINE} strokeWidth={5} opacity={panic} />
      )}
      <Face id={id} y={-8} s={0.62} eyeGap={92} eyeRx={36} eyeRy={42} mouthY={62} mouthW={52} lidColor={fill} {...face} />
    </g>
  );
};

/** Spot patch: a round hydrocolloid sticker. (x, y) = centre. */
export const Patch: React.FC<{ x: number; y: number; r?: number; rot?: number; squash?: number; opacity?: number; faceY?: number; face: FaceIn }> = ({
  x, y, r = 175, rot = 0, squash = 1, opacity = 0.92, faceY = 0, face,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 / Math.sqrt(squash)} ${squash})`}>
    <defs>
      <radialGradient id="patchG" cx="0.4" cy="0.35" r="0.75">
        <stop offset="0" stopColor="#FFF4DE" /><stop offset="1" stopColor="#E8C99A" />
      </radialGradient>
    </defs>
    <circle r={r} fill="url(#patchG)" opacity={opacity} stroke={OUTLINE} strokeWidth={9} />
    <circle r={r - 22} fill="none" stroke="#D9B27B" strokeWidth={5} strokeDasharray="14 12" opacity={0.8} />
    <path d={`M ${-r * 0.62} ${-r * 0.42} A ${r * 0.75} ${r * 0.75} 0 0 1 ${-r * 0.1} ${-r * 0.76}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.7} />
    <Face id="patch" y={faceY} s={0.8} eyeGap={96} eyeRx={34} eyeRy={40} mouthY={64} mouthW={64} lidColor="#F1DAB4" blush={1} {...face} />
  </g>
);

/** Shower head on a wall pipe. (x, y) = centre of the head; the pipe runs to (pipeX, pipeY). `heat` 0..1 glows the rim. */
export const ShowerHead: React.FC<{ x: number; y: number; pipeX?: number; pipeY?: number; scale?: number; squash?: number; heat?: number; rot?: number; face: FaceIn }> = ({
  x, y, pipeX, pipeY = 0, scale = 1, squash = 1, heat = 0, rot = 0, face,
}) => {
  const rim = `rgb(${Math.round(150 + 105 * heat)},${Math.round(170 - 60 * heat)},${Math.round(185 - 120 * heat)})`;
  return (
    <g>
      {pipeX !== undefined && (
        <g strokeLinecap="round" fill="none">
          <path d={`M ${pipeX} ${pipeY} Q ${x + 40} ${pipeY - 10} ${x + 30} ${y - 120 * scale}`} stroke="#2B1B1E" strokeWidth={46 * scale} />
          <path d={`M ${pipeX} ${pipeY} Q ${x + 40} ${pipeY - 10} ${x + 30} ${y - 120 * scale}`} stroke="#C9D4DB" strokeWidth={28 * scale} />
        </g>
      )}
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale / Math.sqrt(squash)} ${scale * squash})`}>
        <defs>
          <radialGradient id="chromeG" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.55" stopColor="#DCE5EB" /><stop offset="1" stopColor="#A3B4C0" />
          </radialGradient>
        </defs>
        <rect x={-26} y={-150} width={60} height={50} rx={12} fill="#C9D4DB" stroke={OUTLINE} strokeWidth={8} />
        <circle r={150} fill={rim} stroke={OUTLINE} strokeWidth={10} />
        <circle r={128} fill="url(#chromeG)" stroke={OUTLINE} strokeWidth={6} />
        {Array.from({ length: 9 }).map((_, i) => {
          const a = Math.PI * (0.18 + 0.64 * (i / 8));
          return <circle key={i} cx={Math.cos(a) * 108} cy={Math.sin(a) * 108} r={7} fill="#5F7380" />;
        })}
        <ellipse cx={-62} cy={-78} rx={34} ry={14} fill="#fff" opacity={0.75} transform="rotate(-35 -62 -78)" />
        <Face id="shower" y={-20} s={0.85} eyeGap={100} eyeRx={36} eyeRy={42} mouthY={66} mouthW={80} lidColor="#D6E0E6" teeth {...face} />
      </g>
    </g>
  );
};

/** Fluffy bath towel. (x, y) = centre. */
export const Towel: React.FC<{ x: number; y: number; scale?: number; squash?: number; rot?: number; wave?: number; face: FaceIn }> = ({
  x, y, scale = 1, squash = 1, rot = 0, wave = 0, face,
}) => {
  const w = 270, h = 340;
  let fluff = "";
  for (let i = 0; i <= 9; i++) fluff += ` M ${-w / 2 + 8 + i * ((w - 16) / 9)} ${h / 2 - 4} l 0 22`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale / Math.sqrt(squash)} ${scale * squash})`}>
      <path d={`M -130 -60 Q -190 -40 -200 ${10 - wave * 120}`} stroke={OUTLINE} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={-200} cy={10 - wave * 120} r={24} fill="#6EC6F0" stroke={OUTLINE} strokeWidth={8} />
      <path d="M 130 -60 Q 190 -30 192 20" stroke={OUTLINE} strokeWidth={14} fill="none" strokeLinecap="round" />
      <circle cx={192} cy={20} r={24} fill="#6EC6F0" stroke={OUTLINE} strokeWidth={8} />
      <path d={fluff} stroke={OUTLINE} strokeWidth={8} strokeLinecap="round" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill="#6EC6F0" stroke={OUTLINE} strokeWidth={9} />
      <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={46} rx={26} fill="#8FD6F7" />
      <rect x={-w / 2 + 5} y={h / 2 - 92} width={w - 10} height={18} fill="#FFFFFF" />
      <rect x={-w / 2 + 5} y={h / 2 - 62} width={w - 10} height={10} fill="#FFFFFF" />
      <line x1={-w / 2} x2={w / 2} y1={h / 2 - 92} y2={h / 2 - 92} stroke="#3FA4D6" strokeWidth={4} />
      <Face id="towel" y={-50} s={0.8} eyeGap={100} eyeRx={36} eyeRy={40} mouthY={64} mouthW={64} lidColor="#6EC6F0" {...face} />
    </g>
  );
};

/** Tub of moisturiser. (x, y) = bottom centre. `lidOpen` 0..1 flips the lid up to show the cream. */
export const Moisturiser: React.FC<{ x: number; y: number; scale?: number; squash?: number; lidOpen?: number; face: FaceIn }> = ({
  x, y, scale = 1, squash = 1, lidOpen = 0, face,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale / Math.sqrt(squash)} ${scale * squash})`}>
    <defs>
      <linearGradient id="jarG" x1="0" x2="1">
        <stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#F3ECF8" /><stop offset="1" stopColor="#D9CBE6" />
      </linearGradient>
    </defs>
    <path d="M -130 -200 Q -60 -250 0 -235 Q 60 -250 130 -200 Z" fill="#FFFFFF" stroke={OUTLINE} strokeWidth={7} opacity={lidOpen > 0.05 ? 1 : 0} />
    <path d="M -135 -195 L -125 -12 Q -125 0 -110 0 L 110 0 Q 125 0 125 -12 L 135 -195 Z" fill="url(#jarG)" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-128} y={-70} width={256} height={46} fill="#9C7BD3" />
    <path d="M -10 -62 q 10 -16 20 0 a 10 10 0 1 1 -20 0 Z" fill="#fff" />
    <g transform={`translate(${-145} ${-195}) rotate(${-110 * lidOpen}) translate(${145 + 0} 0)`}>
      <rect x={-150} y={-56} width={300} height={58} rx={16} fill="#9C7BD3" stroke={OUTLINE} strokeWidth={9} />
      {[-110, -70, -30, 10, 50, 90].map((k) => <line key={k} x1={k + 10} x2={k + 10} y1={-46} y2={-8} stroke="#7C5DB3" strokeWidth={6} />)}
    </g>
    <Face id="moist" y={-135} s={0.72} eyeGap={100} eyeRx={36} eyeRy={40} mouthY={58} mouthW={60} lidColor="#F5EFF9" blush={1} {...face} />
  </g>
);
