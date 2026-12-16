"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Gift, House, Pine, SleighTeam, Snowman } from "./art";

gsap.registerPlugin(useGSAP);

// Deterministic sky furniture: server and browser must render identical markup.
const STARS = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 11) % 97}%`,
  top: `${(i * 53 + 7) % 46}%`,
  s: 3 + ((i * 7) % 4),
}));
const FAR = [
  { x: "5%", b: "44%", w: "3.6%" },
  { x: "9.5%", b: "50%", w: "3%" },
  { x: "36%", b: "47%", w: "3.2%" },
  { x: "66%", b: "52%", w: "3.4%" },
  { x: "92%", b: "56%", w: "3%" },
];
const HOUSES = [
  { x: "13%", b: "47%", w: "clamp(64px, 8.5vw, 112px)", wall: "#f6e2d6", roof: "#8e1b2c" },
  { x: "44%", b: "53%", w: "clamp(56px, 7vw, 94px)", wall: "#e9eef2", roof: "#1f5141" },
  { x: "71%", b: "50%", w: "clamp(64px, 8.5vw, 112px)", wall: "#fbe6c2", roof: "#c8283f" },
];
const MID_PINES = [
  { x: "8%", b: "40%", w: "3.4%" },
  { x: "27%", b: "50%", w: "3.8%" },
  { x: "58%", b: "52%", w: "3.2%" },
  { x: "88%", b: "42%", w: "3.6%" },
  { x: "93%", b: "40%", w: "3%" },
];
const CLOUDS = [
  { top: "14%", left: "6%", w: 150 },
  { top: "26%", left: "58%", w: 190 },
  { top: "9%", left: "78%", w: 120 },
];

/**
 * The hero as a storybook window. `children` is the real, server-rendered headline, copy and sign-up links,
 * so the page reads and works the same with the animation off.
 */
export function HeroScene({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const frame = root.current!;
        const q = gsap.utils.selector(frame);

        // 1. headline and links rise in
        gsap.from(q(".hero-text > *"), { y: 28, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.12, delay: 0.1 });
        gsap.from(q(".hero-art"), { scale: 0.88, opacity: 0, duration: 0.9, ease: "back.out(1.6)", delay: 0.3 });

        // 2. Santa's sleigh crosses the sky on a gentle wave, forever (with a pause between passes)
        const sleigh = q(".sleigh")[0] as HTMLElement | undefined;
        if (sleigh) {
          const state = { p: 0 };
          const place = () => {
            const w = frame.clientWidth;
            const h = frame.clientHeight;
            const sw = sleigh.clientWidth;
            const x = -sw + state.p * (w + sw * 1.15);
            const y = h * 0.04 + Math.sin(state.p * Math.PI * 2) * h * 0.02 - state.p * h * 0.012;
            const rot = Math.cos(state.p * Math.PI * 2) * 2.2 - 1.5;
            gsap.set(sleigh, { x, y, rotation: rot, transformOrigin: "50% 50%" });
          };
          place();
          gsap.to(state, { p: 1, duration: 16, ease: "none", repeat: -1, repeatDelay: 2.5, onUpdate: place, onRepeat: place });
          // hooves
          q(".sleigh .rd-leg").forEach((leg, i) => {
            gsap.fromTo(
              leg,
              { rotation: i % 2 ? -22 : 22, transformOrigin: "50% 0%" },
              { rotation: i % 2 ? 22 : -22, duration: 0.32, ease: "sine.inOut", yoyo: true, repeat: -1 },
            );
          });
          gsap.fromTo(q(".sleigh .spark"), { opacity: 0.2, scale: 0.6 }, { opacity: 1, scale: 1.1, duration: 0.5, stagger: { each: 0.08, repeat: -1, yoyo: true }, ease: "sine.inOut", transformOrigin: "50% 50%" });
          gsap.to(q(".sleigh .rd-nose")[0] ?? [], { opacity: 0.55, duration: 0.5, yoyo: true, repeat: -1 });
        }

        // 3. soft ambient: twinkling stars, drifting clouds, glowing windows, waving snowman
        gsap.to(q(".star"), { opacity: 0.2, duration: 1.4, stagger: { each: 0.18, repeat: -1, yoyo: true }, ease: "sine.inOut" });
        q(".cloud").forEach((c, i) => gsap.to(c, { x: i % 2 ? -70 : 80, duration: 26 + i * 6, yoyo: true, repeat: -1, ease: "sine.inOut" }));
        gsap.to(q(".win-glow"), { opacity: 0.12, duration: 1.8, stagger: { each: 0.5, repeat: -1, yoyo: true }, ease: "sine.inOut" });
        gsap.fromTo(q(".snowman-arm-r"), { rotation: -6, transformOrigin: "0% 100%" }, { rotation: 22, duration: 0.6, yoyo: true, repeat: -1, ease: "sine.inOut" });
        gsap.to(q(".prop-gift"), { y: -6, duration: 1.2, yoyo: true, repeat: -1, stagger: 0.3, ease: "sine.inOut" });

        // 4. layers drift with the cursor (fine pointers only)
        if (window.matchMedia("(pointer: fine)").matches) {
          const layers = [
            { el: q(".layer-far")[0], k: 8 },
            { el: q(".layer-mid")[0], k: 18 },
            { el: q(".layer-near")[0], k: 34 },
            { el: q(".sun")[0], k: -10 },
          ].filter((l) => l.el);
          const movers = layers.map((l) => ({ k: l.k, x: gsap.quickTo(l.el as Element, "x", { duration: 0.9, ease: "power3.out" }) }));
          const onMove = (e: PointerEvent) => {
            const r = frame.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            movers.forEach((m) => m.x(-nx * m.k));
          };
          frame.addEventListener("pointermove", onMove);
          return () => frame.removeEventListener("pointermove", onMove);
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section className="scene-frame scene-hero" ref={root} aria-label="Santa's sleigh flies over a snowy village">
      <div className="sky" aria-hidden="true">
        <div className="sun" />
        {STARS.map((s, i) => (
          <i key={i} className="star" style={{ left: s.left, top: s.top, width: s.s, height: s.s }} />
        ))}
        {CLOUDS.map((c, i) => (
          <i key={i} className="cloud" style={{ top: c.top, left: c.left, width: c.w }} />
        ))}
      </div>
      <div className="sleigh-lane" aria-hidden="true">
        <SleighTeam className="sleigh" />
      </div>

      <div className="layer-hills layer-far" aria-hidden="true">
        <svg className="hill" viewBox="0 0 1200 240" preserveAspectRatio="none">
          <path d="M0 120Q150 40 330 100T700 80T1050 90T1200 60V240H0z" fill="var(--hill-far)" />
        </svg>
        {FAR.map((p, i) => (
          <Pine key={i} className="prop" tone="#6f9a89" style={{ left: p.x, bottom: p.b, width: p.w }} />
        ))}
      </div>
      <div className="layer-hills layer-mid" aria-hidden="true">
        <svg className="hill" viewBox="0 0 1200 220" preserveAspectRatio="none">
          <path d="M0 100Q200 20 420 90T820 70T1200 110V220H0z" fill="var(--hill-mid)" />
        </svg>
        {HOUSES.map((h, i) => (
          <House key={i} className="prop" wall={h.wall} roof={h.roof} style={{ left: h.x, bottom: h.b, width: h.w }} />
        ))}
        {MID_PINES.map((p, i) => (
          <Pine key={i} className="prop" tone={i % 2 ? "#2a6552" : undefined} style={{ left: p.x, bottom: p.b, width: p.w }} />
        ))}
      </div>
      <div className="layer-hills layer-near" aria-hidden="true">
        <svg className="hill" viewBox="0 0 1200 160" preserveAspectRatio="none">
          <path d="M0 60Q220 0 480 50T900 40T1200 70V160H0z" fill="var(--paper)" />
        </svg>
        <Snowman className="prop" style={{ left: "3%", bottom: "34%", width: "clamp(64px, 8.5vw, 112px)" }} />
        <Gift className="prop prop-gift" tone={1} style={{ left: "16%", bottom: "28%", width: "clamp(36px, 4.4vw, 58px)" }} />
        <Gift className="prop prop-gift" tone={0} style={{ left: "20.5%", bottom: "22%", width: "clamp(30px, 3.6vw, 48px)" }} />
        <Gift className="prop prop-gift" tone={2} style={{ left: "91%", bottom: "30%", width: "clamp(38px, 4.6vw, 62px)" }} />
        <Pine className="prop" style={{ left: "84%", bottom: "30%", width: "clamp(36px, 4.5vw, 60px)" }} />
      </div>

      <div className="hero-content">{children}</div>
    </section>
  );
}
