import Link from "next/link";
import { initials } from "@/lib/format";
import { SignOutButton } from "./SignOutButton";

/** Deterministic snowflakes so server and client render the same markup. */
export function Snow({ count = 36 }: { count?: number }) {
  const flakes = Array.from({ length: count }, (_, i) => {
    const r = (n: number) => ((i * 9301 + n * 49297) % 233280) / 233280;
    return {
      left: `${(r(1) * 100).toFixed(2)}%`,
      ["--s" as string]: `${(3 + r(2) * 6).toFixed(1)}px`,
      ["--o" as string]: (0.25 + r(3) * 0.55).toFixed(2),
      ["--d" as string]: `${(10 + r(4) * 14).toFixed(1)}s`,
      ["--delay" as string]: `${(-r(5) * 24).toFixed(1)}s`,
      ["--drift" as string]: `${(-40 + r(6) * 80).toFixed(0)}px`,
    };
  });
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
}

export function GiftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

export function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark">
        <GiftIcon />
      </span>
      Secret Santa
    </Link>
  );
}

type NavItem = { href: string; label: string; current?: boolean; hideSm?: boolean };

export function TopBar({ nav = [], user, canSignOut }: { nav?: NavItem[]; user?: string; canSignOut?: boolean }) {
  return (
    <header className="topbar">
      <Brand />
      <nav className="nav" aria-label="Main">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={n.current ? "page" : undefined} className={n.hideSm ? "hide-sm" : undefined}>
            {n.label}
          </Link>
        ))}
        {user && (
          <span className="avatar" title={user} aria-label={`Signed in as ${user}`}>
            {initials(user)}
          </span>
        )}
        {(user || canSignOut) && <SignOutButton />}
      </nav>
    </header>
  );
}

export function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}
