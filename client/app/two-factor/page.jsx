"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "../../src/components/Navbar";
import { authClient } from "../../lib/auth-client.js";

export default function TwoFactorPage() {
  const router = useRouter();
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  const [code, setCode] = useState("");

  useEffect(() => {
    // Google accounts without 2FA arrive here after OAuth as well. They already
    // have a full session, so send them on without showing a challenge form.
    if (!isSessionPending && session?.user) {
      router.replace("/");
      router.refresh();
    }
  }, [isSessionPending, session?.user, router]);

  if (!isSessionPending && session?.user) return null;
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        : await authClient.twoFactor.verifyTotp({ code: value, trustDevice: false });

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
            disabled={isSubmitting || !code.trim()}
            className="w-full rounded-xl bg-white py-3.5 font-semibold text-black transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Verifying..." : "Verify and continue"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setUseBackupCode((current) => !current);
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
