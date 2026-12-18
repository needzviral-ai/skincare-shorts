import React from "react";
import { OUTLINE } from "./util";

export const SURFACE_Y = 820;

const wavy = (y: number, amp: number, len: number, phase = 0) => {
  let d = `M -40 ${y}`;
  for (let x = -40; x <= 1120; x += len) d += ` q ${len / 4} ${amp * Math.sin(phase + x)} ${len / 2} 0 t ${len / 2} 0`;
  return d;
};

/** Bathroom above, cross-section of skin below. `redness` tints the area around the spot. */
export const Background: React.FC<{ redness?: number; spotX?: number; scene?: "bathroom" | "outdoor"; t?: number; gloom?: number }> = ({
  redness = 0, spotX = 540, scene = "bathroom", t = 0, gloom = 0 }) => {
  const tiles = [];
  for (let x = 0; x <= 1080; x += 135) tiles.push(<line key={"v" + x} x1={x} x2={x} y1={0} y2={SURFACE_Y} stroke="#A8D8E3" strokeWidth={5} />);
  for (let y = 0; y <= SURFACE_Y; y += 135) tiles.push(<line key={"h" + y} x1={0} x2={1080} y1={y} y2={y} stroke="#A8D8E3" strokeWidth={5} />);
  const fat = [];
  for (let i = 0; i < 14; i++) {
    const x = (i % 7) * 170 + (Math.floor(i / 7) % 2) * 85 - 20, y = 1610 + Math.floor(i / 7) * 190;
    fat.push(<ellipse key={i} cx={x} cy={y} rx={92} ry={78} fill="#FBE29A" stroke="#E2B65A" strokeWidth={6} />);
  }
  const epi = [];
  for (let i = 0; i < 16; i++) {
    const x = i * 72 + (i % 2) * 20, y = 905 + (i % 3) * 45;
    epi.push(<circle key={i} cx={x} cy={y} r={26} fill="none" stroke="#E7A88C" strokeWidth={4} opacity={0.55} />);
  }
  return (
    <g>
      <defs>
        <linearGradient id="bath" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3F6FA" /><stop offset="1" stopColor="#BFE7EF" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4FDFF" /><stop offset="1" stopColor="#A9D9E6" />
        </linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7CCBFF" /><stop offset="1" stopColor="#D6F1FF" />
        </linearGradient>
        <radialGradient id="red" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FF3B3B" stopOpacity={0.75} /><stop offset="1" stopColor="#FF3B3B" stopOpacity={0} />
        </radialGradient>
      </defs>
      {scene === "outdoor" ? (
        <g>
          <rect x={0} y={0} width={1080} height={SURFACE_Y} fill="url(#sky)" />
          <rect x={0} y={0} width={1080} height={SURFACE_Y} fill="#8E9AAE" opacity={0.45 * gloom} />
          <g transform={`translate(860 190) rotate(${t * 12})`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M 0 -120 L 16 -178 L -16 -178 Z" fill="#FFD84D" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" transform={`rotate(${i * 30})`} />
            ))}
            <circle r={104} fill="#FFD84D" stroke={OUTLINE} strokeWidth={10} />
          </g>
          <path d="M -40 760 C 160 620 330 640 520 720 C 700 640 900 600 1120 700 L 1120 830 L -40 830 Z" fill="#7FD08A" stroke={OUTLINE} strokeWidth={8} />
          <path d="M -40 800 C 200 730 420 760 620 790 C 820 760 980 740 1120 770 L 1120 830 L -40 830 Z" fill="#5DBB6E" />
        </g>
      ) : (
        <g>
      <rect x={0} y={0} width={1080} height={SURFACE_Y} fill="url(#bath)" />
      {tiles}
      <rect x={640} y={90} width={340} height={430} rx={60} fill="url(#glass)" stroke={OUTLINE} strokeWidth={10} />
      <path d="M 700 200 L 790 130 M 700 280 L 880 140" stroke="#fff" strokeWidth={18} strokeLinecap="round" opacity={0.8} />
      <rect x={610} y={560} width={400} height={34} rx={14} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={8} />
      <g transform="translate(900 560)">
        <rect x={-38} y={-120} width={76} height={120} rx={18} fill="#FFB7C5" stroke={OUTLINE} strokeWidth={8} />
        <rect x={-10} y={-160} width={20} height={42} fill="#F3F3F3" stroke={OUTLINE} strokeWidth={7} />
        <path d="M 10 -152 h 34" stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" />
      </g>
      <g transform="translate(720 560)">
        <path d="M -40 0 L -32 -70 L 32 -70 L 40 0 Z" fill="#FFD36B" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
        <path d="M 0 -70 C -50 -130 -60 -150 -20 -170 M 0 -70 C 40 -140 60 -150 30 -180 M 0 -70 L 0 -150" stroke="#4DB36B" strokeWidth={14} strokeLinecap="round" fill="none" />
      </g>
        </g>
      )}
      {/* skin layers */}
      <rect x={0} y={SURFACE_Y} width={1080} height={1100} fill="#F6C6A9" />
      {epi}
      <path d={`${wavy(1080, 30, 180)} L 1120 1520 L -40 1520 Z`} fill="#EF959B" />
      <path d={wavy(1080, 30, 180)} stroke={OUTLINE} strokeWidth={9} fill="none" />
      {[1180, 1270, 1360, 1440].map((y, i) => (
        <path key={y} d={wavy(y, 18, 260, i)} stroke="#F7B9BC" strokeWidth={8} fill="none" opacity={0.8} />
      ))}
      <path d="M -20 1300 C 250 1240 400 1380 640 1300 S 1000 1250 1100 1320" stroke="#D9384A" strokeWidth={26} fill="none" />
      <path d="M -20 1400 C 300 1460 500 1340 760 1420 S 1000 1460 1100 1400" stroke="#6E7FD6" strokeWidth={22} fill="none" />
      {/* hair follicle */}
      <g>
        <path d="M 120 1250 C 110 1100 130 950 140 820" stroke="#D98476" strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M 140 1240 C 140 1050 160 900 175 700" stroke="#5A3A2E" strokeWidth={12} fill="none" strokeLinecap="round" />
        <ellipse cx={122} cy={1265} rx={40} ry={32} fill="#C96A5E" stroke={OUTLINE} strokeWidth={7} />
      </g>
      <path d={`${wavy(1520, 20, 220, 1)} L 1120 1960 L -40 1960 Z`} fill="#FCEBB2" />
      {fat}
      <path d={wavy(1520, 20, 220, 1)} stroke={OUTLINE} strokeWidth={9} fill="none" />
      {/* redness around spot */}
      {redness > 0.01 && <ellipse cx={spotX} cy={SURFACE_Y + 40} rx={330} ry={150} fill="url(#red)" opacity={redness} />}
      {/* surface */}
      <rect x={0} y={SURFACE_Y - 4} width={1080} height={26} fill="#FBDCC6" />
      <line x1={0} x2={1080} y1={SURFACE_Y - 4} y2={SURFACE_Y - 4} stroke={OUTLINE} strokeWidth={10} />
      <line x1={0} x2={1080} y1={SURFACE_Y + 22} y2={SURFACE_Y + 22} stroke="#E7A88C" strokeWidth={5} />
    </g>
  );
};
