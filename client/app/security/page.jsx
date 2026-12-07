"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import Navbar from "../../src/components/Navbar";
import { authClient } from "../../lib/auth-client.js";

export default function SecurityPage() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [totpURI, setTotpURI] = useState("");
  const [backupCodes, setBackupCodes] = useState([]);
  const [isBusy, setIsBusy] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);

  const totpSecret = useMemo(() => {
    if (!totpURI) return "";
    try {
      return new URL(totpURI).searchParams.get("secret") || "";
    } catch {
      return "";
    }
  }, [totpURI]);

  const hasSession = Boolean(session?.user);
  const sessionUserId = session?.user?.id;
  const enabled = Boolean(session?.user?.twoFactorEnabled);

  const loadSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const { data, error } = await authClient.listSessions();
      if (error) {
        toast.error(error.message || "Unable to load active sessions.");
        return;
      }
      setSessions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Session list error:", error);
      toast.error("Unable to load active sessions.");
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasSession) loadSessions();
    else if (!isPending) setSessionsLoading(false);
  }, [hasSession, sessionUserId, isPending, loadSessions]);

  const handleRevokeSession = async (token) => {
    setIsBusy(true);
    try {
      const { error } = await authClient.revokeSession({ token });
      if (error) {
        toast.error(error.message || "Unable to revoke this session.");
        return;
      }
      toast.success("Session revoked.");
      await loadSessions();
      await refetch();
    } catch (error) {
      console.error(error);
      toast.error("Unable to revoke this session.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleRevokeOtherSessions = async () => {
    setIsBusy(true);
    try {
      const { error } = await authClient.revokeOtherSessions();
      if (error) {
        toast.error(error.message || "Unable to revoke other sessions.");
        return;
      }
      toast.success("Other sessions signed out.");
      await loadSessions();
    } catch (error) {
      console.error(error);
      toast.error("Unable to revoke other sessions.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleEnable = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    try {
      const payload = {
        method: "totp",
        issuer: "NextCardz",
        ...(password ? { password } : {}),
      };
      const { data, error } = await authClient.twoFactor.enable(payload);
      if (error) {
        toast.error(error.message || "Could not start two-factor setup.");
        return;
      }
      setTotpURI(data?.totpURI || "");
      setBackupCodes(data?.backupCodes || []);
      setCode("");
      toast.success("Scan or enter the authenticator secret, then verify the code.");
    } catch (error) {
      console.error(error);
      toast.error("Unable to start two-factor setup.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    try {
      const { error } = await authClient.twoFactor.verifyTotp({ code: code.trim() });
      if (error) {
        toast.error(error.message || "That authenticator code was not accepted.");
        return;
      }
      await refetch();
      toast.success("Two-factor authentication is now enabled.");
      setTotpURI("");
      setCode("");
      setPassword("");
    } catch (error) {
      console.error(error);
      toast.error("Unable to verify the authenticator code.");
    } finally {
      setIsBusy(false);
    }
  };

  const handleDisable = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    try {
      const { error } = await authClient.twoFactor.disable({
        ...(password ? { password } : {}),
      });
      if (error) {
        toast.error(error.message || "Could not disable two-factor authentication.");
        return;
      }
      await refetch();
      setBackupCodes([]);
      setPassword("");
      toast.success("Two-factor authentication disabled.");
    } catch (error) {
      console.error(error);
      toast.error("Unable to disable two-factor authentication.");
    } finally {
      setIsBusy(false);
    }
  };

  if (isPending) {
    return <main className="min-h-screen bg-black text-white grid place-items-center">Loading security settings...</main>;
  }

  if (!session?.user) {
    return (
      <main className="min-h-screen bg-black text-white grid place-items-center px-4">
        <p>Please <Link className="underline" href="/signin">sign in</Link> to manage account security.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-black px-4 py-28 text-white">
      <Navbar />
      <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-white/[0.04] p-6 sm:p-9">
        <Link href="/profile" className="text-sm text-gray-400 hover:text-white">← Back to profile</Link>
        <h1 className="mt-5 text-3xl font-bold">Account security</h1>
        <p className="mt-2 text-gray-400">Protect your NextCardz account with an authenticator app and recovery codes.</p>

        <div className="mt-8 rounded-2xl border border-white/10 bg-black/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Two-factor authentication</h2>
            <span className={enabled ? "rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300" : "rounded-full bg-white/10 px-3 py-1 text-xs text-gray-300"}>
              {enabled ? "Enabled" : "Not enabled"}
            </span>
          </div>

          {!enabled && !totpURI && (
            <form onSubmit={handleEnable} className="mt-5 space-y-4">
              <label className="block text-sm text-gray-300" htmlFor="current-password">
                Current password (required for email/password accounts)
              </label>
              <input
                id="current-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Enter your current password"
                className="w-full rounded-xl border border-gray-700 bg-black px-4 py-3 text-white outline-none focus:border-gray-400"
              />
              <button disabled={isBusy} className="rounded-xl bg-white px-5 py-3 font-semibold text-black disabled:opacity-50">
                {isBusy ? "Preparing..." : "Set up authenticator"}
              </button>
            </form>
          )}

          {totpURI && (
            <div className="mt-6 space-y-5">
              <div>
                <p className="text-sm font-medium text-gray-200">Authenticator setup key</p>
                <p className="mt-1 text-xs text-gray-500">Add this key manually in your authenticator app. Keep it private.</p>
                <div className="mt-3 break-all rounded-xl border border-gray-700 bg-black p-4 font-mono text-sm text-gray-200">{totpSecret || totpURI}</div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(totpSecret || totpURI);
                    toast.success("Setup key copied.");
                  }}
                  className="mt-2 text-sm text-gray-300 underline underline-offset-4"
                >
                  Copy setup key
                </button>
              </div>
              <form onSubmit={handleVerify} className="space-y-3">
                <label htmlFor="totp-code" className="block text-sm text-gray-300">Enter the 6-digit code from your app</label>
                <input
                  id="totp-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  className="w-full rounded-xl border border-gray-700 bg-black px-4 py-3 text-center text-xl tracking-[0.35em] text-white outline-none focus:border-gray-400"
                  placeholder="000000"
                  required
                />
                <button disabled={isBusy || code.length !== 6} className="rounded-xl bg-white px-5 py-3 font-semibold text-black disabled:opacity-50">
                  {isBusy ? "Verifying..." : "Verify and enable"}
                </button>
              </form>
            </div>
          )}

          {enabled && (
            <form onSubmit={handleDisable} className="mt-5 space-y-4">
              <p className="text-sm text-gray-400">Two-factor authentication is protecting password sign-ins for this account.</p>
              <label htmlFor="disable-password" className="block text-sm text-gray-300">Current password (if this account has one)</label>
              <input
                id="disable-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                placeholder="Current password"
                className="w-full rounded-xl border border-gray-700 bg-black px-4 py-3 text-white outline-none focus:border-gray-400"
              />
              <button disabled={isBusy} className="rounded-xl border border-red-500/40 px-5 py-3 font-semibold text-red-300 disabled:opacity-50">
                {isBusy ? "Updating..." : "Disable two-factor authentication"}
              </button>
            </form>
          )}
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-black/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Active sessions</h2>
              <p className="mt-1 text-sm text-gray-500">Review browsers signed in to your account and revoke sessions you do not recognize.</p>
            </div>
            <button
              type="button"
              onClick={handleRevokeOtherSessions}
              disabled={isBusy || sessions.length <= 1}
              className="rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-40"
            >
              Sign out other sessions
            </button>
          </div>
          {sessionsLoading ? (
            <p className="mt-5 text-sm text-gray-500">Loading sessions...</p>
          ) : sessions.length === 0 ? (
            <p className="mt-5 text-sm text-gray-500">No active sessions found.</p>
          ) : (
            <div className="mt-5 space-y-3">
              {sessions.map((item) => (
                <div key={item.token} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium text-gray-200">{item.userAgent || "Unknown browser or device"}</p>
                    <p className="mt-1 text-xs text-gray-500">Created {item.createdAt ? new Date(item.createdAt).toLocaleString() : "date unavailable"}</p>
                    <p className="mt-1 text-xs text-gray-500">Expires {item.expiresAt ? new Date(item.expiresAt).toLocaleString() : "date unavailable"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(item.token)}
                    disabled={isBusy}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10 disabled:opacity-40"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {backupCodes.length > 0 && (
          <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
            <h3 className="font-semibold text-amber-200">Save your recovery codes</h3>
            <p className="mt-2 text-sm text-gray-400">Store these somewhere private. Each code can only be used once.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {backupCodes.map((item) => <code key={item} className="rounded-lg bg-black/60 p-2 text-center text-sm">{item}</code>)}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
