import React from "react";
import { clamp, OUTLINE } from "./util";

export type FaceProps = {
  id: string; x?: number; y?: number; s?: number;
  eyeGap?: number; eyeRx?: number; eyeRy?: number;
  lid?: number; blink?: number; brow?: number; browLift?: number;
  mouth?: number; mouthW?: number; mouthY?: number; smile?: number;
  lookX?: number; lookY?: number; pupil?: number; lidColor: string;
  blush?: number; teeth?: boolean;
};

/** Big cartoon face: eyes with eyelids, brows and an audio-driven mouth. */
export const Face: React.FC<FaceProps> = ({
  id, x = 0, y = 0, s = 1, eyeGap = 92, eyeRx = 36, eyeRy = 42, lid = 0, blink = 0, brow = 0, browLift = 0,
  mouth = 0, mouthW = 70, mouthY = 70, smile = 0.3, lookX = 0, lookY = 0, pupil = 1, lidColor, blush = 0, teeth = false,
}) => {
  const c = clamp(Math.max(lid, blink));
  const eyes = [-1, 1].map((sg) => {
    const ex = (sg * eyeGap) / 2;
    const cid = `${id}-eye${sg}`;
    const lidY = -eyeRy + 2 * eyeRy * c;
    return (
      <g key={sg}>
        <clipPath id={cid}><ellipse cx={ex} cy={0} rx={eyeRx} ry={eyeRy} /></clipPath>
        <ellipse cx={ex} cy={0} rx={eyeRx} ry={eyeRy} fill="#fff" />
        <g clipPath={`url(#${cid})`}>
          <circle cx={ex + lookX * eyeRx * 0.38} cy={6 + lookY * eyeRy * 0.35} r={eyeRx * 0.42 * pupil} fill="#1a1012" />
          <circle cx={ex + lookX * eyeRx * 0.38 + 6} cy={lookY * eyeRy * 0.35 - 3} r={eyeRx * 0.13 * pupil} fill="#fff" />
          {c > 0.02 && (
            <>
              <rect x={ex - eyeRx - 4} y={-eyeRy - 6} width={eyeRx * 2 + 8} height={lidY + eyeRy + 6} fill={lidColor} />
              <line x1={ex - eyeRx} x2={ex + eyeRx} y1={lidY} y2={lidY} stroke={OUTLINE} strokeWidth={6} />
            </>
          )}
        </g>
        <ellipse cx={ex} cy={0} rx={eyeRx} ry={eyeRy} fill="none" stroke={OUTLINE} strokeWidth={7} />
        {/* brow: positive = cross, negative = worried */}
        <g transform={`translate(${ex} ${-eyeRy - 20 - browLift}) rotate(${-sg * brow * 22})`}>
          <path d={`M ${-eyeRx * 0.85} 4 Q 0 -8 ${eyeRx * 0.85} 4`} stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" fill="none" />
        </g>
        {blush > 0 && <ellipse cx={ex + sg * 10} cy={eyeRy + 14} rx={20} ry={10} fill="#FF7A8A" opacity={0.45 * blush} />}
      </g>
    );
  });

  const open = clamp(mouth);
  let mouthEl: React.ReactNode;
  if (open > 0.06) {
    const w = mouthW * (0.7 + 0.35 * open);
    const h = 12 + open * mouthW * 0.75;
    const d = `M ${-w / 2} 0 Q 0 ${-smile * 8} ${w / 2} 0 C ${w / 2} ${h * 1.3} ${-w / 2} ${h * 1.3} ${-w / 2} 0 Z`;
    mouthEl = (
      <g>
        <clipPath id={`${id}-m`}><path d={d} /></clipPath>
        <path d={d} fill="#5B1A24" />
        <g clipPath={`url(#${id}-m)`}>
          <ellipse cx={0} cy={h * 0.95} rx={w * 0.32} ry={h * 0.32} fill="#F07A8A" />
          {teeth && <rect x={-w / 2} y={-6} width={w} height={Math.min(14, h * 0.3) + 6} fill="#fff" />}
        </g>
        <path d={d} fill="none" stroke={OUTLINE} strokeWidth={7} strokeLinejoin="round" />
      </g>
    );
  } else {
    mouthEl = (
      <path d={`M ${-mouthW / 2} 0 Q 0 ${smile * mouthW * 0.45} ${mouthW / 2} 0`} stroke={OUTLINE} strokeWidth={8}
        strokeLinecap="round" fill="none" />
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {eyes}
      <g transform={`translate(0 ${mouthY})`}>{mouthEl}</g>
    </g>
  );
};
