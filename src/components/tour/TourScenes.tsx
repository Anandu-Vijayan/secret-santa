"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Wheel } from "@/components/Wheel";
import { Elf, Gift, Santa, Snowman } from "./art";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const NAMES = ["Anjali", "Rahul", "Fathima", "Meera", "Vishnu", "Sneha", "Kiran", "Divya", "Joel", "Nisha"];
const WISHES = ["Noise-cancelling headphones", "A good coffee grinder", "Cosy wool socks"];
const BURST = Array.from({ length: 34 }, (_, i) => i);
const BELT_GIFTS = [
  { name: "Anjali", tone: 0 },
  { name: "Rahul", tone: 1 },
  { name: "Fathima", tone: 2 },
  { name: "Meera", tone: 3 },
  { name: "Vishnu", tone: 1 },
];

/**
 * The "how it works" steps, told as a short film: a pinned frame that pans across three scenes as you scroll.
 * On small screens the scenes stack and each plays once as it comes into view. With reduced motion nothing
 * moves and every scene is just a picture. The three steps are real list items with real text either way.
 */
export function TourScenes() {
  const wrap = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = wrap.current!;
      const q = gsap.utils.selector(root);
      const track = q(".tour-track")[0] as HTMLElement;
      const panels = q(".panel") as HTMLElement[];
      const dots = q(".tour-dots i") as HTMLElement[];
      const ambient: gsap.core.Animation[] = [];

      const mm = gsap.matchMedia();
      mm.add(
        { desktop: "(min-width: 900px) and (prefers-reduced-motion: no-preference)", mobile: "(max-width: 899px) and (prefers-reduced-motion: no-preference)" },
        (ctx) => {
          const { desktop } = ctx.conditions as { desktop: boolean };

          /* ---------- always-on motion, paused whenever the tour is off screen ---------- */
          // scene 1: conveyor belt, waving elves, twinkling lights
          const beltGifts = q(".belt-gift") as HTMLElement[];
          beltGifts.forEach((g, i) => {
            ambient.push(gsap.fromTo(g, { left: "-14%" }, { left: "104%", duration: 15, ease: "none", repeat: -1, delay: -(i * 15) / beltGifts.length }));
          });
          ambient.push(gsap.fromTo(q(".panel-1 .elf-arm-r"), { rotation: -10, transformOrigin: "10% 8%" }, { rotation: 26, duration: 0.55, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.fromTo(q(".panel-1 .elf-arm-l"), { rotation: 12, transformOrigin: "90% 8%" }, { rotation: -16, duration: 0.7, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.to(q(".panel-1 .elf-bell"), { y: 3, duration: 0.4, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.to(q(".p-elf-a"), { y: -6, duration: 0.7, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.to(q(".p-elf-b"), { y: -6, duration: 0.8, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 0.3 }));
          // scene 2: Santa writes, blinks, pom-pom swings
          ambient.push(gsap.fromTo(q(".p-santa-desk .santa-arm-r"), { rotation: -4, transformOrigin: "8% 95%" }, { rotation: 10, duration: 0.45, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.to(q(".p-santa-desk .santa-head"), { rotation: 3, transformOrigin: "50% 100%", duration: 1.4, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.to(q(".santa-eyes"), { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.12, yoyo: true, repeat: -1, repeatDelay: 3.2 }));
          ambient.push(gsap.to(q(".santa-pom"), { x: 3, duration: 0.9, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          // scene 3: Santa waves, snowman waves, gifts bob
          ambient.push(gsap.fromTo(q(".p-santa-stage .santa-arm-r"), { rotation: -14, transformOrigin: "8% 95%" }, { rotation: 18, duration: 0.5, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.fromTo(q(".p-snowman .snowman-arm-r"), { rotation: -6, transformOrigin: "0% 100%" }, { rotation: 22, duration: 0.6, yoyo: true, repeat: -1, ease: "sine.inOut" }));
          ambient.push(gsap.to(q(".p-gift-a, .p-gift-b"), { y: -8, duration: 0.9, yoyo: true, repeat: -1, ease: "sine.inOut", stagger: 0.25 }));
          ScrollTrigger.create({
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => ambient.forEach((a) => a.paused(!self.isActive)),
          });

          /* ---------- one-shot scene intros ---------- */
          const intro1 = gsap.timeline({ paused: !desktop }) // desktop: driven by the scrubbed master. mobile: played on arrival;
          intro1
            .from(q(".panel-1 .panel-text"), { x: -50, opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
            .from(q(".panel-1 .p-elf"), { y: 90, opacity: 0, scale: 0.85, duration: 0.7, ease: "back.out(1.7)", stagger: 0.15 }, 0.1)
            .from(q(".panel-1 .belt"), { scaleX: 0, transformOrigin: "0% 50%", duration: 0.6, ease: "power2.out" }, 0)
            .from(q(".belt-gift .gift-tag"), { y: -70, opacity: 0, rotation: () => gsap.utils.random(-25, 25), duration: 0.5, ease: "bounce.out", stagger: 0.12 }, 0.5);

          const intro2 = gsap.timeline({ paused: !desktop }) // desktop: driven by the scrubbed master. mobile: played on arrival;
          intro2
            .from(q(".panel-2 .panel-text"), { x: -50, opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
            .from(q(".p-santa-desk"), { y: 120, opacity: 0, duration: 0.7, ease: "back.out(1.5)" }, 0.05)
            .from(q(".scroll"), { scaleY: 0.05, opacity: 0, duration: 0.7, ease: "power3.out" }, 0.35)
            .from(q(".scroll li"), { opacity: 0, duration: 0.01, stagger: 0.45 }, 0.9)
            .from(q(".scroll .line-text"), { clipPath: "inset(0 100% 0 0)", duration: 0.55, ease: "steps(14)", stagger: 0.45 }, 0.9)
            .from(q(".scroll li b"), { scale: 0, duration: 0.3, ease: "back.out(3)", stagger: 0.45 }, 1.35)
            .fromTo(q(".p-envelope"), { x: 260, y: -120, rotation: 25, opacity: 0 }, { x: 0, y: 0, rotation: -6, opacity: 1, duration: 1.1, ease: "power2.out" }, 0.4);

          const intro3 = gsap.timeline({ paused: !desktop }) // desktop: driven by the scrubbed master. mobile: played on arrival;
          intro3
            .from(q(".panel-3 .panel-text"), { x: -50, opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
            .from(q(".stage-wheel"), { scale: 0.55, opacity: 0, rotation: -40, duration: 0.9, ease: "back.out(1.5)" }, 0.1)
            .fromTo(q(".stage-wheel .wheel"), { rotation: 0 }, { rotation: 760, duration: 2.4, ease: "power3.out", transformOrigin: "50% 50%" }, 0.2)
            .from(q(".p-santa-stage, .p-snowman"), { y: 130, opacity: 0, duration: 0.7, ease: "back.out(1.6)", stagger: 0.18 }, 0.3)
            .from(q(".p-gift-a, .p-gift-b"), { scale: 0, opacity: 0, transformOrigin: "50% 100%", duration: 0.5, ease: "back.out(2.4)", stagger: 0.12 }, 0.7)
            .fromTo(
              q(".burst i"),
              { x: 0, y: 0, opacity: 1, scale: 0.4, rotation: 0 },
              { x: () => gsap.utils.random(-280, 280), y: () => gsap.utils.random(-230, -50), rotation: () => gsap.utils.random(-540, 540), scale: 1, duration: 0.9, ease: "power2.out", stagger: 0.01 },
              2.1,
            )
            .to(q(".burst i"), { y: "+=320", opacity: 0, duration: 1.1, ease: "power1.in", stagger: 0.01 }, 3);

          if (desktop) {
            /* ---------- desktop: pin the frame and pan across the scenes as you scroll ---------- */
            const master = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: root,
                start: "top top",
                end: "+=4000",
                pin: true,
                pinSpacing: true, // the parent (.page) is display:flex, where GSAP turns spacing off by default
                scrub: 0.7,
                anticipatePin: 1,
                onUpdate: (self) => dots.forEach((d, i) => d.classList.toggle("on", i === (self.progress < 0.25 ? 0 : self.progress < 0.6 ? 1 : 2))),
              },
            });
            // each scene plays, rests for a beat, then the camera pans to the next one
            master.add(intro1, 0); // plays 0 .. ~1.7, rests until 2.6
            master.to(track, { xPercent: -33.3334, duration: 1.2, ease: "power2.inOut" }, 2.6);
            master.add(intro2, 3.8); // plays ~2.3s, rests until 6.9
            master.to(track, { xPercent: -66.6667, duration: 1.2, ease: "power2.inOut" }, 6.9);
            master.add(intro3, 8.1); // the wheel scene, with the confetti finale, then holds
            dots.forEach((d, i) => d.classList.toggle("on", i === 0));
          } else {
            /* ---------- small screens: stacked scenes, each plays once when it arrives ---------- */
            [intro1, intro2, intro3].forEach((tl, i) =>
              ScrollTrigger.create({ trigger: panels[i], start: "top 70%", once: true, onEnter: () => tl.play() }),
            );
          }

          return () => ambient.splice(0).forEach((a) => a.kill());
        },
      );

      return () => mm.revert();
    },
    { scope: wrap },
  );

  return (
    <div className="tour-wrap" ref={wrap}>
      <div style={{ width: "100%" }}>
        <div className="tour-head">
          <h2>How it works</h2>
          <p>Three stops on Santa&apos;s tour.</p>
        </div>
        <div className="scene-frame tour-frame">
          <ol className="tour-track" aria-label="How it works">
            {/* ---- 1 workshop ---- */}
            <li className="panel panel-1">
              <div className="panel-art" aria-hidden="true">
                <svg className="garland" viewBox="0 0 1000 120" preserveAspectRatio="none">
                  <path d="M-10 6Q250 90 500 24T1010 10" stroke="#2a6552" strokeWidth="4" fill="none" />
                  {Array.from({ length: 16 }, (_, i) => {
                    const t = i / 15;
                    // rounded: Math.sin differs in the last digits between server and browser, which breaks hydration
                    const x = Math.round((10 + t * 980) * 10) / 10;
                    const y = Math.round((20 + Math.sin(t * Math.PI * 3) * 20 + 30 * Math.sin(t * Math.PI)) * 10) / 10;
                    return <circle key={i} className="bulb" cx={x} cy={y} r="7" fill={["#f0be4b", "#c8283f", "#fffbf4", "#1f5141"][i % 4]} style={{ animationDelay: `${(i % 5) * 0.3}s` }} />;
                  })}
                </svg>
                <div className="window" />
                <div className="shelf-plank" />
                <Gift className="p p-shelf" tone={3} style={{ right: "26cqw", top: "40cqh", width: "7cqw", minWidth: 34 }} />
                <Gift className="p p-shelf" tone={0} style={{ right: "17cqw", top: "42cqh", width: "6cqw", minWidth: 30 }} />
                <Gift className="p p-shelf" tone={2} style={{ right: "10cqw", top: "41cqh", width: "6.4cqw", minWidth: 32 }} />
                <div className="floor" />
                <div className="belt" />
                {BELT_GIFTS.map((g) => (
                  <div className="belt-gift" key={g.name}>
                    <span className="gift-tag-wrap">
                      <span className="gift-tag">{g.name}</span>
                    </span>
                    <Gift tone={g.tone} />
                  </div>
                ))}
                <Elf className="p p-elf p-elf-a" />
                <Elf className="p p-elf p-elf-b" hat="#c8283f" coat="#c8283f" />
              </div>
              <div className="panel-text">
                <div className="num">1</div>
                <h3>Admin adds the team</h3>
                <p>Create your company space, then add staff one by one or upload a CSV. Only people on your list can sign up.</p>
              </div>
            </li>

            {/* ---- 2 Santa's list ---- */}
            <li className="panel panel-2">
              <div className="panel-art" aria-hidden="true">
                <div className="floor" />
                <Santa className="p p-santa-desk" />
                <div className="desk" />
                <div className="scroll">
                  <h4>Wishlist</h4>
                  <ul>
                    {WISHES.map((w) => (
                      <li key={w}>
                        <b>✓</b>
                        <span className="line-text">{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <svg className="p p-envelope" viewBox="0 0 90 62">
                  <rect x="2" y="6" width="86" height="54" rx="6" fill="#fffbf4" stroke="#e6dccd" strokeWidth="2" />
                  <path d="M4 10l41 28L86 10" stroke="#c8283f" strokeWidth="4" fill="none" strokeLinejoin="round" />
                  <circle cx="45" cy="38" r="7" fill="#c8283f" />
                </svg>
              </div>
              <div className="panel-text">
                <div className="num">2</div>
                <h3>Everyone makes a wishlist</h3>
                <p>Staff sign up with their name and work email, then list a few gifts they would love.</p>
              </div>
            </li>

            {/* ---- 3 the wheel ---- */}
            <li className="panel panel-3">
              <div className="panel-art" aria-hidden="true">
                <div className="stage-floor" />
                <div className="stage-wheel">
                  <Wheel names={NAMES} hub={<span className="hub">🎅</span>} />
                </div>
                <Snowman className="p p-snowman" />
                <Santa className="p p-santa-stage" />
                <Gift className="p p-gift-a" tone={1} />
                <Gift className="p p-gift-b" tone={0} />
                <div className="burst">
                  {BURST.map((i) => (
                    <i key={i} />
                  ))}
                </div>
              </div>
              <div className="panel-text">
                <div className="num">3</div>
                <h3>One spin each</h3>
                <p>The wheel lands on your giftee and shows their wishlist. Nobody else sees it.</p>
                <div className="hero-cta">
                  <Link href="/signup?as=staff" className="btn btn-red btn-sm">
                    Sign up
                  </Link>
                  <Link href="/signup" className="link-btn">
                    Set up for my company
                  </Link>
                </div>
              </div>
            </li>
          </ol>
          <div className="tour-dots" aria-hidden="true">
            <i className="on" />
            <i />
            <i />
          </div>
        </div>
      </div>
    </div>
  );
}
