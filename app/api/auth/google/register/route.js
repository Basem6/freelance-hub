import { NextRequest, NextResponse } from "next/server";
import { proxyAuth } from "../../../../lib/server-auth";

const fail = (message, status) =>
  NextResponse.json({ success: false, message }, { status });

export async function POST(request) {
  if (request.headers.get("origin") !== process.env.APP_ORIGIN) {
    return fail("Forbidden", 403);
  }

  const idToken = request.cookies.get("oauth_pending")?.value;
  if (!idToken) return fail("Google session expired", 401);

  const { role } = (await request.json().catch(() => null)) ?? {};
  if (!["client", "freelancer"].includes(role)) {
    return fail("Invalid role", 400);
  }

  const response = await proxyAuth(
    new NextRequest(request.url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify({ idToken, role }),
    }),
    "/api/auth/google/register"
  );

  if (response.ok) response.cookies.delete("oauth_pending");
  return response;
}