"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Gift } from "./art";

gsap.registerPlugin(useGSAP);

const TAGS = ["?", "?", "?", "?", "?", "?"];

/**
 * Shown only while the real draw request is in flight: name tags orbit a shaking gift.
 * It is purely decorative. Errors and results are handled by the card that renders it.
 */
export function DrawShuffle({ label }: { label: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        gsap.to(q(".ds-ring"), { rotation: 360, duration: 3.2, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
        // each tag sits at i*60deg on the ring, so cancel that angle plus the ring spin to keep every tag upright
        gsap.fromTo(q(".ds-tag"), { rotation: (i) => -i * 60 }, { rotation: (i) => -i * 60 - 360, duration: 3.2, ease: "none", repeat: -1 });
        gsap.to(q(".ds-ring"), { scale: 0.82, duration: 0.55, yoyo: true, repeat: -1, ease: "sine.inOut" });
        gsap.to(q(".ds-gift"), { rotation: 6, duration: 0.09, yoyo: true, repeat: -1, transformOrigin: "50% 100%", ease: "sine.inOut" });
        gsap.fromTo(q(".ds-gift .gift-lid"), { y: 0 }, { y: -6, duration: 0.18, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div className="draw-shuffle" ref={root} role="status" aria-live="polite">
      <div className="ds-scene" aria-hidden="true">
        <div className="ds-ring">
          {TAGS.map((t, i) => (
            <span key={i} className="ds-pos" style={{ transform: `rotate(${i * 60}deg) translateY(-64px)` }}>
              <span className="ds-tag">{t}</span>
            </span>
          ))}
        </div>
        <Gift className="ds-gift" tone={0} />
      </div>
      <p>{label}</p>
    </div>
  );
}
