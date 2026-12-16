import Link from "next/link";
import { Snow, TopBar } from "@/components/ui";
import { Wheel } from "@/components/Wheel";
import { HeroScene } from "@/components/tour/HeroScene";
import { TourScenes } from "@/components/tour/TourScenes";

const demoNames = ["Anjali", "Rahul", "Fathima", "Meera", "Vishnu", "Sneha", "Kiran", "Divya", "Joel", "Nisha"];

export default function Landing() {
  return (
    <>
      <Snow />
      <main className="page">
        <TopBar nav={[
            { href: "/login", label: "Sign in" },
            { href: "/signup", label: "Sign up" },
          ]} />

        <HeroScene>
          <div className="hero-text">
            <span className="kicker">Office gift exchange, sorted</span>
            <h1>
              Spin the wheel.
              <br />
              <em>Keep the secret.</em>
            </h1>
            <p>
              Add your team, everyone creates an account, writes a wishlist and spins once to find who they are
              gifting. No spreadsheets, no paper slips, no peeking.
            </p>
            <div className="hero-cta">
              <Link href="/signup?as=staff" className="btn btn-red">
                Sign up
              </Link>
              <Link href="/signup" className="link-btn">
                Set up for my company
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <Wheel
              names={demoNames}
              idle
              hub={
                <span className="hub" aria-hidden="true">
                  🎅
                </span>
              }
            />
          </div>
        </HeroScene>

        <TourScenes />

        <div className="trust scene-trust">
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
            </svg>
            Passwords stored hashed, never in plain text
          </span>
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </svg>
            Results encrypted, hidden even from admins
          </span>
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Nobody draws themselves
          </span>
        </div>
      </main>
    </>
  );
}
