import React from "react";
import { clamp, easeOutBack, OUTLINE } from "./util";

export type Rule = { good: boolean; text: string; at: number };

const Tick: React.FC<{ good: boolean; s: number }> = ({ good, s }) => (
  <g transform={`scale(${s})`}>
    <circle r={44} fill={good ? "#4CC26A" : "#F0524F"} stroke={OUTLINE} strokeWidth={8} />
    {good ? <path d="M -20 2 L -5 18 L 22 -16" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      : <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke="#fff" strokeWidth={12} strokeLinecap="round" fill="none" />}
  </g>
);

/** "SPOT RULES"-style clipboard. Each rule's mark pops in at rule.at (seconds). */
export const Clipboard: React.FC<{ t: number; title: string; rules: Rule[]; footer?: string; x?: number; y?: number; rot?: number; titleSize?: number }> = ({
  t, title, rules, footer, x = 0, y = 0, rot = -2, titleSize = 96,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot} 510 830)`}>
    <rect x={110} y={330} width={800} height={1010} rx={46} fill="#C9844A" stroke={OUTLINE} strokeWidth={12} />
    <rect x={150} y={400} width={720} height={900} rx={18} fill="#FFFDF6" stroke={OUTLINE} strokeWidth={8} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={180} x2={840} y1={690 + i * 160} y2={690 + i * 160} stroke="#BFE0F2" strokeWidth={4} />)}
    <rect x={380} y={300} width={260} height={100} rx={24} fill="#D5DAE2" stroke={OUTLINE} strokeWidth={10} />
    <rect x={460} y={330} width={100} height={30} rx={12} fill="#9AA3B0" stroke={OUTLINE} strokeWidth={6} />
    <text x={510} y={520} textAnchor="middle" fontFamily="Luckiest" fontSize={titleSize} fill="#F0524F" stroke={OUTLINE} strokeWidth={8} paintOrder="stroke">{title}</text>
    {rules.map((r, i) => {
      const p = clamp((t - r.at) / 0.35);
      const ty = 625 + i * 160;
      const txt = clamp((t - r.at + 0.1) / 0.25);
      const est = r.text.length * 0.62 * 50;
      return (
        <g key={i}>
          <g transform={`translate(230 ${ty})`}>{p > 0 && <Tick good={r.good} s={easeOutBack(p)} />}</g>
          <text x={300} y={ty + 18} fontFamily="Luckiest" fontSize={50} fill={OUTLINE} opacity={txt}
            {...(est > 540 ? { textLength: 540, lengthAdjust: "spacingAndGlyphs" } : {})}>{r.text}</text>
        </g>
      );
    })}
    {footer && <text x={510} y={1262} textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight={800} fontSize={32} fill="#5A4A4C">{footer}</text>}
  </g>
);
