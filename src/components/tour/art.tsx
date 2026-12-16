/**
 * Flat 2D storybook characters, drawn as inline SVG (no image files, so the CSP `img-src 'self' data:` is untouched).
 * Everything here is decorative: aria-hidden, no randomness (server and browser must render identical markup).
 * Class names such as `.santa-arm-r` are hooks for the GSAP timelines in the scenes.
 */

const RED = "#c8283f";
const RED_DEEP = "#a8192f";
const CRAN = "#8e1b2c";
const GOLD = "#f0be4b";
const GOLD_DEEP = "#d9a332";
const SPRUCE = "#1f5141";
const PAPER = "#fffbf4";
const INK = "#2b0f14";
const SKIN = "#f4c7a1";
const BLUSH = "#f08a8a";

import type { CSSProperties } from "react";

type P = { className?: string; style?: CSSProperties };
const svgProps = { "aria-hidden": true, focusable: false } as const;

/* ----------------------------------------------------------------- Santa */
export function Santa({ className, style }: P) {
  return (
    <svg className={className} style={style} viewBox="0 0 160 232" {...svgProps}>
      <ellipse cx="80" cy="224" rx="50" ry="7" fill={INK} opacity=".14" />
      {/* boots + legs */}
      <path d="M50 200h26v16a6 6 0 0 1-6 6H46a6 6 0 0 1-6-6v-3a13 13 0 0 1 10-13z" fill={INK} />
      <path d="M84 200h26a13 13 0 0 1 10 13v3a6 6 0 0 1-6 6H90a6 6 0 0 1-6-6z" fill={INK} />
      <rect x="52" y="148" width="24" height="56" rx="8" fill={RED_DEEP} />
      <rect x="84" y="148" width="24" height="56" rx="8" fill={RED_DEEP} />
      {/* resting arm (viewer's left) */}
      <g className="santa-arm-l">
        <path d="M54 104Q30 116 30 148l16 3q2-26 18-38z" fill={RED} />
        <rect x="27" y="143" width="22" height="9" rx="4.5" fill={PAPER} />
        <circle cx="38" cy="157" r="9.5" fill={INK} />
      </g>
      {/* coat */}
      <path d="M44 102Q80 82 116 102l10 76Q80 194 34 178z" fill={RED} />
      <path d="M44 102Q80 82 116 102l3 22Q80 112 41 124z" fill="#fff" opacity=".08" />
      <rect x="73" y="98" width="14" height="88" rx="7" fill={PAPER} />
      <rect x="29" y="168" width="102" height="19" rx="9.5" fill={PAPER} />
      <rect x="37" y="133" width="86" height="14" fill={INK} />
      <rect x="67" y="129" width="26" height="22" rx="4" fill={GOLD} />
      <rect x="74" y="135" width="12" height="10" rx="2" fill={INK} />
      {/* waving arm (viewer's right) */}
      <g className="santa-arm-r">
        <path d="M112 104q26-2 36-30l-15-11q-6 24-27 30z" fill={RED} />
        <circle cx="141" cy="64" r="10.5" fill={INK} />
        <rect x="128" y="70" width="18" height="8" rx="4" transform="rotate(-62 137 74)" fill={PAPER} />
      </g>
      {/* head */}
      <g className="santa-head">
        <circle cx="54" cy="70" r="5.5" fill={SKIN} />
        <circle cx="106" cy="70" r="5.5" fill={SKIN} />
        <circle cx="80" cy="68" r="27" fill={SKIN} />
        <path d="M53 70Q52 114 80 124Q108 114 107 70Q96 92 80 92Q64 92 53 70z" fill={PAPER} />
        <path d="M58 118q-6 8 2 12 4-5 6-9zM102 118q6 8-2 12-4-5-6-9zM80 124q-8 10 0 14 8-4 0-14z" fill={PAPER} />
        <path d="M61 79Q70 69 80 78Q90 69 99 79Q90 90 80 82Q70 90 61 79z" fill={PAPER} stroke="#e6dccd" strokeWidth="1.5" />
        <circle cx="80" cy="72" r="6.8" fill="#ec9a8a" />
        <circle cx="62" cy="72" r="5.5" fill={BLUSH} opacity=".5" />
        <circle cx="98" cy="72" r="5.5" fill={BLUSH} opacity=".5" />
        <g className="santa-eyes">
          <circle cx="69" cy="62" r="2.8" fill={INK} />
          <circle cx="91" cy="62" r="2.8" fill={INK} />
        </g>
        <path d="M62 54Q69 49 76 54M84 54Q91 49 98 54" stroke={PAPER} strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <path d="M74 92Q80 97 86 92" stroke="#c97a6a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        {/* hat */}
        <path d="M51 52Q50 10 92 8Q114 8 120 30l-10 24z" fill={RED} />
        <path d="M51 52Q50 10 92 8Q96 8 98 9Q64 14 62 52z" fill="#fff" opacity=".1" />
        <rect x="46" y="42" width="68" height="17" rx="8.5" fill={PAPER} />
        <circle className="santa-pom" cx="120" cy="30" r="10" fill={PAPER} />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------- Elf */
export function Elf({ className, style, hat = SPRUCE, coat = SPRUCE }: P & { hat?: string; coat?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 196" {...svgProps}>
      <ellipse cx="60" cy="188" rx="40" ry="6" fill={INK} opacity=".14" />
      {/* shoes with curled toes */}
      <path d="M30 180q0-9 12-9h14v13H34q-4 0-4-4z" fill={RED} />
      <circle cx="29" cy="176" r="5" fill={GOLD} />
      <path d="M90 180q0-9-12-9H64v13h22q4 0 4-4z" fill={RED} />
      <circle cx="91" cy="176" r="5" fill={GOLD} />
      {/* striped tights */}
      <rect x="42" y="142" width="14" height="32" rx="6" fill={PAPER} />
      <rect x="64" y="142" width="14" height="32" rx="6" fill={PAPER} />
      <path d="M42 150h14v5H42zM42 160h14v5H42zM64 150h14v5H64zM64 160h14v5H64z" fill={RED} />
      <g className="elf-arm-l">
        <path d="M36 102Q16 112 18 138l13 2q2-20 14-30z" fill={coat} />
        <circle cx="24" cy="144" r="8" fill={SKIN} />
      </g>
      {/* tunic */}
      <path d="M34 98Q60 86 86 98l8 52Q60 160 26 150z" fill={coat} />
      <path d="M26 142h68l1 8Q60 160 25 150z" fill={PAPER} opacity=".92" />
      <rect x="31" y="124" width="58" height="11" fill={INK} />
      <rect x="53" y="121" width="14" height="17" rx="3" fill={GOLD} />
      <path d="M38 100l8 9 8-9 6 9 6-9 8 9 8-9-3-6H41z" fill={GOLD} />
      <g className="elf-arm-r">
        <path d="M84 102Q104 112 102 138l-13 2q-2-20-14-30z" fill={coat} />
        <circle cx="96" cy="144" r="8" fill={SKIN} />
      </g>
      {/* head */}
      <g className="elf-head">
        <path d="M37 66L16 52 35 76z" fill={SKIN} />
        <path d="M83 66l21-14-19 24z" fill={SKIN} />
        <circle cx="60" cy="68" r="24" fill={SKIN} />
        <circle cx="50" cy="68" r="2.6" fill={INK} />
        <circle cx="70" cy="68" r="2.6" fill={INK} />
        <circle cx="45" cy="75" r="5" fill={BLUSH} opacity=".5" />
        <circle cx="75" cy="75" r="5" fill={BLUSH} opacity=".5" />
        <path d="M51 77Q60 86 69 77" stroke="#8a4b3a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M35 56Q38 18 66 12Q90 8 104 30Q92 26 88 36L85 56z" fill={hat} />
        <rect x="31" y="49" width="58" height="12" rx="6" fill={RED} />
        <circle className="elf-bell" cx="104" cy="31" r="6.5" fill={GOLD} />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------- Reindeer and sleigh */
export function ReindeerG({ nose = INK, x = 0, y = 0, scale = 1 }: { nose?: string; x?: number; y?: number; scale?: number }) {
  const leg = (cx: number, cls: string) => (
    <g className={`rd-leg ${cls}`}>
      <path d={`M${cx - 4} 76h8l-2 34h-6z`} fill="#8a5a3c" />
      <path d={`M${cx - 5} 108h10v7h-10z`} fill={INK} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {leg(48, "rd-b1")}
      {leg(94, "rd-f1")}
      <ellipse cx="72" cy="64" rx="42" ry="23" fill="#9a6a46" />
      <ellipse cx="72" cy="73" rx="30" ry="11" fill="#e9c9a5" />
      {leg(60, "rd-b2")}
      {leg(106, "rd-f2")}
      <path d="M100 54Q118 42 120 28l15 6Q130 58 108 72z" fill="#9a6a46" />
      <ellipse cx="132" cy="31" rx="15" ry="11.5" fill="#9a6a46" transform="rotate(14 132 31)" />
      <ellipse cx="144" cy="37" rx="7" ry="6" fill="#e9c9a5" />
      <circle cx="149" cy="36" r="4.6" fill={nose} className="rd-nose" />
      <circle cx="133" cy="26" r="2.4" fill={INK} />
      <ellipse cx="121" cy="22" rx="4" ry="8" fill="#8a5a3c" transform="rotate(-28 121 22)" />
      <path d="M126 18Q120 2 128-6M124 9Q113 5 110-4M132 16Q138 2 148 2M136 8Q148 6 152-4" stroke="#6b4a2f" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <circle cx="30" cy="56" r="7" fill={PAPER} />
      <path d="M92 48l6 34" stroke={RED} strokeWidth="7" strokeLinecap="butt" />
      <circle cx="96" cy="68" r="4.2" fill={GOLD} />
    </g>
  );
}

export function SleighG({ x = 0, y = 0, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M8 92Q0 92 2 82M8 92 150 92Q168 92 168 74" stroke={GOLD_DEEP} strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M44 92V78M112 92V78" stroke={GOLD_DEEP} strokeWidth="5" strokeLinecap="round" />
      {/* gift sack */}
      <path d="M22 44Q8 20 40 14Q70 10 66 44z" fill={SPRUCE} />
      <path d="M30 20h26" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
      <rect x="44" y="4" width="14" height="14" rx="2" fill={GOLD} />
      <rect x="49" y="4" width="4" height="14" fill={RED} />
      <rect x="26" y="8" width="12" height="12" rx="2" fill={PAPER} transform="rotate(-12 32 14)" />
      {/* body */}
      <path d="M18 42H146Q158 42 154 58Q148 80 122 82H44Q22 82 18 42z" fill={RED} />
      <path d="M18 42Q2 38 6 18Q20 24 30 42z" fill={RED_DEEP} />
      <path d="M26 56H146" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
      <path d="M34 70H138" stroke={GOLD} strokeWidth="3" strokeLinecap="round" opacity=".7" />
      {/* Santa */}
      <circle cx="106" cy="30" r="13" fill={SKIN} />
      <path d="M93 32Q94 52 106 54Q118 52 119 32Q113 42 106 42Q99 42 93 32z" fill={PAPER} />
      <circle cx="106" cy="31" r="3" fill="#ec9a8a" />
      <circle cx="101" cy="26" r="1.7" fill={INK} />
      <circle cx="111" cy="26" r="1.7" fill={INK} />
      <path d="M92 24Q92 6 108 5Q120 6 121 20L116 24z" fill={RED} />
      <rect x="90" y="21" width="32" height="8" rx="4" fill={PAPER} />
      <circle cx="123" cy="12" r="5" fill={PAPER} />
    </g>
  );
}

/** Sleigh + three reindeer, facing right. 640 x 135. */
export function SleighTeam({ className, style }: P) {
  return (
    <svg className={className} style={style} viewBox="-30 -14 700 150" {...svgProps}>
      <g className="trail">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <path
            key={i}
            className="spark"
            d="M0-5 1.4-1.4 5 0 1.4 1.4 0 5-1.4 1.4-5 0-1.4-1.4z"
            transform={`translate(${-6 - i * 22} ${30 + ((i * 37) % 52)}) scale(${1.6 - i * 0.12})`}
            fill={i % 2 ? PAPER : GOLD}
          />
        ))}
      </g>
      <path className="harness" d="M168 62H204M298 62H322M432 62H452" stroke={GOLD_DEEP} strokeWidth="2.5" strokeDasharray="5 4" />
      <SleighG />
      <ReindeerG x={196} y={4} scale={0.82} />
      <ReindeerG x={322} y={2} scale={0.82} />
      <ReindeerG x={448} y={0} scale={0.82} nose="#e8283f" />
    </svg>
  );
}

export function ReindeerSolo({ className, style, nose }: P & { nose?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 -14 170 140" {...svgProps}>
      <ReindeerG nose={nose} />
    </svg>
  );
}

/* --------------------------------------------------------------- Snowman */
export function Snowman({ className, style }: P) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 176" {...svgProps}>
      <ellipse cx="58" cy="170" rx="42" ry="5.5" fill={INK} opacity=".12" />
      <circle cx="58" cy="128" r="40" fill={PAPER} />
      <path d="M30 150Q58 176 88 150Q76 168 58 168Q42 168 30 150z" fill="#e6dccd" />
      <circle cx="58" cy="78" r="30" fill={PAPER} />
      <path d="M33 90Q58 112 84 90Q76 104 58 108Q42 104 33 90z" fill="#e6dccd" />
      <g className="snowman-arm-l">
        <path d="M30 78Q12 80 4 68M12 76Q8 86 2 88" stroke="#6b4a2f" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <g className="snowman-arm-r">
        <path d="M86 78Q106 72 114 56M104 70Q112 74 116 82" stroke="#6b4a2f" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>
      <circle cx="58" cy="40" r="22" fill={PAPER} />
      <path d="M32 100Q58 112 84 100l2 12Q58 126 30 112z" fill={RED} />
      <path d="M72 108l10 30 12-4-8-28z" fill={RED_DEEP} />
      <circle cx="58" cy="124" r="3.4" fill={INK} />
      <circle cx="58" cy="140" r="3.4" fill={INK} />
      <circle cx="49" cy="35" r="2.8" fill={INK} />
      <circle cx="67" cy="35" r="2.8" fill={INK} />
      <path d="M58 40l24 5-24 5z" fill="#f08a3c" />
      <path d="M48 48q10 7 20 0" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="44" cy="43" r="4" fill={BLUSH} opacity=".4" />
      <rect x="34" y="20" width="48" height="6" rx="3" fill={INK} />
      <rect x="42" y="2" width="32" height="22" rx="4" fill={INK} />
      <rect x="42" y="14" width="32" height="5" fill={RED} />
    </svg>
  );
}

/* ------------------------------------------------------------------ Gift */
export const GIFT_COLORS = [
  { box: SPRUCE, ribbon: GOLD },
  { box: RED, ribbon: PAPER },
  { box: GOLD, ribbon: RED },
  { box: PAPER, ribbon: CRAN },
] as const;

export function Gift({ className, style, tone = 0 }: P & { tone?: number }) {
  const c = GIFT_COLORS[tone % GIFT_COLORS.length]!;
  return (
    <svg className={className} style={style} viewBox="0 0 90 92" {...svgProps}>
      <ellipse cx="45" cy="88" rx="34" ry="4" fill={INK} opacity=".12" />
      <rect x="10" y="42" width="70" height="44" rx="4" fill={c.box} />
      <rect x="39" y="42" width="12" height="44" fill={c.ribbon} />
      <rect x="10" y="42" width="70" height="7" fill="#000" opacity=".08" />
      <g className="gift-lid">
        <rect x="6" y="28" width="78" height="17" rx="4" fill={c.box} />
        <rect x="6" y="28" width="78" height="5" rx="2.5" fill="#fff" opacity=".18" />
        <rect x="39" y="28" width="12" height="17" fill={c.ribbon} />
        <ellipse cx="34" cy="22" rx="13" ry="8" fill={c.ribbon} transform="rotate(-24 34 22)" />
        <ellipse cx="56" cy="22" rx="13" ry="8" fill={c.ribbon} transform="rotate(24 56 22)" />
        <circle cx="45" cy="26" r="5.5" fill={c.ribbon} stroke="#000" strokeOpacity=".1" />
      </g>
    </svg>
  );
}

/* ----------------------------------------------------- House and pine tree */
export function House({ className, style, wall = "#f6e2d6", roof = CRAN }: P & { wall?: string; roof?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 124 124" {...svgProps}>
      <rect x="86" y="14" width="14" height="30" fill="#b8745f" />
      <rect x="83" y="10" width="20" height="7" rx="3" fill={PAPER} />
      <rect x="14" y="58" width="96" height="58" fill={wall} />
      <path d="M4 62L62 14l58 48z" fill={roof} />
      <path d="M4 62L62 14l58 48q-10 5-19-3-9 8-19 0-9 8-20 0-9 8-20 0-10 8-19 0-9 6-19 3z" fill={PAPER} />
      <circle className="win-glow" cx="38" cy="86" r="17" fill={GOLD} opacity=".35" />
      <circle className="win-glow" cx="86" cy="86" r="17" fill={GOLD} opacity=".35" />
      <rect className="win" x="28" y="76" width="20" height="20" rx="2" fill={GOLD} />
      <rect className="win" x="76" y="76" width="20" height="20" rx="2" fill={GOLD} />
      <path d="M38 76v20M28 86h20M86 76v20M76 86h20" stroke={wall} strokeWidth="2.5" />
      <rect x="54" y="90" width="16" height="26" rx="8" fill={roof} />
      <rect x="10" y="114" width="104" height="6" rx="3" fill={PAPER} />
    </svg>
  );
}

export function Pine({ className, style, tone = SPRUCE }: P & { tone?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 64 104" {...svgProps}>
      <rect x="28" y="88" width="8" height="14" rx="2" fill="#6b4a2f" />
      <path d="M32 40 6 90h52z" fill={tone} />
      <path d="M32 20 10 62h44z" fill={tone} />
      <path d="M32 2 14 36h36z" fill={tone} />
      <path d="M32 2 22 20q5 4 10 0t10 0z" fill={PAPER} />
      <path d="M32 20 18 42q7 5 14 0t14 0z" fill={PAPER} />
      <path d="M32 40 14 70q9 6 18 0t18 0z" fill={PAPER} opacity=".92" />
    </svg>
  );
}

/** A small tag with a name, hung on a gift. HTML (not SVG) so the name stays real text. */
export const PALETTE = { RED, GOLD, SPRUCE, PAPER, INK, CRAN };
