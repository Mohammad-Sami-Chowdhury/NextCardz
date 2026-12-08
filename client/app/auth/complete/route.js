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
    // Forward the app's own origin: this is a server-to-server request, so
    // the browser's cross-site OAuth navigation does not provide a usable
    // Origin header for Better Auth's CSRF/origin validation.
    const appOrigin = new URL(request.url).origin;
    const challengeResponse = await fetch(
      new URL("/api/auth/two-factor/oauth-challenge", request.url),
      {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Origin: appOrigin,
          Referer: new URL("/signin", appOrigin).toString(),
          cookie: request.headers.get("cookie") || "",
        },
        body: JSON.stringify({ challengeId }),
      }
    );

    const responseText = await challengeResponse.text();
    let result = null;
    try {
      result = responseText ? JSON.parse(responseText) : null;
    } catch {
      result = null;
    }

    if (!challengeResponse.ok || !result?.success) {
      // Keep the browser-facing error generic; the server log contains only
      // the HTTP status and a short response excerpt for local diagnosis.
      console.error("OAuth challenge endpoint rejected completion:", {
        status: challengeResponse.status,
        response: responseText.slice(0, 500),
      });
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
