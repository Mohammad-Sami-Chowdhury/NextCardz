import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function redirectTo(request, path) {
  return NextResponse.redirect(new URL(path, request.url));
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const errorCode = searchParams.get("error") || "";
  const prefix = "two_factor_required_";

  if (!errorCode.startsWith(prefix)) {
    return redirectTo(request, "/signin?error=google_signin_failed");
  }

  const challengeId = errorCode.slice(prefix.length);
  if (!challengeId || challengeId.length > 160) {
    return redirectTo(request, "/signin?error=google_signin_failed");
  }

  try {
    // Complete the OAuth 2FA decision on the server before rendering a page.
    // The endpoint validates the signed trust cookie against its server-side
    // record and either issues a session or prepares the normal 2FA challenge.
    const challengeResponse = await fetch(
      new URL("/api/auth/two-factor/oauth-challenge", request.url),
      {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          cookie: request.headers.get("cookie") || "",
        },
        body: JSON.stringify({ challengeId }),
      }
    );

    const result = await challengeResponse.json().catch(() => null);
    if (!challengeResponse.ok || !result?.success) {
      return redirectTo(request, "/signin?error=oauth_challenge_failed");
    }

    const destination = result.trusted ? "/" : "/two-factor?challenge=ready";
    const response = redirectTo(request, destination);

    // Preserve the session cookie for trusted devices, or the pending
    // two-factor cookie when the browser needs to verify a fresh challenge.
    const cookies = challengeResponse.headers.getSetCookie?.() || [];
    for (const cookie of cookies) {
      response.headers.append("set-cookie", cookie);
    }

    return response;
  } catch (error) {
    console.error("OAuth completion error:", error);
    return redirectTo(request, "/signin?error=oauth_challenge_failed");
  }
}
