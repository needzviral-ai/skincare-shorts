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
