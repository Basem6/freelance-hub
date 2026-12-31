import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export async function GET() {
const state = randomBytes(32).toString("base64url");

const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: `${process.env.APP_ORIGIN}/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
});

const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`
);

response.cookies.set("oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 10 * 60,
});

return response;
}