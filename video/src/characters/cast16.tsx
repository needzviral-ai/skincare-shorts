import React from "react";
import { Face } from "../kit/Face";
import { FaceIn } from "../kit/Stage";
import { OUTLINE } from "../kit/util";
import { Arm } from "./cast2";

type Base = { x: number; y: number; s?: number; rot?: number; squash?: number; face: FaceIn };
const tf = (x: number, y: number, s = 1, rot = 0, squash = 1) =>
  `translate(${x} ${y}) rotate(${rot}) scale(${s / Math.sqrt(squash)} ${s * squash})`;

const GEMS = ["#FF6F8E", "#5CC8FF", "#6EDC9A", "#C79BFF"];

/** Flashy gold-plated medallion earring. (x, y) = bottom centre. `hook` 1 = long wire reaching right into an ear lobe,
 *  `peel` 0..1 = plating gone (grey nickel showing), `tag` 0..1 = SALE tag, `coat` 0..1 = glossy clear varnish. */
export const Hoop: React.FC<Base & { wave?: number; hook?: number; peel?: number; tag?: number; coat?: number }> = ({
  x, y, s = 1, rot = 0, squash = 1, face, wave = 0, hook = 0, peel = 0, tag = 0, coat = 0,
}) => {
  const wire = hook > 0.5 ? "M 0 -318 C 0 -452 290 -440 322 -110" : "M 0 -318 C -6 -400 84 -412 84 -340 C 84 -318 74 -304 66 -296";
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <path d={wire} stroke={OUTLINE} strokeWidth={30} strokeLinecap="round" fill="none" />
      <path d={wire} stroke="#FFD84D" strokeWidth={13} strokeLinecap="round" fill="none" />
      <Arm x0={-136} y0={-120} cx={-208} cy={-120} x1={-204} y1={-60 - 150 * wave} hand="#FFE68A" />
      <Arm x0={136} y0={-110} cx={196} cy={-100} x1={192} y1={-40 - 110 * wave} hand="#FFE68A" />
      <circle cx={0} cy={-312} r={24} fill="#FFD84D" stroke={OUTLINE} strokeWidth={9} />
      <circle cx={0} cy={-152} r={152} fill="#F2B21E" stroke={OUTLINE} strokeWidth={10} />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i / 16) * Math.PI * 2 + 0.196;
        return <circle key={i} cx={Math.cos(a) * 132} cy={-152 + Math.sin(a) * 132} r={11} fill={GEMS[i % 4]} stroke={OUTLINE} strokeWidth={5} />;
      })}
      <circle cx={0} cy={-152} r={113} fill="#FFD84D" stroke={OUTLINE} strokeWidth={7} />
      <path d="M -88 -196 C -76 -222 -56 -240 -32 -248" stroke="#FFF6C8" strokeWidth={13} strokeLinecap="round" fill="none" />
      {peel > 0.02 && (
        <g transform={`translate(98 -58) scale(${peel})`}>
          <path d="M -56 28 L -38 -16 L -48 -46 L -8 -58 L 12 -86 L 44 -64 L 38 -22 L 8 24 L -26 56 Z" fill="#9AA3AD" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
          <path d="M -24 20 L 14 -36 M -4 22 L 22 -14" stroke="#D3D9DF" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      <Face id="hoop" y={-172} s={0.8} eyeGap={94} eyeRx={36} eyeRy={41} mouthY={70} mouthW={70} lidColor="#F2B21E" teeth {...face} />
      {coat > 0.02 && (
        <g opacity={coat}>
          <circle cx={0} cy={-152} r={172} fill="#DDF6FF" fillOpacity={0.22} stroke="#EAFBFF" strokeWidth={12} />
          <path d="M -150 -190 C -138 -240 -104 -282 -60 -300 M 128 -60 C 116 -40 100 -24 84 -12" stroke="#fff" strokeWidth={15} strokeLinecap="round" fill="none" />
        </g>
      )}
      {tag > 0.02 && (
        <g transform={`translate(-104 -56) scale(${tag}) rotate(-12)`}>
          <path d="M 0 -46 L 0 -14" stroke={OUTLINE} strokeWidth={6} />
          <path d="M -66 8 L -44 -20 L 66 -20 L 66 50 L -44 50 L -66 22 Z" fill="#F0524F" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
          <text x={12} y={30} textAnchor="middle" fontFamily="Luckiest" fontSize={42} fill="#fff">SALE</text>
        </g>
      )}
    </g>
  );
};

/** Sensitive ear with a big face on it. (x, y) = bottom centre. `rash` 0..1 = red itchy lobe. */
export const Lobe: React.FC<Base & { rash?: number; scratch?: number; wave?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, rash = 0, scratch = 0, wave = 0, t = 0 }) => {
  const ear = "M -30 0 C -122 -4 -170 -70 -164 -150 C -160 -206 -196 -248 -192 -318 C -186 -424 -96 -484 8 -482 C 128 -480 206 -400 198 -296 C 192 -226 166 -204 160 -142 C 152 -52 76 4 -30 0 Z";
  const jig = scratch * 16 * Math.sin(t * 34);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={158} y0={-130} cx={232} cy={-130} x1={226} y1={-70 - 150 * wave} hand="#F9C9A6" />
      <clipPath id="earclip"><path d={ear} /></clipPath>
      <path d={ear} fill="#F4B48C" />
      <g clipPath="url(#earclip)">
        <ellipse cx={-70} cy={-26} rx={190} ry={120} fill="#F2545B" opacity={0.62 * rash} />
        {[[-126, -96, 12], [-96, -34, 14], [-46, -22, 11], [6, -28, 13], [60, -36, 11], [-140, -140, 9]].map(([a, b, r], i) => (
          <circle key={i} cx={a} cy={b} r={r * rash} fill="#D9384A" stroke="#B4283A" strokeWidth={4 * rash} />
        ))}
        <path d="M 176 -330 C 186 -240 142 -210 134 -130" stroke="#DD8E68" strokeWidth={18} strokeLinecap="round" fill="none" opacity={0.7} />
      </g>
      <path d={ear} fill="none" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <path d="M -132 -304 C -134 -384 -72 -424 6 -424 C 92 -424 146 -374 138 -304" stroke={OUTLINE} strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M -76 -312 C -78 -352 -40 -372 2 -372 C 50 -372 86 -348 82 -310 C 52 -290 -46 -290 -76 -312 Z" fill="#C97450" stroke={OUTLINE} strokeWidth={9} strokeLinejoin="round" />
      <Face id="lobe" y={-190} s={0.88} eyeGap={98} eyeRx={38} eyeRy={43} mouthY={72} mouthW={62} lidColor="#F4B48C" blush={1} teeth {...face} />
      <Arm x0={-158} y0={-150} cx={-250} cy={-170 + 20 * scratch} x1={-228 + 102 * scratch + jig} y1={-84 - 150 * wave * (1 - scratch) + 18 * scratch} hand="#F9C9A6" />
    </g>
  );
};

/** Smooth-talking bottle of clear nail varnish. (x, y) = bottom centre. `chip` 0..1 = flaking away. */
export const Varnish: React.FC<Base & { wave?: number; chip?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, chip = 0 }) => (
  <g transform={tf(x, y, s, rot, squash)}>
    <Arm x0={-128} y0={-110} cx={-196} cy={-110} x1={-190} y1={-50 - 60 * wave} hand="#FFD3E6" />
    <Arm x0={128} y0={-110} cx={200} cy={-110} x1={206} y1={-50 - 150 * wave} hand="#FFD3E6" />
    <path d="M -46 -258 L -36 -440 C -34 -458 34 -458 36 -440 L 46 -258 Z" fill="#E0559A" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -16 -424 L -22 -284" stroke="#FF9CCB" strokeWidth={13} strokeLinecap="round" />
    <rect x={-58} y={-272} width={116} height={34} rx={10} fill="#FFD84D" stroke={OUTLINE} strokeWidth={9} />
    <path d="M -84 -240 L 84 -240 C 128 -240 146 -214 146 -176 L 146 -50 C 146 -14 124 0 88 0 L -88 0 C -124 0 -146 -14 -146 -50 L -146 -176 C -146 -214 -128 -240 -84 -240 Z" fill="#E3F4FB" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
    <path d="M -122 -184 L 122 -184 L 122 -52 C 122 -32 108 -22 86 -22 L -86 -22 C -108 -22 -122 -32 -122 -52 Z" fill="#FBD9EA" />
    <path d="M 124 -186 L 124 -90" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
    {chip > 0.02 && [["M -38 -400 L 0 -414 L 14 -384 L -14 -362 L -40 -372 Z", 0], ["M 42 -330 L 12 -342 L 4 -312 L 26 -294 L 45 -300 Z", 1], ["M -44 -300 L -18 -312 L -8 -288 L -30 -272 L -46 -274 Z", 2]].map(([d, i]) => (
      <path key={i} d={d as string} fill="#FFF4DC" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" opacity={chip} />
    ))}
    <Face id="varnish" y={-142} s={0.8} eyeGap={98} eyeRx={37} eyeRy={41} mouthY={70} mouthW={62} lidColor="#F3BAD6" {...face} />
  </g>
);

/** Calm titanium stud (the narrator): gem head on a post with a butterfly back for feet. (x, y) = bottom centre. */
export const Titan: React.FC<Base & { wave?: number; point?: number; t?: number }> = ({ x, y, s = 1, rot = 0, squash = 1, face, wave = 0, point = 0, t = 0 }) => {
  const oct = (r: number) => Array.from({ length: 8 }).map((_, i) => { const a = (i / 8) * Math.PI * 2 + Math.PI / 8; return `${Math.cos(a) * r},${-300 + Math.sin(a) * r}`; }).join(" ");
  const tw = 0.6 + 0.4 * Math.sin(t * 3);
  return (
    <g transform={tf(x, y, s, rot, squash)}>
      <Arm x0={12} y0={-130} cx={90} cy={-140} x1={122} y1={-76 - 60 * wave} hand="#D9E6F2" />
      <rect x={-15} y={-170} width={30} height={150} fill="#B9C6D3" stroke={OUTLINE} strokeWidth={10} />
      <path d="M 0 -34 C -30 -84 -104 -76 -98 -30 C -94 4 -30 4 0 -14 C 30 4 94 4 98 -30 C 104 -76 30 -84 0 -34 Z" fill="#B9C6D3" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <circle cx={-56} cy={-36} r={13} fill="#8494A6" /><circle cx={56} cy={-36} r={13} fill="#8494A6" />
      <polygon points={oct(166)} fill="#C7D3DF" stroke={OUTLINE} strokeWidth={10} strokeLinejoin="round" />
      <polygon points={oct(134)} fill="#7FC4F5" stroke={OUTLINE} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -51 -424 L -34 -388 L 34 -388 L 51 -424 M -124 -249 L -94 -262 M 124 -249 L 94 -262 M -51 -176 L -38 -196 L 38 -196 L 51 -176" stroke="#4F9AD0" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M -112 -338 L -58 -400" stroke="#E3F5FF" strokeWidth={13} strokeLinecap="round" />
      <path transform={`translate(116 -424) scale(${tw})`} d="M 0 -38 L 9 -9 L 38 0 L 9 9 L 0 38 L -9 9 L -38 0 L -9 -9 Z" fill="#fff" stroke={OUTLINE} strokeWidth={6} strokeLinejoin="round" />
      <Face id="titan" y={-318} s={0.84} eyeGap={98} eyeRx={37} eyeRy={42} mouthY={72} mouthW={60} lidColor="#5FAEE6" blush={1} {...face} />
      <Arm x0={-12} y0={-130} cx={-100} cy={-140 - 30 * point} x1={-134 - 40 * point} y1={-76 - 140 * Math.max(wave, 0.5 * point)} hand="#D9E6F2" />
    </g>
  );
};
