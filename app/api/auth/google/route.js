import { NextRequest, NextResponse } from "next/server";
import { proxyAuth } from "../../../lib/server-auth"

const fail = (message, status) =>
  NextResponse.json({ success: false, message }, { status });

export async function POST(request) {
  if (request.headers.get("origin") !== process.env.APP_ORIGIN) {
    return fail("Forbidden", 403);
  }

  const { code, state } = (await request.json().catch(() => null)) ?? {};
  const expected = request.cookies.get("oauth_state")?.value;

  if (!expected || state !== expected) return fail("Invalid OAuth state", 403);
  if (typeof code !== "string" || !code) return fail("Missing code", 400);

  // 1) code → id_token
  let idToken;
  try {
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: `${process.env.APP_ORIGIN}/callback`,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return fail("Google sign-in failed", 401);
    idToken = (await res.json()).id_token;
  } catch {
    return fail("Google is unavailable", 502);
  }
  if (!idToken) return fail("Google sign-in failed", 401);

  // 2) idToken → Express
  const response = await proxyAuth(
    new NextRequest(request.url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify({ idToken }),
    }),
    "/api/auth/google" // عدل لمسار Express الحقيقي
  );

  // 3) مستخدم جديد: احفظ الـ idToken لحد ما يختار الـ role
  const data = await response.clone().json().catch(() => null);
  if (data?.isNewUser) {
    response.cookies.set("oauth_pending", idToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 10 * 60,
    });
  }

  response.cookies.delete("oauth_state");
  return response;
}