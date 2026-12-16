import { createHash, randomBytes } from "node:crypto";
import { ConvexHttpClient } from "convex/browser";
import { ConvexError } from "convex/values";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "./env";

const ABSOLUTE_S = 14 * 24 * 3600;

export const convexClient = () => new ConvexHttpClient(env().CONVEX_URL, { logger: false });

export const newToken = () => randomBytes(32).toString("base64url");
export const sha256Hex = (v: string) => createHash("sha256").update(v).digest("hex");

const isHttps = () => env().APP_ORIGIN.startsWith("https://");

/** __Host- prefix: Secure, Path=/, no Domain. A subdomain can't plant or overwrite it. */
export const cookieName = () => (isHttps() ? "__Host-ss" : "ss");

const base = () => ({ httpOnly: true, secure: isHttps(), sameSite: "lax" as const });

export function setSession(res: NextResponse, token: string) {
  res.cookies.set(cookieName(), token, { ...base(), path: "/", maxAge: ABSOLUTE_S });
}
export function clearSession(res: NextResponse) {
  res.cookies.set(cookieName(), "", { ...base(), path: "/", maxAge: 0 });
}
export const sessionToken = (req: NextRequest) => {
  const t = req.cookies.get(cookieName())?.value ?? "";
  return t.length > 100 ? "" : t;
};

// ---- CSRF + error mapping ----
/**
 * State-changing requests must come from our own origin and carry JSON (a cross-site HTML form can't
 * send application/json without a CORS preflight, which we never approve). SameSite=Lax is the 3rd layer.
 */
export function csrfBlock(req: NextRequest): NextResponse | null {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return null;
  if (req.headers.get("origin") !== new URL(env().APP_ORIGIN).origin) return json(403, "bad_origin", "Request blocked.");
  const ct = req.headers.get("content-type") ?? "";
  if (req.headers.get("content-length") !== "0" && req.headers.has("content-length") && !ct.startsWith("application/json")) {
    return json(415, "json_only", "Send JSON.");
  }
  return null;
}

export const json = (status: number, error: string, message: string) =>
  NextResponse.json({ error, message }, { status, headers: { "Cache-Control": "no-store" } });

export const ok = (data: unknown) => NextResponse.json(data ?? {}, { headers: { "Cache-Control": "no-store" } });

/** Convex errors carry { status, code, message } (see convex/lib/common.ts). Anything else is a 500. */
export function toResponse(e: unknown): NextResponse {
  if (e instanceof ConvexError && e.data && typeof e.data === "object") {
    const d = e.data as { status?: number; code?: string; message?: string };
    return json(d.status ?? 400, d.code ?? "error", d.message ?? "Something went wrong.");
  }
  const msg = e instanceof Error ? e.message : String(e);
  if (/ArgumentValidationError|Validator error|Object contains extra field/i.test(msg)) return json(400, "invalid_input", "Invalid input.");
  console.error("api error:", msg);
  return json(500, "server_error", "Something went wrong.");
}
