import React from "react";
import timelineJson from "../../public/005-sunscreen-amount/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { Cloud, Ray, Sunscreen } from "../characters/cast2";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

const CLOUD = { x: 690, y: 390 };
const cloudPose = (t: number) => {
  const x = CLOUD.x + Math.sin(t * 0.9) * 14, y = CLOUD.y + Math.sin(t * 1.7) * 8;
  return { x, y, fx: x, fy: y, s: 0.95 };
};
const RS = 0.85;
const rayPose = (t: number) => {
  const out = ramp(t, E.ray_out, 0.7);
  let x = lerp(CLOUD.x, 870, out), y = lerp(CLOUD.y, 650, out);
  // dive at the skin and bounce off the sunscreen layer
  const dive = window_(t, E.dive, E.bounce + 0.05, 0.12);
  x = lerp(x, 640, dive); y = lerp(y, SURFACE_Y - 220, dive);
  const after = t > E.bounce ? Math.exp(-(t - E.bounce) * 4) * Math.sin((t - E.bounce) * 9) * 40 : 0;
  y -= after;
  const leave = ramp(t, E.ray_leave, 0.6);
  x = lerp(x, 1350, leave); y = lerp(y, -200, leave);
  x += Math.sin(t * 5) * 8; y += Math.cos(t * 4) * 8;
  return { x, y, fx: x + 6, fy: y - 150 * RS, s: RS, rot: Math.sin(t * 3) * 6 + dive * 20, show: t > E.ray_out - 0.05 && leave < 1 };
};
const SP = 0.72;
const spfPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.spf_in) / 0.55));
  const x = lerp(-260, 290, enter), y = SURFACE_Y + 4 + Math.sin(t * 3.3) * 4;
  return { x, y, fx: x, fy: y - 260 * SP, s: SP, rot: lerp(-25, 0, enter), show: t > E.spf_in - 0.1 };
};
const shield = (t: number) => ramp(t, E.apply, 0.6);

export const Ep005Sunscreen: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "cloud", pose: cloudPose, base: { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.8, pupil: 1 },
      keys: [
        [E.ray_out + 0.3, { lid: 0, brow: -0.9, browLift: 14, smile: -0.5, pupil: 0.7 }],
        [L.dot.start, { lid: 0.1, brow: -0.4, browLift: 8, smile: 0.7, pupil: 1 }],
        [L.tiny.start, { lid: 0, brow: -0.7, browLift: 12, smile: -0.2, pupil: 0.85 }],
        [L.swim.start, { lid: 0.1, brow: -0.5, browLift: 8, smile: 0.4, pupil: 1 }],
        [L.outro.start, { lid: 0.4, brow: -0.6, browLift: 4, smile: -0.3 }],
      ],
      talkLook: { x: -0.5, y: 0.5 },
      draw: (p, face, sq, t) => (
        <Cloud x={p.x} y={p.y} s={p.s} squash={sq - 0.25 * window_(t, E.ray_out + 0.15, E.ray_out + 0.55, 0.2) + boing(t, E.ray_out + 0.55, 0.15)}
          grey={0.25} face={face} />
      ),
    },
    {
      id: "ray", pose: rayPose, base: { lid: 0.35, brow: 0.3, browLift: 0, smile: 0.8, pupil: 1 },
      keys: [
        [E.bounce, { lid: 0, brow: -0.8, browLift: 12, smile: -0.3, pupil: 0.7 }],
        [L.lunch.start, { lid: 0.4, brow: 0.4, browLift: 0, smile: 0.6, pupil: 1 }],
        [L.reapply.start, { lid: 0.3, brow: -0.5, browLift: 6, smile: -0.4 }],
        [L.bother.start, { lid: 0.55, brow: 0.3, browLift: 0, smile: -0.6 }],
      ],
      talkLook: { x: -0.5, y: 0.3 },
      draw: (p, face, sq, t) => <Ray x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq + boing(t, E.bounce, 0.25)} glow={0.5 + 0.5 * Math.sin(t * 6)} face={face} />,
    },
    {
      id: "spf", pose: spfPose, base: { lid: 0.15, brow: -0.3, browLift: 6, smile: 0.8, pupil: 1 },
      keys: [
        [L.wrong.start, { lid: 0.2, brow: 0.5, browLift: 0, smile: 0.5 }],
        [L.uva.start, { lid: 0.3, brow: 0.4, browLift: 0, smile: -0.1 }],
        [L.tiny.start, { lid: 0.1, brow: -0.6, browLift: 10, smile: -0.2, pupil: 0.85 }],
        [L.fingers.start, { lid: 0.2, brow: -0.3, browLift: 4, smile: 0.7, pupil: 1 }],
      ],
      talkLook: { x: 0.5, y: -0.2 },
      draw: (p, face, sq, t) => (
        <Sunscreen x={p.x} y={p.y} s={p.s} rot={p.rot} squash={sq + boing(t, E.spf_in + 0.5, 0.12)} face={face}
          wave={window_(t, L.wrong.start, L.wrong.end, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))}
          squeeze={window_(t, E.apply - 0.4, E.apply + 0.2, 0.15) + window_(t, E.reapply_sq - 0.3, E.reapply_sq + 0.2, 0.15)} />
      ),
    },
  ];

  return (
    <Stage tl={tl} audio="005-sunscreen-amount/mix.wav" actors={actors}
      captionColors={{ spf: "#FFD25A", ray: "#D6B4FF", cloud: "#FFFFFF" }}
      restFocus={{ x: 560, y: 600, s: 1.04 }}
      background={(t) => <Background scene="outdoor" t={t} gloom={0.6} />}
      under={(t) => {
        const dot = popIn(t, E.dot, 0.35, E.apply, 0.3);
        const fing = popIn(t, L.fingers.start, 0.4, L.fingers.end + 0.4, 0.3);
        const clock = popIn(t, L.reapply.start, 0.4, L.towel.end + 0.2, 0.3);
        const sh = shield(t);
        const flash = window_(t, E.reapply_sq, E.reapply_sq + 0.4, 0.2);
        const hit = t > E.bounce ? Math.exp(-(t - E.bounce) * 5) : 0;
        return (
          <g>
            {sh > 0.01 && (
              <g opacity={sh}>
                <rect x={-20} y={SURFACE_Y - 28} width={1120} height={44} rx={22} fill="#FFFFFF" opacity={0.95} stroke={OUTLINE} strokeWidth={6} />
                <rect x={-20} y={SURFACE_Y - 24} width={1120 * clamp((t - E.apply) / 0.6)} height={12} fill="#FFF3B0" />
                <rect x={-20} y={SURFACE_Y - 40} width={1120} height={60} fill="#FFFFFF" opacity={0.6 * flash} />
                {hit > 0.02 && <ellipse cx={620} cy={SURFACE_Y - 28} rx={160 * (1.2 - hit)} ry={40 * (1.2 - hit)} fill="none" stroke="#FFD84D" strokeWidth={14 * hit} />}
              </g>
            )}
            {dot > 0.01 && (
              <g transform={`translate(560 ${SURFACE_Y - 12}) scale(${dot})`}>
                <ellipse rx={30} ry={18} fill="#fff" stroke={OUTLINE} strokeWidth={6} /><ellipse cx={-8} cy={-5} rx={8} ry={4} fill="#FFF3B0" />
              </g>
            )}
            {fing > 0.01 && (
              <g transform={`translate(330 300) scale(${0.8 * fing}) rotate(-8)`}>
                {[-52, 52].map((dx) => (
                  <g key={dx} transform={`translate(${dx} 0)`}>
                    <rect x={-40} y={-170} width={80} height={300} rx={40} fill="#FFD9C2" stroke={OUTLINE} strokeWidth={8} />
                    <rect x={-28} y={-160} width={56} height={240} rx={28} fill="#fff" stroke={OUTLINE} strokeWidth={5} />
                    <rect x={-24} y={-158} width={48} height={50} rx={18} fill="#FFE5D6" opacity={0.5} />
                  </g>
                ))}
              </g>
            )}
            {clock > 0.01 && (
              <g transform={`translate(330 280) scale(${0.85 * clock})`}>
                <circle r={120} fill="#fff" stroke={OUTLINE} strokeWidth={10} />
                {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={0} x2={0} y1={-98} y2={-84} stroke={OUTLINE} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
                <line x1={0} y1={0} x2={0} y2={-70} stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" transform={`rotate(${(t - L.reapply.start) * 60})`} />
                <line x1={0} y1={0} x2={46} y2={0} stroke={OUTLINE} strokeWidth={12} strokeLinecap="round" />
                <path d="M 0 0 L 0 -112 A 112 112 0 0 1 97 56 Z" fill="#FFB524" opacity={0.35} />
                <text x={0} y={190} textAnchor="middle" fontFamily="Luckiest" fontSize={64} fill="#FFB524" stroke={OUTLINE} strokeWidth={7} paintOrder="stroke">2 HRS</text>
              </g>
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "SUNSCREEN RULES", titleSize: 74, footer: "Burnt or worried? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "SPF 30+, 4-STAR UVA", at: E.rule1 },
          { good: true, text: "2 FINGERS: FACE+NECK", at: E.rule2 },
          { good: true, text: "REAPPLY EVERY 2 HRS", at: E.rule3 },
          { good: false, text: "SKIPPING CLOUDY DAYS", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Sunscreen x={900} y={440 + y} s={0.46 * pop} rot={10} squash={1 + 0.05 * mouthAt(tl, frame, "spf") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.3, browLift: 6, smile: 0.8, pupil: 1, blink: blinkAt(frame, "spf"), mouth: mouthAt(tl, frame, "spf"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Cloud x={x + 10} y={1400} s={0.55} grey={0.25} squash={1 + 0.06 * mouthAt(tl, frame, "cloud")}
              face={{ lid: 0.4, brow: -0.6, browLift: 4, smile: -0.3, pupil: 1, blink: blinkAt(frame, "cloud"), mouth: mouthAt(tl, frame, "cloud"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
