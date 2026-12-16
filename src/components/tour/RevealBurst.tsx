"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Elf, Gift, Santa } from "./art";

gsap.registerPlugin(useGSAP);

/**
 * Decoration for the moment a spin lands: a gift shakes, its lid pops, Santa and an elf cheer.
 * It never carries information. The real result card renders without it, and reduced motion shows the opened gift.
 */
export function RevealBurst() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ delay: 0.15 });
        tl.from(q(".rv-santa, .rv-elf"), { y: 120, opacity: 0, duration: 0.6, ease: "back.out(1.7)", stagger: 0.12 })
          .from(q(".rv-gift"), { y: -160, opacity: 0, duration: 0.6, ease: "bounce.out" }, 0.2)
          .to(q(".rv-gift"), { rotation: 7, duration: 0.07, repeat: 7, yoyo: true, transformOrigin: "50% 100%", ease: "sine.inOut" })
          .fromTo(q(".rv-gift .gift-lid"), { y: 0, rotation: 0 }, { y: -78, x: 34, rotation: 26, duration: 0.45, ease: "power2.out", transformOrigin: "50% 100%" })
          .to(q(".rv-gift .gift-lid"), { y: -22, x: 40, duration: 0.5, ease: "bounce.out" })
          .fromTo(
            q(".rv-spark"),
            { x: 0, y: 0, scale: 0, opacity: 1 },
            { x: (i) => Math.cos((i / 10) * Math.PI * 2) * gsap.utils.random(60, 120), y: (i) => Math.sin((i / 10) * Math.PI * 2) * gsap.utils.random(40, 90) - 40, scale: () => gsap.utils.random(0.8, 1.6), duration: 0.7, ease: "power2.out", stagger: 0.02 },
            "-=0.7",
          )
          .to(q(".rv-spark"), { opacity: 0, duration: 0.5 }, "-=0.2")
          .from(q(".rv-bubble"), { scale: 0, opacity: 0, transformOrigin: "10% 100%", duration: 0.4, ease: "back.out(2.5)" }, "-=0.9");
        gsap.fromTo(q(".rv-santa .santa-arm-r"), { rotation: -14, transformOrigin: "8% 95%" }, { rotation: 18, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" });
        gsap.fromTo(q(".rv-elf .elf-arm-r"), { rotation: -10, transformOrigin: "10% 8%" }, { rotation: 28, duration: 0.45, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="reveal-stage" ref={root} aria-hidden="true">
      <Santa className="rv-santa" />
      <div className="rv-gift-wrap">
        <Gift className="rv-gift" tone={2} />
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} className="rv-spark" />
        ))}
      </div>
      <Elf className="rv-elf" hat="#c8283f" coat="#c8283f" />
      <span className="rv-bubble">Ho ho ho!</span>
    </div>
  );
}
