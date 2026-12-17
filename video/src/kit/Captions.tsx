import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { Timeline } from "./util";

export const CAPTION_COLORS: Record<string, string> = {
  spot: "#FFFFFF", toothpaste: "#8FE3FF", cells: "#FFB8CC", patch: "#FFE27A",
};

/** One word at a time, big bold capitals with a thick black outline.
 *  centerY must keep text clear of faces and the bottom 20% (y > 1536); box stays clear of the right edge. */
export const Captions: React.FC<{ tl: Timeline; t: number; frame: number; centerY: number; colors?: Record<string, string> }> = ({
  tl, t, frame, centerY, colors = CAPTION_COLORS,
}) => {
  let cur: { w: string; start: number; char: string } | null = null;
  for (const l of tl.lines) {
    if (t < l.start - 0.05 || t > l.end + 0.3) continue;
    l.words.forEach((w, k) => {
      const next = k + 1 < l.words.length ? l.words[k + 1].start : l.end + 0.3;
      if (t >= w.start - 0.03 && t < next) cur = { w: w.w, start: w.start, char: l.char };
    });
  }
  if (!cur) return null;
  const c = cur as { w: string; start: number; char: string };
  const word = c.w.replace(/[.,;:]+$/g, "").replace(/[“”"]/g, "").toUpperCase();
  const df = frame - Math.round(c.start * tl.fps);
  const sc = interpolate(df, [0, 3, 6], [0.55, 1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boxW = 820;
  const size = Math.min(132, boxW / (word.length * 0.66));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{
        position: "absolute", left: 80, width: boxW, top: centerY - 100, height: 200,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{
          fontFamily: "Luckiest", fontSize: size, color: colors[c.char] ?? "#fff", lineHeight: 1,
          WebkitTextStroke: `${Math.round(size * 0.11)}px #111`, paintOrder: "stroke fill",
          textShadow: "0 8px 0 rgba(0,0,0,0.35)", transform: `scale(${sc}) rotate(${(df % 2 ? -1 : 1) * 0}deg)`,
          letterSpacing: 2, whiteSpace: "nowrap",
        }}>{word}</span>
      </div>
    </AbsoluteFill>
  );
};
