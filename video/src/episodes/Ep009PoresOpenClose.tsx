import React from "react";
import timelineJson from "../../public/009-pores-open-close/timeline.json";
import { Background, SURFACE_Y } from "../kit/Background";
import { Actor, boing, popIn, Stage } from "../kit/Stage";
import { blinkAt, clamp, easeOutBack, lerp, mouthAt, ramp, Timeline, window_, OUTLINE } from "../kit/util";
import { Cleanser, IceCube, Pore, Steam } from "../characters/cast4";

export const tl = timelineJson as unknown as Timeline;
const E = tl.events;
const L = Object.fromEntries(tl.lines.map((l) => [l.id, l]));

/* ---- what is happening to the pore over time */
const steamy = (t: number) => window_(t, E.steam_in + 0.4, E.ice_in + 0.4, 0.6);
const frost = (t: number) => window_(t, E.slam, L.neither.start + 0.8, 0.4);
const strain = (t: number) => Math.max(window_(t, L.sauna.start + 0.9, L.scrub.end, 0.3), window_(t, E.slam, L.brr.end + 0.2, 0.3));
const glow = (t: number) => ramp(t, E.sparkle, 0.5);
const melt = (t: number) => 0.6 * ramp(t, E.melt, 0.9);
const shuffle = (t: number) => ramp(t, E.cleanser_in - 0.1, 0.7); // steam rises, ice slides right when the cleanser arrives

const PX = 540, PS = 0.75;
const porePose = (t: number) => {
  const p = popIn(t, E.pore_pop, 0.45);
  const shiver = frost(t) * 6 * Math.sin(t * 40);
  const x = PX + shiver, y = SURFACE_Y + 10 + Math.sin(t * 3.2) * 3;
  return { x, y, fx: x, fy: y - 170 * PS, s: PS * p, rot: 0, show: p > 0.02 };
};

const SS = 0.68;
const steamPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.steam_in) / 0.6));
  const sh = shuffle(t);
  const x = lerp(1350, 815, enter) + Math.sin(t * 1.7) * 12 - 20 * steamy(t);
  const y = lerp(520, 385, sh) + Math.sin(t * 2.3) * 10;
  return { x, y, fx: x, fy: y - 20 * SS, s: SS, rot: Math.sin(t * 1.3) * 3, show: t > E.steam_in - 0.1 };
};

const IS = 0.6;
const icePose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.ice_in) / 0.55));
  const sh = shuffle(t);
  const x = lerp(-260, 225, enter) + lerp(0, 625, sh) + Math.sin(t * 2.8) * 3;
  const y = SURFACE_Y + 8;
  const h = (300 - 50 * melt(t)) * 0.55 * IS;
  return { x, y, fx: x, fy: y - h, s: IS, rot: lerp(-20, 0, enter) + 8 * Math.sin(sh * Math.PI), show: t > E.ice_in - 0.1 };
};

const CS = 0.62;
const cleanserPose = (t: number) => {
  const enter = easeOutBack(clamp((t - E.cleanser_in) / 0.55));
  const x = lerp(-260, 220, enter), y = SURFACE_Y + 6 + Math.sin(t * 3.4) * 4;
  return { x, y, fx: x, fy: y - 290 * CS, s: CS, rot: lerp(-25, 0, enter), show: t > E.cleanser_in - 0.1 };
};

export const Ep009PoresOpenClose: React.FC = () => {
  const actors: Actor[] = [
    {
      id: "pore", pose: porePose, base: { lid: 0.1, brow: -0.3, browLift: 6, smile: 0.7, pupil: 1.05 },
      keys: [
        [L.hi.end - 1.2, { lid: 0.3, brow: -0.6, browLift: 8, smile: -0.1, pupil: 1 }],
        [L.sauna.start, { lid: 0.45, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1 }],
        [L.sauna.start + 1.0, { lid: 0, brow: -0.7, browLift: 12, smile: 0.1, pupil: 0.9 }],
        [E.slam, { lid: 0, brow: -1, browLift: 14, smile: -0.7, pupil: 0.65 }],
        [L.neither.start + 0.6, { lid: 0.1, brow: -0.4, browLift: 10, smile: 0, pupil: 1 }],
        [L.shrink.start, { lid: 0.05, brow: -0.8, browLift: 12, smile: -0.4, pupil: 1.1 }],
        [E.sparkle, { lid: 0.3, brow: -0.3, browLift: 6, smile: 1, pupil: 1.05 }],
      ],
      talkLook: { x: 0, y: -0.2 },
      draw: (p, face, sq, t) => <Pore x={p.x} y={p.y} s={p.s} t={t} strain={strain(t)} frost={frost(t)} glow={glow(t)}
        squash={sq + boing(t, E.pore_pop, 0.15) + boing(t, E.slam, 0.2) + boing(t, E.sparkle, 0.12) - 0.06 * strain(t) * (0.5 + 0.5 * Math.sin(t * 12))} face={face} />,
    },
    {
      id: "steam", pose: steamPose, base: { lid: 0.05, brow: -0.4, browLift: 10, smile: 0.95, pupil: 1.05 },
      keys: [
        [L.ice_in.start, { lid: 0.2, brow: 0.6, browLift: 0, smile: -0.3, pupil: 0.9 }],
        [L.neither.start + 0.5, { lid: 0, brow: -0.8, browLift: 14, smile: -0.3, pupil: 0.85 }],
        [L.minutes.start, { lid: 0.3, brow: -0.4, browLift: 6, smile: -0.2, pupil: 1 }],
        [L.outro.start, { lid: 0.45, brow: -0.6, browLift: 4, smile: -0.4 }],
      ],
      talkLook: { x: -0.6, y: 0.4 },
      draw: (p, face, sq, t) => <Steam x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} squash={sq + boing(t, E.steam_in + 0.6, 0.15) + boing(t, E.blast, 0.12)} face={face}
        wave={Math.max(window_(t, E.steam_in, E.steam_in + 1.2, 0.3), window_(t, L.scrub.start, L.scrub.end + 0.2, 0.3)) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
    {
      id: "ice", pose: icePose, base: { lid: 0.45, brow: 0.2, browLift: 0, smile: 0.6, pupil: 1 },
      keys: [
        [L.neither.start + 0.5, { lid: 0.05, brow: -0.6, browLift: 12, smile: -0.2, pupil: 0.9 }],
        [L.drink.start, { lid: 0.3, brow: -0.8, browLift: 10, smile: -0.5, pupil: 1 }],
        [L.genes.start, { lid: 0.35, brow: -0.2, browLift: 4, smile: 0.7, pupil: 1 }],
      ],
      talkLook: { x: 0.5, y: 0.3 },
      draw: (p, face, sq, t) => <IceCube x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} melt={melt(t)}
        squash={sq + boing(t, E.ice_in + 0.5, 0.15) + boing(t, E.slam, 0.15) + boing(t, E.melt, 0.12)} face={face}
        wave={window_(t, L.ice_in.start, L.ice_in.start + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
    {
      id: "cleanser", pose: cleanserPose, base: { lid: 0.15, brow: 0.35, browLift: 0, smile: 0.5, pupil: 1 },
      keys: [
        [L.genes.start, { lid: 0.25, brow: -0.2, browLift: 4, smile: 0.85 }],
        [L.clear.start, { lid: 0.2, brow: -0.3, browLift: 6, smile: 0.9 }],
      ],
      talkLook: { x: 0.5, y: 0.3 },
      draw: (p, face, sq, t) => <Cleanser x={p.x} y={p.y} s={p.s} rot={p.rot} t={t} squash={sq + boing(t, E.cleanser_in + 0.5, 0.15)} face={face}
        wave={window_(t, L.neither.start, L.neither.start + 1.0, 0.3) * (0.5 + 0.5 * Math.sin(t * 16))} />,
    },
  ];

  return (
    <Stage tl={tl} audio="009-pores-open-close/mix.wav" actors={actors}
      captionColors={{ pore: "#FFC9B0", steam: "#E3DAFF", ice: "#A8E4FF", cleanser: "#9DF0D2" }}
      restFocus={{ x: 540, y: 700, s: 1.04 }}
      background={() => <Background />}
      under={(t) => {
        // warm haze over the bathroom while the steam is in charge
        const s = steamy(t);
        return s > 0.02 ? <rect x={0} y={0} width={1080} height={SURFACE_Y} fill="#FFFFFF" opacity={0.28 * s} /> : null;
      }}
      over={(t) => {
        const s = steamy(t), f = frost(t);
        const doorA = window_(t, E.doors - 0.9, L.minutes.start + 0.3, 0.3);
        return (
          <g>
            {s > 0.02 && Array.from({ length: 8 }).map((_, i) => {
              const ph = (t * 0.6 + i / 8) % 1;
              const x = PX - 200 + (i % 4) * 130 + Math.sin(t * 2 + i) * 20, y = SURFACE_Y - 120 - 380 * ph;
              return <path key={i} d={`M ${x} ${y} q 24 -30 0 -60 q -24 -30 0 -60`} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" fill="none" opacity={s * Math.sin(ph * Math.PI) * 0.85} />;
            })}
            {f > 0.02 && Array.from({ length: 10 }).map((_, i) => {
              const ph = (t * 0.8 + i / 10) % 1;
              const x = PX - 260 + i * 55, y = SURFACE_Y - 60 - 200 * ph;
              return <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill="#E3F8FF" stroke={OUTLINE} strokeWidth={3} opacity={f * (1 - ph)} />;
            })}
            {doorA > 0.02 && (
              <g transform={`translate(${PX} 470) scale(${doorA * 0.9})`} opacity={doorA}>
                <rect x={-50} y={-75} width={100} height={150} rx={8} fill="#C98B5A" stroke={OUTLINE} strokeWidth={7} />
                <rect x={-34} y={-58} width={68} height={50} rx={4} fill="none" stroke="#8E5A35" strokeWidth={5} />
                <circle cx={30} cy={10} r={8} fill="#FFD54F" stroke={OUTLINE} strokeWidth={4} />
                <path d="M -70 -90 L 70 90 M 70 -90 L -70 90" stroke="#E53935" strokeWidth={20} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      }}
      clip={{
        at: E.clipboard, title: "PORE CARE RULES", titleSize: 72, footer: "Skin worries? Ask a pharmacist or GP.",
        rules: [
          { good: true, text: "LUKEWARM, GENTLE WASH", at: E.rule1 },
          { good: false, text: "SQUEEZE, PICK, SCRUB", at: E.rule2 },
          { good: true, text: "SUNSCREEN EVERY DAY", at: E.rule3 },
          { good: true, text: "NON-CLOGGING PRODUCTS", at: E.rule4 },
        ],
        corner: (t, frame, y, pop) => (
          <Cleanser x={900} y={440 + y} s={0.5 * pop} rot={10} t={t} squash={1 + 0.05 * mouthAt(tl, frame, "cleanser") + 0.02 * Math.sin(t * 4)}
            face={{ lid: 0.15, brow: -0.2, browLift: 4, smile: 0.8, pupil: 1, blink: blinkAt(frame, "cleanser"), mouth: mouthAt(tl, frame, "cleanser"), lookX: -0.6, lookY: 0.5 }} />
        ),
        peek: {
          at: E.peek, draw: (t, frame, x) => (
            <Steam x={x - 75} y={1365} s={0.44} rot={-8} t={t} squash={1 + 0.06 * mouthAt(tl, frame, "steam")}
              face={{ lid: 0.45, brow: -0.6, browLift: 4, smile: -0.4, pupil: 1, blink: blinkAt(frame, "steam"), mouth: mouthAt(tl, frame, "steam"), lookX: -0.6, lookY: -0.4 }} />
          ),
        },
      }}
    />
  );
};
