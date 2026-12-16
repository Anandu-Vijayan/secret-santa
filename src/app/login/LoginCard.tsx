"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FormError } from "@/components/States";
import { api, ApiError } from "@/lib/api";

type Mode = "staff" | "admin";
type Action = "signin" | "register";

const copy: Record<Mode, { title: string; lead: string }> = {
  staff: {
    title: "Join your team's Secret Santa",
    lead: "Use your name and work email exactly as your organiser entered them. You'll make a wishlist, then spin.",
  },
  admin: {
    title: "Set up Secret Santa for your company",
    lead: "Create an account to set up your company space. You'll add staff on the next screen.",
  },
};

const ERRORS: Record<string, string> = {
  not_invited: "You're signed in, but no company has added this email yet. Ask your organiser to add you, or set up your own company.",
};

export function LoginCard({ initial, action, error }: { initial: Mode; action: Action; error?: string }) {
  const [mode, setMode] = useState<Mode>(initial);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const c = copy[mode];
  const register = action === "register";

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErr(null);
    setBusy(true);
    try {
      const r = await api<{ next: string }>(register ? "/auth/register" : "/auth/login", {
        method: "POST",
        body: {
          email: f.get("email"),
          password: f.get("password"),
          ...(register ? { name: f.get("name") } : {}),
          intent: mode,
        },
      });
      window.location.assign(r.next);
    } catch (e) {
      setErr((e as ApiError).message);
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="seg" role="group" aria-label="I am">
        <button type="button" aria-pressed={mode === "staff"} onClick={() => setMode("staff")}>
          I&apos;m joining
        </button>
        <button type="button" aria-pressed={mode === "admin"} onClick={() => setMode("admin")}>
          I&apos;m the organiser
        </button>
      </div>

      <span className="kicker">🎄 Christmas 2026</span>
      <h1>{c.title}</h1>
      <p className="lead muted">{c.lead}</p>

      {error && ERRORS[error] && (
        <div style={{ marginBottom: 18, textAlign: "left" }}>
          <FormError message={ERRORS[error]} />
          {error === "not_invited" && mode === "staff" && (
            <button type="button" className="btn btn-ghost-ink btn-sm" style={{ marginTop: 10 }} onClick={() => setMode("admin")}>
              Set up your own company
            </button>
          )}
        </div>
      )}

      <form onSubmit={submit} className="form-grid" style={{ textAlign: "left" }}>
        {register && (
          <label className="lbl">
            {mode === "staff" ? "Full name (as on your company's list)" : "Name"}
            <input className="input" name="name" autoComplete="name" required maxLength={60} />
          </label>
        )}
        <label className="lbl">
          Email
          <input className="input" name="email" type="email" autoComplete="email" required maxLength={120} />
        </label>
        <label className="lbl">
          Password
          <input
            className="input"
            name="password"
            type="password"
            autoComplete={register ? "new-password" : "current-password"}
            required
            minLength={register ? 8 : undefined}
            maxLength={128}
          />
        </label>
        {register && <p className="hint">At least 8 characters.</p>}
        <FormError message={err} />
        <button className="btn btn-red" type="submit" disabled={busy}>
          {register ? "Create account" : "Sign in"}
        </button>
      </form>

      <p className="fine">
        {register ? "Already have an account? " : "New here? "}
        <Link className="link-btn" href={`${register ? "/login" : "/signup"}?as=${mode}`}>
          {register ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
}
