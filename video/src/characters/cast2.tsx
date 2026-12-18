import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

/** Noodle arm from shoulder (x0,y0) to hand (x1,y1), bent through (cx,cy). */
export const Arm: React.FC<{ x0: number; y0: number; cx: number; cy: number; x1: number; y1: number; hand?: string; w?: number }> = ({
  x0, y0, cx, cy, x1, y1, hand = "#fff", w = 14,
}) => (
  <g>
    <path d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} stroke={OUTLINE} strokeWidth={w} fill="none" strokeLinecap="round" />
    <circle cx={x1} cy={y1} r={w * 1.7} fill={hand} stroke={OUTLINE} strokeWidth={8} />
  </g>
);

/** Glass dropper bottle (retinol = amber, BHA = blue). (x, y) = bottom centre. `squeeze` 0..1 pinches the bulb. */
export const Dropper: React.FC<Base & { id: string; glass: string; glassDark: string; label: string; labelColor: string; wave?: number; squeeze?: number }> = ({
  id, x, y, s = 1, rot = 0, squash = 1, face, glass, glassDark, label, labelColor, wave = 0, squeeze = 0,
}) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <defs>
      <linearGradient id={`${id}G`} x1="0" x2="1">
        <stop offset="0" stopColor={glass} /><stop offset="0.75" stopColor={glass} /><stop offset="1" stopColor={glassDark} />
      </linearGradient>
    </defs>
    <Arm x0={-105} y0={-200} cx={-180} cy={-170} x1={-190} y1={-110 - wave * 150} hand="#fff" />
    <Arm x0={105} y0={-200} cx={175} cy={-160} x1={165} y1={-95} hand="#fff" />
    <rect x={-120} y={-330} width={240} height={330} rx={60} fill={`url(#${id}G)`} stroke={OUTLINE} strokeWidth={9} />
    <rect x={-100} y={-120} width={200} height={84} rx={14} fill="#FFF8E8" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-62} textAnchor="middle" fontFamily="Luckiest" fontSize={label.length > 7 ? 36 : 44} fill={labelColor}>{label}</text>
    <ellipse cx={-70} cy={-260} rx={16} ry={44} fill="#fff" opacity={0.45} />
    <rect x={-64} y={-372} width={128} height={50} rx={10} fill="#2F2A33" stroke={OUTLINE} strokeWidth={8} />
    <path d={`M -46 -370 C ${-58 + squeeze * 14} -440 ${-40 + squeeze * 10} -500 0 -502 C ${40 - squeeze * 10} -500 ${58 - squeeze * 14} -440 46 -370 Z`}
      fill="#3A3440" stroke={OUTLINE} strokeWidth={8} />
    <ellipse cx={-14} cy={-462} rx={8} ry={18} fill="#fff" opacity={0.35} />
    <Face id={id} y={-225} s={0.82} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={64} mouthW={64} lidColor={glass} {...face} />
  </g>
);

/** Clogged pore plug (blackhead) – `inflamed` 0..1 turns it into an angry red spot. (x, y) = centre. */
export const Clog: React.FC<Base & { inflamed?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, inflamed = 0 }) => {
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * inflamed)).join(",")})`;
  const body = mix([232, 205, 150], [240, 90, 85]);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <path d="M -95 50 C -110 -40 -70 -105 0 -108 C 70 -105 110 -40 95 50 C 70 95 -70 95 -95 50 Z" fill={body} stroke={OUTLINE} strokeWidth={9} />
      <path d="M -62 -78 C -30 -112 30 -112 62 -78 C 40 -62 -40 -62 -62 -78 Z" fill={mix([60, 48, 44], [255, 243, 196])} stroke={OUTLINE} strokeWidth={6} />
      <ellipse cx={-50} cy={-20} rx={14} ry={24} fill="#fff" opacity={0.3} />
      <Face id="clog" y={-5} s={0.62} eyeGap={100} eyeRx={36} eyeRy={42} mouthY={66} mouthW={58} lidColor={body} {...face} />
    </g>
  );
};

/** Brand-new cheerful spot with a "NEW" badge. (x, y) = base centre on the surface. */
export const Newbie: React.FC<Base> = ({ x, y, s = 1, rot = 0, squash = 1, face }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <ellipse cx={0} cy={24} rx={150} ry={46} fill="#E45A55" opacity={0.4} />
    <path d="M -115 6 C -115 -120 -60 -150 0 -150 C 60 -150 115 -120 115 6 Z" fill="#FF7C7C" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <ellipse cx={-50} cy={-105} rx={20} ry={11} fill="#fff" opacity={0.4} transform="rotate(-30 -50 -105)" />
    <path d="M -10 -150 L 18 -232 L 46 -146 Z" fill="#FFD84D" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
    <circle cx={18} cy={-236} r={14} fill="#4FC3F7" stroke={OUTLINE} strokeWidth={6} />
    <g transform="translate(72 -24) rotate(12)">
      <rect x={-34} y={-18} width={68} height={36} rx={8} fill="#fff" stroke={OUTLINE} strokeWidth={5} />
      <text x={0} y={11} textAnchor="middle" fontFamily="Luckiest" fontSize={26} fill="#F0524F">NEW</text>
    </g>
    <Face id="newbie" y={-72} s={0.6} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={60} mouthW={56} lidColor="#FF7C7C" {...face} />
  </g>
);

/** Gym-bro scrub jar with a sweatband and gritty cream. (x, y) = bottom centre. */
export const Scrub: React.FC<Base & { flex?: number; rub?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, flex = 0, rub = 0 }) => {
  const beads = [[-70, -318], [-30, -340], [10, -330], [50, -342], [80, -318], [-50, -300], [30, -306], [-5, -355]];
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-118} y0={-170} cx={-200 - flex * 20} cy={-150 + flex * 60} x1={-178 - rub * 30} y1={-260 + flex * 10 + rub * 140} hand="#FF8FB1" w={18} />
      <Arm x0={118} y0={-170} cx={200 + flex * 20} cy={-150 + flex * 60} x1={178 + rub * 30} y1={-260 + flex * 10 + rub * 140} hand="#FF8FB1" w={18} />
      {flex > 0.05 && [-1, 1].map((sg) => (
        <ellipse key={sg} cx={sg * 192} cy={-190} rx={30 * flex} ry={24 * flex} fill="#FF8FB1" stroke={OUTLINE} strokeWidth={6} />
      ))}
      <path d="M -130 -280 L -120 -14 Q -118 0 -100 0 L 100 0 Q 118 0 120 -14 L 130 -280 Z" fill="#FF6FA0" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 92 -270 L 98 -20" stroke="#E0457E" strokeWidth={16} strokeLinecap="round" />
      <path d="M -140 -280 C -140 -330 -90 -370 0 -370 C 90 -370 140 -330 140 -280 Z" fill="#FFE9F0" stroke={OUTLINE} strokeWidth={9} />
      {beads.map(([bx, by], i) => <circle key={i} cx={bx} cy={by} r={7} fill={i % 2 ? "#C86A9A" : "#8E5A3C"} />)}
      <rect x={-142} y={-292} width={284} height={42} rx={10} fill="#FF3B3B" stroke={OUTLINE} strokeWidth={7} />
      <path d="M -142 -276 L 142 -276" stroke="#fff" strokeWidth={6} />
      <rect x={-96} y={-82} width={192} height={54} rx={12} fill="#fff" stroke={OUTLINE} strokeWidth={6} />
      <text x={0} y={-42} textAnchor="middle" fontFamily="Luckiest" fontSize={40} fill="#E0457E">SCRUB</text>
      <Face id="scrub" y={-170} s={0.8} eyeGap={100} eyeRx={36} eyeRy={42} mouthY={58} mouthW={74} lidColor="#FF6FA0" teeth {...face} />
    </g>
  );
};

/** Skin barrier: a brick wall along the skin surface; the middle brick has the face.
 *  `damage` 0..1 knocks bricks loose and opens gaps; `repair` 0..1 fills the gaps with cream mortar. */
export const Barrier: React.FC<{ y: number; t: number; damage: number; repair: number; squash?: number; face: FaceIn }> = ({ y, t, damage, repair, squash = 1, face }) => {
  const rows = [0, 1];
  const bricks: React.ReactNode[] = [];
  rows.forEach((r) => {
    for (let k = -1; k < 8; k++) {
      const bx = k * 150 + (r % 2) * 75, by = y - 70 - r * 64;
      if (r === 1 && bx > 330 && bx < 600) continue; // face brick sits here
      const seed = Math.sin(k * 12.9 + r * 78.2) * 43758.5; const rnd = seed - Math.floor(seed);
      const loose = damage * (rnd > 0.45 ? 1 : 0.25);
      const dx = loose * (rnd - 0.5) * 50 + Math.sin(t * 9 + k) * 4 * damage;
      const dy = -loose * 26 * rnd;
      const rr = loose * (rnd - 0.5) * 30;
      bricks.push(
        <g key={`${r}-${k}`} transform={`translate(${bx + 70 + dx} ${by + 30 + dy}) rotate(${rr})`}>
          <rect x={-66} y={-28} width={132} height={56} rx={10} fill={`rgb(${246 - damage * 20},${190 - damage * 40},${160 - damage * 50})`} stroke={OUTLINE} strokeWidth={7} />
          <rect x={-52} y={-20} width={50} height={10} rx={5} fill="#fff" opacity={0.35} />
        </g>,
      );
    }
  });
  return (
    <g>
      <rect x={-20} y={y - 140} width={1120} height={140} fill={`rgb(${255 - damage * 30},${238 - damage * 120},${210 - damage * 120})`} opacity={0.9} />
      <rect x={-20} y={y - 140} width={1120} height={140} fill="#FFFFFF" opacity={0.85 * repair} />
      {bricks}
      <g transform={`translate(540 ${y - 118}) scale(${1 / Math.sqrt(squash)} ${squash})`}>
        <rect x={-150} y={-92} width={300} height={170} rx={22} fill="#F4B58F" stroke={OUTLINE} strokeWidth={9} />
        <rect x={-130} y={-80} width={110} height={16} rx={8} fill="#fff" opacity={0.35} />
        {damage > 0.1 && <path d="M 120 -92 l -24 34 l 18 18 l -22 30" stroke={OUTLINE} strokeWidth={6} fill="none" opacity={damage} strokeLinejoin="round" />}
        <Face id="barrier" y={-10} s={0.74} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={62} mouthW={60} lidColor="#F4B58F" blush={1} {...face} />
      </g>
    </g>
  );
};

/** Ceramide cream pump bottle. (x, y) = bottom centre. */
export const Cream: React.FC<Base & { wave?: number; pump?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, pump = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <defs>
      <linearGradient id="creamG" x1="0" x2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.7" stopColor="#EEF8F6" /><stop offset="1" stopColor="#C9E6E1" /></linearGradient>
    </defs>
    <Arm x0={-110} y0={-220} cx={-185} cy={-190} x1={-195} y1={-130 - wave * 150} hand="#fff" />
    <Arm x0={110} y0={-220} cx={180} cy={-180} x1={170} y1={-110} hand="#fff" />
    <rect x={-125} y={-380} width={250} height={380} rx={50} fill="url(#creamG)" stroke={OUTLINE} strokeWidth={9} />
    <rect x={-125} y={-130} width={250} height={70} fill="#4BB8A9" />
    <text x={0} y={-82} textAnchor="middle" fontFamily="Luckiest" fontSize={34} fill="#fff">CERAMIDE</text>
    <rect x={-48} y={-420 + pump * 22} width={96} height={46} rx={10} fill="#4BB8A9" stroke={OUTLINE} strokeWidth={8} />
    <rect x={-14} y={-470 + pump * 22} width={28} height={54} fill="#E8F3F1" stroke={OUTLINE} strokeWidth={7} />
    <path d={`M -8 ${-462 + pump * 22} L 70 ${-462 + pump * 22} L 70 ${-440 + pump * 22}`} stroke={OUTLINE} strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d={`M -8 ${-462 + pump * 22} L 70 ${-462 + pump * 22} L 70 ${-440 + pump * 22}`} stroke="#4BB8A9" strokeWidth={9} fill="none" strokeLinecap="round" />
    <ellipse cx={-80} cy={-300} rx={14} ry={46} fill="#fff" opacity={0.7} />
    <Face id="cream" y={-250} s={0.82} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={64} mouthW={64} lidColor="#EEF8F6" blush={1} {...face} />
  </g>
);

/** Sunscreen squeeze bottle. (x, y) = bottom centre (cap side up). */
export const Sunscreen: React.FC<Base & { wave?: number; squeeze?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, squeeze = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <defs>
      <linearGradient id="spfG" x1="0" x2="1"><stop offset="0" stopColor="#FFC93C" /><stop offset="0.7" stopColor="#FFB524" /><stop offset="1" stopColor="#E8941A" /></linearGradient>
    </defs>
    <Arm x0={-110} y0={-230} cx={-190} cy={-200} x1={-200} y1={-140 - wave * 150} hand="#fff" />
    <Arm x0={110} y0={-230} cx={185} cy={-190 + squeeze * 30} x1={140 - squeeze * 40} y1={-120 - squeeze * 60} hand="#fff" />
    <path d={`M -118 -20 C -${130 - squeeze * 14} -200 -${120 - squeeze * 14} -360 -80 -400 L 80 -400 C ${120 - squeeze * 14} -360 ${130 - squeeze * 14} -200 118 -20 Q 118 0 98 0 L -98 0 Q -118 0 -118 -20 Z`}
      fill="url(#spfG)" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    <rect x={-58} y={-452} width={116} height={60} rx={14} fill="#FF6B3D" stroke={OUTLINE} strokeWidth={8} />
    <rect x={-20} y={-476} width={40} height={30} rx={8} fill="#FF6B3D" stroke={OUTLINE} strokeWidth={7} />
    <circle cx={0} cy={-120} r={62} fill="#FFF3B0" stroke={OUTLINE} strokeWidth={6} />
    <text x={0} y={-128} textAnchor="middle" fontFamily="Luckiest" fontSize={34} fill="#E8601C">SPF</text>
    <text x={0} y={-88} textAnchor="middle" fontFamily="Luckiest" fontSize={40} fill="#E8601C">50</text>
    <ellipse cx={-70} cy={-310} rx={14} ry={44} fill="#fff" opacity={0.55} />
    {/* sunglasses pushed up on the "head" */}
    <g transform="translate(0 -368)">
      <rect x={-86} y={-20} width={70} height={36} rx={14} fill="#2B2B3A" stroke={OUTLINE} strokeWidth={5} />
      <rect x={16} y={-20} width={70} height={36} rx={14} fill="#2B2B3A" stroke={OUTLINE} strokeWidth={5} />
      <path d="M -16 -6 L 16 -6" stroke={OUTLINE} strokeWidth={6} />
    </g>
    <Face id="spf" y={-260} s={0.8} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={62} mouthW={66} lidColor="#FFBE30" {...face} />
  </g>
);

/** UVA ray: a cheeky purple zig-zag ray. (x, y) = centre. */
export const Ray: React.FC<Base & { glow?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, glow = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <path d="M -40 -230 L 80 -230 L 30 -80 L 110 -80 L -60 230 L -10 40 L -90 40 Z" fill="#B57BFF" stroke="#E3CCFF" strokeWidth={40} strokeLinejoin="round" opacity={0.35 + glow * 0.3} />
    <path d="M -40 -230 L 80 -230 L 30 -80 L 110 -80 L -60 230 L -10 40 L -90 40 Z" fill="#9B5CF6" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -20 -210 L 50 -210 L 18 -110" stroke="#C9A6FF" strokeWidth={12} fill="none" strokeLinecap="round" />
    <text x={20} y={10} textAnchor="middle" fontFamily="Luckiest" fontSize={42} fill="#fff" stroke={OUTLINE} strokeWidth={5} paintOrder="stroke" transform="rotate(-8 20 10)">UVA</text>
    <Face id="ray" x={10} y={-150} s={0.6} eyeGap={96} eyeRx={34} eyeRy={40} mouthY={64} mouthW={58} lidColor="#9B5CF6" {...face} />
  </g>
);

/** Fluffy cloud. (x, y) = centre. `hole` 0..1 shows a ray-shaped hole punched through it. */
export const Cloud: React.FC<Base & { grey?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, grey = 0 }) => {
  const fill = `rgb(${255 - grey * 40},${255 - grey * 36},${255 - grey * 26})`;
  const puffs = [[-150, 20, 90], [-70, -50, 110], [50, -70, 120], [150, 0, 95], [0, 40, 120], [-110, 60, 70], [110, 60, 75]];
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      {puffs.map(([px, py, r], i) => <circle key={"o" + i} cx={px} cy={py} r={r + 9} fill={OUTLINE} />)}
      {puffs.map(([px, py, r], i) => <circle key={"i" + i} cx={px} cy={py} r={r} fill={fill} />)}
      <ellipse cx={-80} cy={-90} rx={40} ry={18} fill="#fff" opacity={0.9} />
      <Face id="cloud" y={0} s={0.82} eyeGap={110} eyeRx={36} eyeRy={42} mouthY={64} mouthW={62} lidColor={fill} blush={1} {...face} />
    </g>
  );
};

/** Nose-shaped pore strip. (x, y) = centre. `gunk` 0..1 shows the gunk side (after the rip). */
export const Strip: React.FC<Base & { gunk?: number; wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, gunk = 0, wave = 0 }) => {
  const shape = "M -90 -150 C -40 -175 40 -175 90 -150 L 70 -40 C 150 -60 200 -10 190 60 C 180 130 110 150 0 150 C -110 150 -180 130 -190 60 C -200 -10 -150 -60 -70 -40 Z";
  const dots = [[-120, 60], [-80, 100], [-30, 70], [20, 110], [70, 70], [120, 95], [-10, 20], [40, 30], [-140, 20], [140, 30], [0, -80], [-30, -120], [30, -110]];
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={-170} y0={20} cx={-250} cy={10} x1={-260} y1={-50 - wave * 120} hand="#fff" />
      <Arm x0={170} y0={20} cx={250} cy={10} x1={255} y1={-40} hand="#fff" />
      <path d={shape} fill="#FFFFFF" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <path d={shape} fill="#E9E1D2" opacity={0.6} transform="scale(0.9)" />
      {dots.map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r={(6 + (i % 3) * 3) * gunk} fill="#5A4636" />)}
      <Face id="strip" y={-20} s={0.74} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={64} mouthW={70} lidColor="#F3EEE4" teeth {...face} />
    </g>
  );
};

/** Sebaceous filament: a chill pale-yellow column living in a pore. (x, y) = bottom centre. */
export const Filament: React.FC<Base & { stretch?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, stretch = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <path d={`M -70 0 C -78 -120 -72 ${-200 - stretch * 120} -40 ${-240 - stretch * 140} C -14 ${-262 - stretch * 140} 14 ${-262 - stretch * 140} 40 ${-240 - stretch * 140} C 72 ${-200 - stretch * 120} 78 -120 70 0 Z`}
      fill="#F8E7A8" stroke={OUTLINE} strokeWidth={8} />
    <path d={`M -30 ${-236 - stretch * 140} C -10 ${-250 - stretch * 140} 10 ${-250 - stretch * 140} 30 ${-236 - stretch * 140}`} stroke="#B49A5A" strokeWidth={10} fill="none" strokeLinecap="round" />
    <ellipse cx={-36} cy={-120} rx={10} ry={40} fill="#fff" opacity={0.45} />
    <Face id="filament" y={-150 - stretch * 90} s={0.56} eyeGap={96} eyeRx={36} eyeRy={42} mouthY={66} mouthW={52} lidColor="#F8E7A8" {...face} />
  </g>
);

/** Oil droplet with a slick quiff. (x, y) = centre. */
export const OilDrop: React.FC<Base & { shine?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, shine = 1 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <defs>
      <radialGradient id="oilG" cx="0.38" cy="0.35" r="0.8"><stop offset="0" stopColor="#FFF0A6" /><stop offset="0.55" stopColor="#FFD240" /><stop offset="1" stopColor="#E9A21B" /></radialGradient>
    </defs>
    <path d="M 0 -230 C 40 -160 130 -80 130 10 C 130 85 72 130 0 130 C -72 130 -130 85 -130 10 C -130 -80 -40 -160 0 -230 Z" fill="url(#oilG)" stroke={OUTLINE} strokeWidth={9} />
    <path d="M -10 -200 C 30 -230 60 -210 50 -180 C 40 -200 20 -200 4 -186 Z" fill="#E9A21B" stroke={OUTLINE} strokeWidth={6} />
    <path d="M -70 -50 C -80 -10 -78 20 -62 46" stroke="#fff" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.75 * shine} />
    {shine > 0.05 && <path d="M 80 -120 l 8 -24 l 8 24 l 24 8 l -24 8 l -8 24 l -8 -24 l -24 -8 Z" fill="#fff" stroke={OUTLINE} strokeWidth={4} opacity={shine} />}
    <Face id="oil" y={10} s={0.68} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={62} mouthW={58} lidColor="#FFD240" {...face} />
  </g>
);

/** Harsh alcohol toner: tall bottle with a flame label. (x, y) = bottom centre. `pour` 0..1 tips the nozzle. */
export const Toner: React.FC<Base & { wave?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-92} y0={-260} cx={-170} cy={-230} x1={-176} y1={-170 - wave * 150} hand="#fff" />
    <Arm x0={92} y0={-260} cx={170} cy={-230} x1={158} y1={-160} hand="#fff" />
    <path d="M -100 -380 L -100 -20 Q -100 0 -80 0 L 80 0 Q 100 0 100 -20 L 100 -380 Q 100 -420 60 -430 L -60 -430 Q -100 -420 -100 -380 Z" fill="#CFEFFF" stroke={OUTLINE} strokeWidth={9} />
    <path d="M -94 -250 L 94 -250 L 94 -20 Q 94 -6 80 -6 L -80 -6 Q -94 -6 -94 -20 Z" fill="#7FD4FF" opacity={0.6} />
    <rect x={-44} y={-470} width={88} height={46} rx={10} fill="#F0524F" stroke={OUTLINE} strokeWidth={8} />
    <path d="M -14 -470 L -8 -510 L 8 -510 L 14 -470 Z" fill="#F0524F" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-84} y={-150} width={168} height={110} rx={12} fill="#fff" stroke={OUTLINE} strokeWidth={6} />
    <path d="M 0 -138 C 26 -110 30 -84 0 -64 C -30 -84 -26 -110 0 -138 Z" fill="#FF8A3D" stroke={OUTLINE} strokeWidth={4} />
    <text x={0} y={-30} textAnchor="middle" fontFamily="Luckiest" fontSize={26} fill="#F0524F">ALCOHOL</text>
    <ellipse cx={-62} cy={-330} rx={12} ry={40} fill="#fff" opacity={0.7} />
    <Face id="toner" y={-320} s={0.74} eyeGap={100} eyeRx={36} eyeRy={42} mouthY={62} mouthW={64} lidColor="#CFEFFF" teeth {...face} />
  </g>
);

/** Wobbly gel moisturiser jar (aqua, see-through). (x, y) = bottom centre. */
export const GelJar: React.FC<Base & { wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, t = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-122} y0={-150} cx={-195} cy={-130} x1={-205} y1={-70 - wave * 150} hand="#fff" />
    <Arm x0={122} y0={-150} cx={190} cy={-120} x1={180} y1={-60} hand="#fff" />
    <path d={`M -120 -240 C -120 -${330 + Math.sin(t * 7) * 10} 120 -${330 - Math.sin(t * 7) * 10} 120 -240 Z`} fill="#8FF0E4" stroke={OUTLINE} strokeWidth={8} />
    <path d="M -135 -240 L -125 -14 Q -124 0 -108 0 L 108 0 Q 124 0 125 -14 L 135 -240 Z" fill="#7EE3F0" opacity={0.85} stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
    {[[-60, -70, 12], [50, -110, 9], [70, -40, 14], [-30, -190, 8]].map(([bx, by, r], i) => (
      <circle key={i} cx={bx} cy={by + Math.sin(t * 2 + i) * 6} r={r} fill="none" stroke="#fff" strokeWidth={4} opacity={0.8} />
    ))}
    <rect x={-138} y={-262} width={276} height={30} rx={10} fill="#33C1B1" stroke={OUTLINE} strokeWidth={7} />
    <text x={0} y={-24} textAnchor="middle" fontFamily="Luckiest" fontSize={34} fill="#fff" stroke={OUTLINE} strokeWidth={4} paintOrder="stroke">GEL</text>
    <Face id="gel" y={-150} s={0.76} eyeGap={104} eyeRx={36} eyeRy={42} mouthY={60} mouthW={62} lidColor="#7EE3F0" blush={1} {...face} />
  </g>
);
