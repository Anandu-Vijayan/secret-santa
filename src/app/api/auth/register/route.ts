import { NextResponse, type NextRequest } from "next/server";
import { api } from "@/server/api";
import { env } from "@/server/env";
import { hashPassword, PASSWORD_MAX, PASSWORD_MIN } from "@/server/password";
import { clientIp, convexClient, csrfBlock, json, newToken, setSession, sha256Hex, throttle, toResponse } from "@/server/session";

// Create an account with email + password, then sign it in.
export async function POST(req: NextRequest) {
  const blocked = csrfBlock(req);
  if (blocked) return blocked;

  const b = (await req.json().catch(() => null)) as { email?: unknown; name?: unknown; password?: unknown; intent?: unknown } | null;
  const email = typeof b?.email === "string" ? b.email.trim() : "";
  const name = typeof b?.name === "string" ? b.name.trim() : "";
  const password = typeof b?.password === "string" ? b.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) return json(400, "invalid_input", "Enter a valid email address.");
  if (!name || name.length > 60) return json(400, "invalid_input", "Name is required (60 characters max).");
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX)
    return json(400, "invalid_input", `Password must be ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`);

  const c = convexClient();
  const token = newToken();
  try {
    // Also guards invite-code guessing: 10 tries per email and 150 per IP per 15 minutes.
    const limited = await throttle(c, [
      { scope: "register:email", value: email, limit: 10 },
      { scope: "register:ip", value: clientIp(req), limit: 150 },
    ]);
    if (limited) return limited;
    const { next } = await c.mutation(api.auth.register, {
      secret: env().CONVEX_SERVER_SECRET,
      email,
      name,
      passwordHash: await hashPassword(password),
      tokenHash: sha256Hex(token),
      intent: b?.intent === "admin" ? "admin" : "staff",
    });
    const res = NextResponse.json({ next }, { headers: { "Cache-Control": "no-store" } });
    setSession(res, token);
    return res;
  } catch (e) {
    return toResponse(e);
  }
}
