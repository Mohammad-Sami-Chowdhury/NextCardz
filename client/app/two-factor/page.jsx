"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "../../src/components/Navbar";
import { authClient } from "../../lib/auth-client.js";

export default function TwoFactorPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const [code, setCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [trustDevice, setTrustDevice] = useState(false);
  const [oauthChallengeReady, setOAuthChallengeReady] = useState(false);
  const [oauthChallengeError, setOAuthChallengeError] = useState("");
  const challengeActivationStarted = useRef(false);

  useEffect(() => {
    const errorCode = new URLSearchParams(window.location.search).get("error");
    const prefix = "two_factor_required_";

    if (errorCode?.startsWith(prefix)) {
      if (challengeActivationStarted.current) return;
      challengeActivationStarted.current = true;
      const challengeId = errorCode.slice(prefix.length);
      setOAuthChallengeReady(false);

      fetch("/api/auth/two-factor/oauth-challenge", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId }),
      })
        .then(async (response) => {
          const result = await response.json();
          if (!response.ok || !result?.success) {
            throw new Error(result?.message || "This sign-in challenge has expired.");
          }
          window.history.replaceState({}, "", "/two-factor");
          if (result.trusted) {
            toast.success("Trusted device recognized. Sign-in complete.");
            // The custom OAuth endpoint has just issued the session cookie.
            // Use a document navigation so the destination loads with the
            // newly-set cookie instead of stale client-side session state.
            window.location.replace("/");
            return;
          }
          setOAuthChallengeReady(true);
        })
        .catch((error) => {
          setOAuthChallengeError(error.message || "Unable to start two-factor verification.");
          toast.error(error.message || "Unable to start two-factor verification.");
        });
      return;
    }

    if (errorCode) {
      toast.error("Google sign-in could not be completed. Please try again.");
      router.replace("/signin");
      return;
    }

    setOAuthChallengeReady(true);

    if (!isSessionPending && session?.user) {
      router.replace("/");
      router.refresh();
    }
  }, [isSessionPending, session?.user, router]);

  if (!isSessionPending && session?.user) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const value = code.trim();
    if (!value) {
      toast.error("Enter your verification code.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = useBackupCode
        ? await authClient.twoFactor.verifyBackupCode({ code: value })
        : await authClient.twoFactor.verifyTotp({ code: value, trustDevice });

      if (result.error) {
        toast.error(result.error.message || "Verification failed.");
        return;
      }

      toast.success("Two-factor verification successful.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Two-factor verification error:", error);
      toast.error("Unable to verify this code. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4 py-24">
      <Navbar />
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-7 sm:p-9 shadow-2xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
          <svg viewBox="0 0 24 24" className="h-8 w-8 text-gray-200" fill="none" stroke="currentColor" strokeWidth="1.7">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
          </svg>
        </div>
        <h1 className="text-center text-3xl font-bold">Two-factor verification</h1>
        <p className="mt-3 text-center text-sm leading-6 text-gray-400">
          Enter the code from your authenticator app to finish signing in, or use one of your backup codes.
        </p>
        {oauthChallengeError ? (
          <p role="alert" className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {oauthChallengeError} Please return to sign in and try again.
          </p>
        ) : null}
        {!useBackupCode ? (
          <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left">
            <input
              type="checkbox"
              checked={trustDevice}
              onChange={(event) => setTrustDevice(event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#c4e99a]"
            />
            <span>
              <span className="block text-sm font-medium text-white">Trust this device</span>
              <span className="mt-1 block text-xs leading-5 text-gray-400">
                Skip the 2FA prompt on this browser for 30 days. Leave unchecked on shared devices.
              </span>
            </span>
          </label>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block text-sm font-medium text-gray-300" htmlFor="two-factor-code">
            {useBackupCode ? "Backup code" : "Authenticator code"}
          </label>
          <input
            id="two-factor-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={useBackupCode ? 32 : 6}
            placeholder={useBackupCode ? "Enter a backup code" : "000000"}
            className="w-full rounded-xl border border-gray-700 bg-black/50 px-4 py-4 text-center text-xl tracking-[0.3em] text-white outline-none focus:border-gray-400"
            required
          />
          <button
            type="submit"
            disabled={isSubmitting || !code.trim() || !oauthChallengeReady}
            className="w-full rounded-xl bg-white py-3.5 font-semibold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {!oauthChallengeReady ? "Preparing secure challenge..." : isSubmitting ? "Verifying..." : "Verify and continue"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setUseBackupCode((current) => !current);
            setTrustDevice(false);
            setCode("");
          }}
          className="mt-5 w-full text-sm text-gray-400 underline underline-offset-4 hover:text-white"
        >
          {useBackupCode ? "Use authenticator code instead" : "Use a backup code"}
        </button>
      </section>
    </main>
  );
}
