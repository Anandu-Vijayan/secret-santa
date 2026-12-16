import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { mutation, query } from "./_generated/server";
import {
  activeEvent,
  audit,
  authM,
  authQ,
  badRequest,
  conflict,
  domainOf,
  domainOk,
  emailOf,
  invalid,
  isEmail,
  isoDate,
  needAdmin,
  needUser,
  normName,
  notFound,
  text,
} from "./lib/common";
import { decrypt, drawMatched, encrypt, shuffle } from "./lib/crypto";

const genderArg = v.union(v.literal("male"), v.literal("female"));

/** CSV cell to a gender: m/male/man or f/female/woman, anything else is "not set". */
function parseGender(s: string | undefined): "male" | "female" | undefined {
  const t = (s ?? "").trim().toLowerCase();
  if (["m", "male", "man"].includes(t)) return "male";
  if (["f", "female", "woman"].includes(t)) return "female";
  return undefined;
}

/** Minimal RFC 4180 CSV parser (quotes, escaped quotes, CRLF). */
function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i]!;
    if (quoted) {
      if (ch === '"' && csv[i + 1] === '"') (field += '"'), i++;
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") row.push(field), (field = "");
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && csv[i + 1] === "\n") i++;
      row.push(field);
      if (row.some((f) => f.trim())) rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f.trim())) rows.push(row);
  return rows;
}

/** Create a company. The signed-in user becomes its admin. */
export const createOrg = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    allowedDomain: v.optional(v.string()),
    event: v.object({ name: v.string(), budget: v.optional(v.string()), exchangeDate: v.optional(v.union(v.string(), v.null())) }),
    gender: v.optional(genderArg), // the organiser takes part in the draw too, so the draw rule needs theirs
  },
  handler: async (ctx, a) => {
    const u = needUser(await authM(ctx, a.token));
    const name = text(a.name, "Company name", 1, 80);
    const domain = a.allowedDomain?.trim() ? domainOf(a.allowedDomain) : undefined;
    const evName = text(a.event.name, "Event name", 1, 80);
    const budget = text(a.event.budget ?? "", "Budget", 0, 20);
    const exchangeDate = a.event.exchangeDate ? isoDate(a.event.exchangeDate) : undefined;

    const mine = await ctx.db.query("organizations").withIndex("by_creator", (q) => q.eq("createdBy", u.userId)).collect();
    if (mine.length >= 3) conflict("org_limit", "You can create up to 3 companies.");

    const orgId = await ctx.db.insert("organizations", { name, allowedDomain: domain, status: "active", createdBy: u.userId });
    const memberId = await ctx.db.insert("members", {
      orgId,
      userId: u.userId,
      email: u.email,
      name: u.name.slice(0, 60),
      department: "",
      gender: a.gender,
      role: "admin",
      status: "active",
    });
    await ctx.db.insert("events", { orgId, name: evName, budget, exchangeDate, status: "draft" });
    await audit(ctx, orgId, memberId, "org.create", { name });
    await ctx.db.patch(u.sessionId, { orgId });
    return { orgId: orgId as string };
  },
});

export const overview = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const a = needAdmin(await authQ(ctx, token));
    const org = await ctx.db.get(a.member.orgId);
    const ev = await activeEvent(ctx, a.member.orgId);
    const members = await ctx.db.query("members").withIndex("by_org", (q) => q.eq("orgId", a.member.orgId)).collect();
    let withWishes = 0;
    for (const m of members) {
      if (await ctx.db.query("wishes").withIndex("by_member", (q) => q.eq("memberId", m._id)).first()) withWishes++;
    }
    let draw = { participants: 0, revealed: 0, late: 0 };
    if (ev) {
      const asg = await ctx.db.query("assignments").withIndex("by_event", (q) => q.eq("eventId", ev._id)).collect();
      const inDraw = new Set(asg.map((x) => x.giverId as string));
      // Signed in after the draw and not part of it yet.
      const late = ev.status === "open" ? members.filter((m) => m.status === "active" && !inDraw.has(m._id)).length : 0;
      draw = { participants: asg.length, revealed: asg.filter((x) => x.revealedAt).length, late };
    }
    return {
      org: { name: org?.name, allowedDomain: org?.allowedDomain ?? null },
      event: ev ? { name: ev.name, budget: ev.budget, exchangeDate: ev.exchangeDate ?? null, status: ev.status, drawnAt: ev.drawnAt ? new Date(ev.drawnAt).toISOString() : null } : null,
      members: { total: members.length, active: members.filter((m) => m.status === "active").length, withWishes },
      draw,
    };
  },
});

/** Admins see who has spun, never who they got. */
export const members = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const a = needAdmin(await authQ(ctx, token));
    const ev = await activeEvent(ctx, a.member.orgId);
    const asg = ev ? await ctx.db.query("assignments").withIndex("by_event", (q) => q.eq("eventId", ev._id)).collect() : [];
    const byGiver = new Map(asg.map((x) => [x.giverId as string, x]));
    const rows = await ctx.db.query("members").withIndex("by_org", (q) => q.eq("orgId", a.member.orgId)).collect();
    rows.sort((x, y) => y._creationTime - x._creationTime);
    const out = [];
    for (const m of rows) {
      const wishCount = (await ctx.db.query("wishes").withIndex("by_member", (q) => q.eq("memberId", m._id)).collect()).length;
      const x = byGiver.get(m._id);
      out.push({
        id: m._id as string,
        name: m.name,
        email: m.email,
        department: m.department,
        gender: m.gender ?? null,
        role: m.role,
        status: m.status,
        wishCount,
        inDraw: !!x,
        hasSpun: !!x?.revealedAt,
      });
    }
    return { members: out };
  },
});

export const addMember = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    email: v.string(),
    department: v.optional(v.string()),
    gender: v.optional(genderArg),
    allowSameName: v.optional(v.boolean()), // organiser confirmed that a second person really has the same name
  },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    const name = text(a.name, "Name", 1, 60);
    const email = emailOf(a.email);
    const department = text(a.department ?? "", "Department", 0, 40);
    const org = await ctx.db.get(adm.member.orgId);
    if (!domainOk(email, org?.allowedDomain)) badRequest("wrong_domain", "That email isn't on your company domain.");
    const all = await ctx.db.query("members").withIndex("by_org", (q) => q.eq("orgId", adm.member.orgId)).collect();
    if (all.some((m) => m.email === email)) conflict("duplicate", "That email is already on the list.");
    const same = all.find((m) => normName(m.name) === normName(name));
    if (same && !a.allowSameName) conflict("same_name", `Someone named "${same.name}" (${same.email}) is already on the list. Is this a different person?`);
    // Nobody is linked here. A person is linked when they sign up or sign in with this exact name AND email.
    const id = await ctx.db.insert("members", { orgId: adm.member.orgId, email, name, department, role: "staff", status: "invited", gender: a.gender });
    await audit(ctx, adm.member.orgId, adm.member.memberId, "member.add", { email });
    return { id: id as string };
  },
});

/**
 * Fix a mistyped email on someone who hasn't signed in yet. Once a person has signed in, their account is
 * linked to the old email, so changing it would orphan the link: remove and re-add them instead.
 */
export const updateMemberEmail = mutation({
  args: { token: v.string(), id: v.string(), email: v.string() },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    const id = ctx.db.normalizeId("members", a.id);
    const m = id ? await ctx.db.get(id) : null;
    if (!id || !m || m.orgId !== adm.member.orgId) notFound(); // never touch another company's member
    if (m!.role === "admin" || m!.status !== "invited" || m!.userId) {
      conflict("already_signed_in", "This person has already signed in, so their email can't be changed. Remove them and add them again.");
    }
    const email = emailOf(a.email);
    if (email === m!.email) return { ok: true };
    const org = await ctx.db.get(adm.member.orgId);
    if (!domainOk(email, org?.allowedDomain)) badRequest("wrong_domain", "That email isn't on your company domain.");
    const dup = await ctx.db.query("members").withIndex("by_org_email", (q) => q.eq("orgId", adm.member.orgId).eq("email", email)).first();
    if (dup) conflict("duplicate", "That email is already on the list.");
    await ctx.db.patch(id!, { email });
    await audit(ctx, adm.member.orgId, adm.member.memberId, "member.email_update", { id: a.id, from: m!.email, to: email });
    return { ok: true };
  },
});

export const importMembers = mutation({
  args: { token: v.string(), csv: v.string(), dryRun: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    if (a.csv.length > 1_000_000) invalid("That file is too large.");
    const dryRun = a.dryRun ?? true;
    let rows = parseCsv(a.csv);
    if (rows[0] && /email/i.test(rows[0].join(","))) rows = rows.slice(1); // header
    if (rows.length > 1000) badRequest("too_many_rows", "Up to 1,000 rows per import.");

    const org = await ctx.db.get(adm.member.orgId);
    const existing = await ctx.db.query("members").withIndex("by_org", (q) => q.eq("orgId", adm.member.orgId)).collect();
    const seen = new Set(existing.map((e) => e.email.toLowerCase()));
    const names = new Map(existing.map((e) => [normName(e.name), e.email] as const));
    const warnings: { row: number; reason: string }[] = [];
    const valid: { name: string; email: string; department: string; gender?: "male" | "female" }[] = [];
    const skipped: { row: number; reason: string }[] = [];
    rows.forEach((r, i) => {
      const name = (r[0] ?? "").trim();
      const email = (r[1] ?? "").trim().toLowerCase();
      const department = (r[2] ?? "").trim();
      const gender = parseGender(r[3]);
      if (!name || name.length > 60 || department.length > 40 || !isEmail(email)) return skipped.push({ row: i + 1, reason: "Missing name or invalid email" });
      if (!domainOk(email, org?.allowedDomain)) return skipped.push({ row: i + 1, reason: "Not on company domain" });
      if (seen.has(email)) return skipped.push({ row: i + 1, reason: existing.some((e) => e.email === email) ? "Already on the list" : "Duplicate email in this file" });
      seen.add(email);
      const dupe = names.get(normName(name));
      if (dupe) warnings.push({ row: i + 1, reason: `Same name as ${dupe}. Added anyway, check it is a different person.` });
      names.set(normName(name), email);
      valid.push({ name, email, department, gender });
    });
    if (!dryRun) {
      for (const m of valid) await ctx.db.insert("members", { orgId: adm.member.orgId, ...m, role: "staff", status: "invited" });
      await audit(ctx, adm.member.orgId, adm.member.memberId, "member.import", { count: valid.length });
    }
    return { dryRun, toAdd: valid.length, preview: valid.slice(0, 20), skipped, warnings };
  },
});

/**
 * Undo a wrong claim. If someone signed up as a listed person who isn't them (names and emails are not secret),
 * the organiser releases the seat: it goes back to "not signed in" and the real person can sign up with their name and email.
 * The account that held it keeps existing but belongs to no company. A seat that already spun keeps its pairing.
 */
export const releaseMember = mutation({
  args: { token: v.string(), id: v.string() },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    const id = ctx.db.normalizeId("members", a.id);
    const m = id ? await ctx.db.get(id) : null;
    if (!id || !m || m.orgId !== adm.member.orgId) notFound(); // never touch another company's member
    if (m!.role === "admin") badRequest("self", "You can't release an organiser.");
    if (!m!.userId) conflict("not_claimed", "Nobody has signed up as this person yet.");
    const userId = m!.userId!;
    for (const s of await ctx.db.query("sessions").withIndex("by_user", (q) => q.eq("userId", userId)).collect()) {
      if (s.orgId === adm.member.orgId) await ctx.db.delete(s._id); // sign them out of this company
    }
    const ev = await activeEvent(ctx, adm.member.orgId);
    const asg = ev ? await ctx.db.query("assignments").withIndex("by_event_giver", (q) => q.eq("eventId", ev._id).eq("giverId", id!)).first() : null;
    await ctx.db.patch(id!, { userId: undefined, status: "invited" });
    await audit(ctx, adm.member.orgId, adm.member.memberId, "member.release", { id: a.id });
    return { ok: true, hadSpun: !!asg?.revealedAt };
  },
});

/** Set who someone can be matched with. Takes effect at the next draw; an existing draw is not changed. */
export const setGender = mutation({
  args: { token: v.string(), id: v.string(), gender: genderArg },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    const id = ctx.db.normalizeId("members", a.id);
    const m = id ? await ctx.db.get(id) : null;
    if (!id || !m || m.orgId !== adm.member.orgId) notFound(); // never touch another company's member
    await ctx.db.patch(id!, { gender: a.gender });
    await audit(ctx, adm.member.orgId, adm.member.memberId, "member.gender", { id: a.id });
    return { ok: true };
  },
});

export const removeMember = mutation({
  args: { token: v.string(), id: v.string() },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    if (a.id === adm.member.memberId) badRequest("self", "You can't remove yourself.");
    const id = ctx.db.normalizeId("members", a.id);
    const m = id ? await ctx.db.get(id) : null;
    if (!id || !m || m.orgId !== adm.member.orgId) notFound(); // never touch another company's member
    const ev = await activeEvent(ctx, adm.member.orgId);
    if (ev?.status === "open") {
      const inDraw = await ctx.db.query("assignments").withIndex("by_event_giver", (q) => q.eq("eventId", ev._id).eq("giverId", id!)).first();
      if (inDraw) conflict("in_draw", "This person is in the current draw. Redraw first, or wait until the event closes.");
    }
    for (const w of await ctx.db.query("wishes").withIndex("by_member", (q) => q.eq("memberId", id!)).collect()) await ctx.db.delete(w._id);
    await ctx.db.delete(id!);
    await audit(ctx, adm.member.orgId, adm.member.memberId, "member.remove", { id: a.id });
    return { ok: true };
  },
});

export const updateEvent = mutation({
  args: {
    token: v.string(),
    name: v.optional(v.string()),
    budget: v.optional(v.string()),
    exchangeDate: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (ctx, a) => {
    const adm = needAdmin(await authM(ctx, a.token));
    const ev = await activeEvent(ctx, adm.member.orgId);
    if (!ev) notFound();
    const patch: { name?: string; budget?: string; exchangeDate?: string | undefined } = {};
    if (a.name !== undefined) patch.name = text(a.name, "Event name", 1, 80);
    if (a.budget !== undefined) patch.budget = text(a.budget, "Budget", 0, 20);
    if (a.exchangeDate !== undefined) patch.exchangeDate = a.exchangeDate ? isoDate(a.exchangeDate) : undefined; // undefined clears the field
    await ctx.db.patch(ev!._id, patch);
    await audit(ctx, adm.member.orgId, adm.member.memberId, "event.update", { name: a.name, budget: a.budget, exchangeDate: a.exchangeDate });
    return { ok: true };
  },
});

/**
 * Draw names among everyone who has signed in. Allowed again (a redraw) only while
 * nobody has spun yet, so nobody's revealed result ever changes.
 */
export const draw = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const adm = needAdmin(await authM(ctx, token));
    const ev = await activeEvent(ctx, adm.member.orgId);
    if (!ev) notFound();
    const old = await ctx.db.query("assignments").withIndex("by_event", (q) => q.eq("eventId", ev!._id)).collect();
    if (old.some((x) => x.revealedAt)) conflict("already_spun", "Someone has already spun, so the draw is locked.");

    const people = (await ctx.db.query("members").withIndex("by_org", (q) => q.eq("orgId", adm.member.orgId)).collect()).filter(
      (m) => m.status === "active",
    );
    if (people.length < 3) conflict("too_few", "At least 3 people need to have signed in before the draw.");
    const unset = people.filter((p) => !p.gender);
    if (unset.length) {
      const names = unset.slice(0, 5).map((p) => p.name).join(", ") + (unset.length > 5 ? ", ..." : "");
      conflict("gender_missing", `Set male or female on the Staff page for: ${names}.`);
    }
    const pairs = drawMatched(people.map((p) => ({ id: p._id as string, gender: p.gender! })));
    if (!pairs) return conflict("too_many_men", "Men are only matched with women, so there must be at least as many women as men. Check the settings on the Staff page.");

    for (const x of old) await ctx.db.delete(x._id);
    for (const [giver, giftee] of pairs) {
      await ctx.db.insert("assignments", {
        eventId: ev!._id,
        orgId: adm.member.orgId,
        giverId: giver as Id<"members">,
        gifteeEnc: await encrypt(giftee, `${ev!._id}:${giver}`),
      });
    }
    await ctx.db.patch(ev!._id, { status: "open", drawnAt: Date.now() });
    await audit(ctx, adm.member.orgId, adm.member.memberId, "event.draw", { participants: pairs.length, redraw: ev!.status === "open" });
    return { participants: pairs.length };
  },
});

/**
 * Add people who signed in after the draw, without changing anything anyone has already seen.
 *
 * For each newcomer L we pick a giver G who has NOT spun yet, with giftee X, and re-point G -> L and L -> X.
 * Everyone still gives to exactly one person and receives from exactly one, and only unrevealed results move.
 * The men-to-women rule is checked on both new links. If every candidate has already spun there is no safe slot,
 * and we say so instead of changing a revealed result. All-or-nothing: one failure rolls the whole call back.
 */
export const drawLate = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const adm = needAdmin(await authM(ctx, token));
    const ev = await activeEvent(ctx, adm.member.orgId);
    if (!ev || ev.status !== "open") conflict("not_open", "Draw the names first. Late joiners are added after the draw.");
    const asg = await ctx.db.query("assignments").withIndex("by_event", (q) => q.eq("eventId", ev!._id)).collect();
    const members = await ctx.db.query("members").withIndex("by_org", (q) => q.eq("orgId", adm.member.orgId)).collect();
    const byId = new Map(members.map((m) => [m._id as string, m]));
    const inDraw = new Set(asg.map((x) => x.giverId as string));
    const late = members.filter((m) => m.status === "active" && !inDraw.has(m._id));
    if (late.length === 0) conflict("nobody_late", "Everyone who has signed in is already in the draw.");
    const unset = late.filter((m) => !m.gender);
    if (unset.length) conflict("gender_missing", `Set male or female on the Staff page for: ${unset.map((p) => p.name).join(", ")}.`);

    // Working copy of the links that can still move (unrevealed). doc is unset for people added in this call.
    type Link = { giver: string; giftee: string; doc?: Id<"assignments">; changed: boolean };
    const links: Link[] = [];
    for (const x of asg) {
      if (x.revealedAt) continue;
      links.push({ giver: x.giverId, giftee: await decrypt(x.gifteeEnc, `${ev!._id}:${x.giverId}`), doc: x._id, changed: false });
    }

    for (const l of shuffle(late)) {
      const lg = l.gender!;
      const fits = links.filter((k) => {
        const g = byId.get(k.giver);
        const x = byId.get(k.giftee);
        if (!g || !x || k.giver === l._id || k.giftee === l._id) return false;
        if (g.gender === "male" && lg !== "female") return false; // G -> L
        if (lg === "male" && x.gender !== "female") return false; // L -> X
        return true;
      });
      const pick = shuffle(fits)[0];
      if (!pick) {
        conflict("no_slot", `There is no safe way to add ${l.name}: everyone they could be matched with has already spun, and spun results never change.`);
      }
      links.push({ giver: l._id, giftee: pick!.giftee, changed: true }); // L -> X
      pick!.giftee = l._id; // G -> L
      pick!.changed = true;
    }

    for (const k of links) {
      if (!k.changed) continue;
      const gifteeEnc = await encrypt(k.giftee, `${ev!._id}:${k.giver}`);
      if (k.doc) await ctx.db.patch(k.doc, { gifteeEnc });
      else await ctx.db.insert("assignments", { eventId: ev!._id, orgId: adm.member.orgId, giverId: k.giver as Id<"members">, gifteeEnc });
    }
    await audit(ctx, adm.member.orgId, adm.member.memberId, "event.draw_late", { added: late.length });
    return { added: late.length };
  },
});
