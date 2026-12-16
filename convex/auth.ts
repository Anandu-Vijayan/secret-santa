import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { ABSOLUTE_MS, fail, userOrgs, type Membership } from "./lib/common";
import { safeEqual } from "./lib/crypto";

/** Only the Next.js server knows SERVER_SECRET, so only it can register users, read hashes or open sessions. */
function checkSecret(secret: string) {
  const expected = process.env.SERVER_SECRET ?? "";
  if (!expected || !safeEqual(secret, expected)) fail(403, "forbidden", "You don't have access to this.");
}

/** Where to send someone after sign-in. First-time staff go to onboarding. */
async function landing(ctx: MutationCtx, intent: "admin" | "staff", orgs: Membership[], orgId: Id<"organizations"> | undefined) {
  if (intent === "admin" && !orgs.some((o) => o.role === "admin")) return "/admin/setup";
  if (orgs.length === 0) return "/login?error=not_invited";
  if (!orgId) return "/choose-company";
  const m = orgs.find((o) => o.orgId === orgId)!;
  // The organiser tab opens the dashboard; "I'm joining" always opens the member pages, even for an admin.
  if (m.role === "admin" && intent === "admin") return "/admin";
  const first = await ctx.db.query("wishes").withIndex("by_member", (q) => q.eq("memberId", m.memberId)).first();
  return first ? "/home" : "/onboarding";
}

const intentArg = v.union(v.literal("admin"), v.literal("staff"));

/** Link invites to the user, open a session, and say where to go next. The raw token never reaches Convex, only its SHA-256. */
async function openSession(ctx: MutationCtx, userId: Id<"users">, email: string, tokenHash: string, intent: "admin" | "staff") {
  const now = Date.now();
  // Attach this user to every company that invited their email.
  const invites = await ctx.db.query("members").withIndex("by_email", (q) => q.eq("email", email)).collect();
  for (const m of invites) if (!m.userId) await ctx.db.patch(m._id, { userId, status: "active" });

  const orgs = await userOrgs(ctx, userId);
  const orgId = orgs.length === 1 ? orgs[0]!.orgId : undefined;
  await ctx.db.insert("sessions", { tokenHash, userId, orgId, expiresAt: now + ABSOLUTE_MS, lastSeen: now });
  return { next: await landing(ctx, intent, orgs, orgId) };
}

const normEmail = (e: string) => e.trim().toLowerCase();

/** Create an account (the password was already hashed by the Next server) and sign it in. */
export const register = mutation({
  args: { secret: v.string(), email: v.string(), name: v.string(), passwordHash: v.string(), tokenHash: v.string(), intent: intentArg },
  handler: async (ctx, a) => {
    checkSecret(a.secret);
    const email = normEmail(a.email);
    const name = a.name.trim().slice(0, 60);
    if (!name) fail(400, "invalid_input", "Name is required.");
    const taken = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).first();
    if (taken) fail(409, "email_taken", "An account with this email already exists. Sign in instead.");
    const userId = await ctx.db.insert("users", { email, name, passwordHash: a.passwordHash, lastLogin: Date.now() });
    return openSession(ctx, userId, email, a.tokenHash, a.intent);
  },
});

/** The stored hash for an email, so the Next server can verify the password. Null when there is no such account. */
export const credential = query({
  args: { secret: v.string(), email: v.string() },
  handler: async (ctx, a) => {
    checkSecret(a.secret);
    const u = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", normEmail(a.email))).first();
    return u?.passwordHash ? { passwordHash: u.passwordHash } : null;
  },
});

/** Open a session for an email whose password the Next server has just verified. */
export const signIn = mutation({
  args: { secret: v.string(), email: v.string(), tokenHash: v.string(), intent: intentArg },
  handler: async (ctx, a) => {
    checkSecret(a.secret);
    const email = normEmail(a.email);
    const u = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).first();
    if (!u) fail(401, "invalid_credentials", "Wrong email or password.");
    await ctx.db.patch(u._id, { lastLogin: Date.now() });
    return openSession(ctx, u._id, email, a.tokenHash, a.intent);
  },
});

export const signOut = mutation({
  args: { secret: v.string(), tokenHash: v.string() },
  handler: async (ctx, a) => {
    checkSecret(a.secret);
    const s = await ctx.db.query("sessions").withIndex("by_hash", (q) => q.eq("tokenHash", a.tokenHash)).unique();
    if (s) await ctx.db.delete(s._id);
    return { ok: true };
  },
});
