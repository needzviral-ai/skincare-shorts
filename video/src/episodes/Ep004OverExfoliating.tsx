import React from "react";
import timelineJson from "../../public/004-over-exfoliating/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { Barrier, Cream, Scrub } from "../characters/cast2";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));
const WALL_TOP = SURFACE_Y - 140;

const SS = 0.7;
const scrubbing = (t: number) => window_(t, E.scrub_go, E.cream_in - 0.1, 0.35);
const scrubPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.scrub_in) / 0.55));
  const go = scrubbing(t);
  const hop = Math.abs(Math.sin(t * 9)) * 18 * go;
  const x = lerp(lerp(1300, 830, enter), 610 + Math.sin(t * 14) * 30 * go, go);
  const y = lerp(WALL_TOP, SURFACE_Y - 210, go) - hop + Math.sin(t * 3.4) * 4;
  return { x, y, fx: x, fy: y - 170 * SS, s: SS, rot: Math.sin(t * 14) * 6 * go };
};
const creamPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.cream_in) / 0.6));
  const x = lerp(-260, 240, enter), y = WALL_TOP + Math.sin(t * 3) * 4;
  return { x, y, fx: x, fy: y - 250 * 0.72, s: 0.72, rot: lerp(-25, 0, enter), show: t > E.cream_in - 0.1 };
};
const damage = (t: number) => ramp(t, E.scrub_go, 2.2) * (1 - 0.85 * ramp(t, E.fix, 2.2));
const repair = (t: number) => ramp(t, E.fix, 1.6);

export const Ep004OverExfoliating: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "barrier", pose: () => ({ x: 540, y: SURFACE_Y, fx: 540, fy: SURFACE_Y - 128 }),
      base: { lid: 0.2, brow: -0.3, browLift: 4, smile: 0.4, pupil: 1 },
      keys: [
        [L.results.start, { lid: 0, brow: -0.7, browLift: 10, smile: -0.2, pupil: 0.8 }],
        [E.scrub_go, { lid: 0.3, brow: -0.9, browLift: 8, smile: -0.7, pupil: 0.7 }],
        [E.fix + 0.8, { lid: 0.5, brow: -0.3, browLift: 2, smile: 0.5, pupil: 1 }],
        [L.better.start, { lid: 0.7, brow: -0.4, smile: 0.9 }],
      ],
      talkLook: { x: 0, y: -0.5 },
      draw: (p, face, sq, t) => <Barrier y={SURFACE_Y} t={t} damage={damage(t)} repair={repair(t)} squash={sq + boing(t, E.better_ding, 0.08)} face={face} />,
    },
    {
      id: "scrub", pose: scrubPose, base: { lid: 0, brow: -0.5, browLift: 10, smile: 0.9, pupil: 1 },
      keys: [
        [E.scrub_go, { lid: 0.2, brow: 0.6, browLift: 0, smile: 0.8 }],
        [L.sandpaper.start, { lid: 0, brow: -0.8, browLift: 14, smile: -0.4, pupil: 0.75 }],
        [L.over.start, { lid: 0.3, brow: 0.5, browLift: 0, smile: -0.4, pupil: 1 }],
        [L.fired.start, { lid: 0.4, brow: -0.7, browLift: 6, smile: -0.7 }],
        [L.weekly.end, { lid: 0.3, brow: -0.3, browLift: 4, smile: 0.1 }],
      ],
      talkLook: { x: -0.4, y: 0.3 },
      draw: (p, face, sq, t) => (
        <Scrub x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq + boing(t, E.hard, 0.15)} face={face}
          flex={window_(t, E.hard - 0.1, E.hard + 1.0, 0.2) + window_(t, L.clean.start, L.clean.end + 0.2, 0.2)}
          rub={scrubbing(t) * (0.5 + 0.5 * Math.sin(t * 22))} />
      ),
    },
    {
      id: "cream", pose: creamPose, base: { lid: 0.2, brow: -0.25, browLift: 4, smile: 0.7, pupil: 1 },
      keys: [[L.cream_in.start, { lid: 0.35, brow: 0.2, browLift: 0, smile: 0.3 }], [E.fix, { lid: 0.2, brow: -0.25, browLift: 4, smile: 0.7 }]],
      talkLook: { x: 0.5, y: 0.3 },
      draw: (p, face, sq, t) => (
        <Cream x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq} face={face}
          wave={window_(t, E.cream_in, E.cream_in + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))}
          pump={window_(t, E.fix - 0.1, E.fix + 1.4, 0.15) * (0.5 + 0.5 * Math.sin(t * 14))} />
      ),
    },
  ];

  return (
    <Stage tl={tl} audio="004-over-exfoliating/mix.wav" actors={actors}
      captionColors={{ scrub: "#FF9CC2", barrier: "#FFD0B0", cream: "#9FF2E2" }}
      restFocus={{ x: 560, y: 680, s: 1.04 }}
      background={(t) => <Background redness={0.9 * damage(t)} spotX={540} />}
      under={(t) => {
        // grit flying off while scrubbing
        const go = scrubbing(t);
        const leak = window_(t, L.over.start, E.fix + 0.8, 0.4);
        const fill = clamp((t - E.fix) / 0.6);
        return (
          <g>
            {go > 0.05 && Array.from({ length: 10 }).map((_, i) => {
              const ph = ((t * 2.2 + i * 0.37) % 1);
              const dir = i % 2 ? 1 : -1;
              return <circle key={i} cx={610 + dir * (40 + ph * 260)} cy={SURFACE_Y - 210 - 120 * Math.sin(ph * Math.PI)} r={8} fill={i % 3 ? "#8E5A3C" : "#C86A9A"} opacity={go * (1 - ph)} />;
            })}
            {/* water escaping through the gaps */}
            {leak > 0.05 && [180, 400, 700, 920].map((x, i) => {
              const ph = ((t * 0.9 + i * 0.29) % 1);
              return (
                <path key={i} transform={`translate(${x} ${SURFACE_Y - 60 - ph * 330}) scale(${0.9 - 0.4 * ph})`} opacity={leak * (1 - ph)}
                  d="M 0 -30 C 12 -12 22 0 22 12 C 22 26 12 32 0 32 C -12 32 -22 26 -22 12 C -22 0 -12 -12 0 -30 Z" fill="#7FD0FF" stroke={OUTLINE} strokeWidth={5} />
              );
            })}
            {/* cream stream from the pump */}
            {t > E.fix && t < E.fix + 1.6 && (
              <path d={`M 290 ${WALL_TOP - 330} Q 420 ${WALL_TOP - 420} ${lerp(290, 560, fill)} ${lerp(WALL_TOP - 330, WALL_TOP - 20, fill)}`}
                stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" opacity={1 - ramp(t, E.fix + 1.2, 0.4)} />
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "BARRIER RULES", titleSize: 84, footer: "Still red and sore? Ask a pharmacist or GP.",
        rules: [
          { good: false, text: "SCRUBBING DAILY", at: E.rule1 },
          { good: true, text: "MOISTURISE AFTER", at: E.rule2 },
          { good: true, text: "STINGS? STOP & HEAL", at: E.rule3 },
          { good: false, text: "SCRUBBING SUNBURN", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Cream x={900} y={430 + y} s={0.48 * pop} rot={10} squash={1 + 0.05 * mouthAt(tl, frame, "cream") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.2, brow: -0.25, browLift: 4, smile: 0.7, pupil: 1, blink: blinkAt(frame, "cream"), mouth: mouthAt(tl, frame, "cream"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Scrub x={x} y={1510} s={0.48} rot={-6} squash={1 + 0.06 * mouthAt(tl, frame, "scrub")}
              flex={window_(t, E.legday, E.legday + 1.4, 0.2)}
              face={{ lid: 0.35, brow: -0.4, browLift: 6, smile: lerp(-0.4, 0.6, ramp(t, E.legday, 0.3)), pupil: 1, blink: blinkAt(frame, "scrub"), mouth: mouthAt(tl, frame, "scrub"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
