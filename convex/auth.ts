import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { ABSOLUTE_MS, fail, normName, userOrgs, type Membership } from "./lib/common";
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

const NOT_LISTED = () =>
  fail(403, "not_on_list", "We couldn't find you on your company's employee list. Use your name and work email exactly as your organiser entered them.");

/** Unclaimed seats on a company's employee list that match this email AND this name. Both must match. */
async function listedSeats(ctx: MutationCtx, email: string, name: string) {
  const want = normName(name);
  if (!want) return [];
  const rows = await ctx.db.query("members").withIndex("by_email", (q) => q.eq("email", email)).collect();
  return rows.filter((m) => !m.userId && normName(m.name) === want);
}

/** Link the account to the listed seat(s) it matches. One seat belongs to one account, once. */
async function claimSeats(ctx: MutationCtx, userId: Id<"users">, seats: { _id: Id<"members"> }[]) {
  for (const m of seats) await ctx.db.patch(m._id, { userId, status: "active" });
}

/** Open a session and say where to go next. The raw token never reaches Convex, only its SHA-256. */
async function openSession(ctx: MutationCtx, userId: Id<"users">, tokenHash: string, intent: "admin" | "staff") {
  const now = Date.now();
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
    const typed = a.name.trim().slice(0, 60);
    if (!typed) fail(400, "invalid_input", "Name is required.");
    // Joining staff must be on a company's employee list (name AND email) before any account exists. No match, no account.
    const seats = await listedSeats(ctx, email, typed);
    if (a.intent === "staff" && seats.length === 0) {
      // Say "sign in" only when this exact person is already listed and claimed, so a stranger learns nothing new.
      const claimed = (await ctx.db.query("members").withIndex("by_email", (q) => q.eq("email", email)).collect()).some(
        (m) => m.userId && normName(m.name) === normName(typed),
      );
      if (claimed) fail(409, "email_taken", "You already have an account. Sign in instead.");
      NOT_LISTED();
    }
    const name = seats[0]?.name ?? typed; // use the name on the list, so the app shows one name for you
    const taken = await ctx.db.query("users").withIndex("by_email", (q) => q.eq("email", email)).first();
    let userId: Id<"users">;
    if (taken) {
      // An account that belongs to no company can't be told apart from someone squatting on a listed email
      // (nothing here verifies mailboxes). A listed person (name + email match) takes it over: new password, old
      // sessions ended. Accounts that already belong to a company are never touched.
      if (seats.length === 0 || (await userOrgs(ctx, taken._id)).length > 0) {
        fail(409, "email_taken", "An account with this email already exists. Sign in instead.");
      }
      userId = taken._id;
      await ctx.db.patch(userId, { name, passwordHash: a.passwordHash, lastLogin: Date.now() });
      for (const s of await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", userId)).collect()) await ctx.db.delete(s._id);
    } else {
      userId = await ctx.db.insert("users", { email, name, passwordHash: a.passwordHash, lastLogin: Date.now() });
    }
    await claimSeats(ctx, userId, seats);
    return openSession(ctx, userId, a.tokenHash, a.intent);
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
    // An existing account joins another company when its name and email are on that company's list.
    await claimSeats(ctx, u._id, await listedSeats(ctx, email, u.name));
    return openSession(ctx, u._id, a.tokenHash, a.intent);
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

/**
 * Count one attempt against `key` (already a hash). Returns whether it is still within `limit` for the current window.
 * Counts attempts, not failures: the caller clears the key after a success.
 */
export const hit = mutation({
  args: { secret: v.string(), key: v.string(), limit: v.number(), windowMs: v.number() },
  handler: async (ctx, a) => {
    checkSecret(a.secret);
    const now = Date.now();
    const row = await ctx.db.query("attempts").withIndex("by_key", (q) => q.eq("key", a.key)).unique();
    if (!row || row.resetAt <= now) {
      if (row) await ctx.db.patch(row._id, { count: 1, resetAt: now + a.windowMs });
      else await ctx.db.insert("attempts", { key: a.key, count: 1, resetAt: now + a.windowMs });
      return { allowed: true, retryAfterS: 0 };
    }
    await ctx.db.patch(row._id, { count: row.count + 1 });
    return { allowed: row.count + 1 <= a.limit, retryAfterS: Math.ceil((row.resetAt - now) / 1000) };
  },
});

export const clearHits = mutation({
  args: { secret: v.string(), key: v.string() },
  handler: async (ctx, a) => {
    checkSecret(a.secret);
    const row = await ctx.db.query("attempts").withIndex("by_key", (q) => q.eq("key", a.key)).unique();
    if (row) await ctx.db.delete(row._id);
    return { ok: true };
  },
});
