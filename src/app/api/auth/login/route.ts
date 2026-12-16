import { NextResponse, type NextRequest } from "next/server";
import { api } from "@/server/api";
import { env } from "@/server/env";
import { PASSWORD_MAX, verifyPassword } from "@/server/password";
import { convexClient, csrfBlock, json, newToken, setSession, sha256Hex, toResponse } from "@/server/session";

// Sign in with email + password. One generic error for "no such account" and "wrong password".
export async function POST(req: NextRequest) {
  const blocked = csrfBlock(req);
  if (blocked) return blocked;

  const b = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown; intent?: unknown } | null;
  const email = typeof b?.email === "string" ? b.email.trim() : "";
  const password = typeof b?.password === "string" ? b.password : "";
  if (!email || email.length > 120 || !password || password.length > PASSWORD_MAX) return json(400, "invalid_input", "Enter your email and password.");

  const c = convexClient();
  const secret = env().CONVEX_SERVER_SECRET;
  try {
    const cred = await c.query(api.auth.credential, { secret, email });
    if (!(await verifyPassword(password, cred?.passwordHash ?? null))) return json(401, "invalid_credentials", "Wrong email or password.");

    const token = newToken();
    const { next } = await c.mutation(api.auth.signIn, {
      secret,
      email,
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
