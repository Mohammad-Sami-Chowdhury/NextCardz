"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import logo from "../../src/assets/logo-half.png";
import Navbar from "../../src/components/Navbar";
import Footer from "../../src/components/Footer";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight, ShieldCheck, Zap, LockKeyhole } from "lucide-react";
import { authClient } from "../../lib/auth-client.js";

export default function SigninPage() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      if (error) {
        if (error.status === 403) {
          const { error: otpError } = await authClient.emailOtp.sendVerificationOtp({
            email: formData.email.trim().toLowerCase(),
            type: "email-verification",
          });
          if (otpError) {
            toast.error(otpError.message || "Please verify your email address.");
            return;
          }
          localStorage.setItem("email", formData.email.trim().toLowerCase());
          localStorage.setItem("otpPending", "true");
          toast.success("A verification code has been sent to your email.");
          router.push("/otpverify");
          return;
        }
        toast.error(error.message || "Invalid email or password.");
        return;
      }
      if (data?.twoFactorRedirect) {
        router.replace("/two-factor");
        return;
      }
      if (data) {
        toast.success("Signin successful!");
        router.push("/");
        router.refresh();
      }
    } catch (error) {
      console.error("Signin error:", error);
      toast.error("Cannot sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/", errorCallbackURL: "/auth/complete" });
      if (error) toast.error(error.message || "Google sign-in failed.");
    } catch (error) {
      console.error("Google sign-in error:", error);
      toast.error("Google sign-in is temporarily unavailable.");
    }
  };

  return (
    <div className="auth-page auth-signin min-h-screen bg-black text-white">
      <Navbar />
      <main className="mx-auto grid min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center gap-12 px-5 pb-16 pt-28 lg:grid-cols-[1fr_460px] lg:px-8">
        <section className="hidden max-w-xl lg:block">
          <div className="mb-10 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#111] p-2">
              <img src={logo.src} alt="NextCardz" className="h-full w-full object-contain" />
            </span>
            <span className="text-lg font-semibold tracking-tight">NextCardz</span>
          </div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[.24em] text-[#b7df83]">Your account, your space</p>
          <h1 className="max-w-lg text-5xl font-semibold leading-[1.08] tracking-[-.055em] xl:text-6xl">
            Everything you need. <span className="text-neutral-500">One secure account.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-neutral-400">
            Sign in to manage your profile, keep your details up to date and pick up right where you left off.
          </p>
          <div className="mt-12 grid max-w-lg grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-[#0b0b0b] p-5">
              <ShieldCheck className="mb-4 h-5 w-5 text-[#b7df83]" />
              <p className="font-medium">Protected access</p>
              <p className="mt-1 text-sm leading-6 text-neutral-500">Your account stays yours.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0b0b0b] p-5">
              <Zap className="mb-4 h-5 w-5 text-[#b7df83]" />
              <p className="font-medium">Simple experience</p>
              <p className="mt-1 text-sm leading-6 text-neutral-500">A smoother way to get started.</p>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-[460px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#111] p-2">
              <img src={logo.src} alt="NextCardz" className="h-full w-full object-contain" />
            </span>
            <span className="text-lg font-semibold">NextCardz</span>
          </div>
          <div className="rounded-[28px] border border-white/10 bg-[#090909] p-6 shadow-[0_24px_80px_rgba(0,0,0,.45)] sm:p-9">
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[#b7df83]">Welcome back</p>
              <h2 className="text-3xl font-semibold tracking-[-.045em]">Sign in to your account</h2>
              <p className="mt-2 text-sm leading-6 text-neutral-400">Enter your details to continue.</p>
            </div>

            <button type="button" onClick={handleGoogleSignIn} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-white/15 bg-white text-sm font-semibold text-black transition hover:bg-neutral-200">
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.01 13.22l7.98 6.19C11.88 13.72 17.4 9.5 24 9.5Z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.98 46.98 31.91 46.98 24.55Z"/>
                <path fill="#FBBC05" d="M9.99 28.59A14.4 14.4 0 0 1 9.22 24c0-1.59.27-3.13.76-4.59L2.01 13.22A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.58 10.78l7.41-6.19Z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.6 0-12.12-4.22-14.01-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
              </svg>
              Continue with Google
            </button>

            <div className="my-7 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[.16em] text-neutral-600">
              <span className="h-px flex-1 bg-white/10" /> or continue with email <span className="h-px flex-1 bg-white/10" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="signin-email" className="mb-2 block text-sm font-medium text-neutral-300">Email address</label>
                <input id="signin-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required />
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="signin-password" className="block text-sm font-medium text-neutral-300">Password</label>
                  <Link href="/request-reset-password" className="text-xs font-medium text-[#b7df83] transition hover:text-white">Forgot password?</Link>
                </div>
                <div className="relative">
                  <input id="signin-password" type={showPassword ? "text" : "password"} name="password" autoComplete="current-password" value={formData.password} onChange={handleChange} placeholder="Enter your password" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required />
                  <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 transition hover:text-white">
                    {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={isSubmitting} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c4e99a] px-4 text-sm font-bold text-black transition hover:bg-[#d4f3b1] disabled:cursor-not-allowed disabled:opacity-60">
                {isSubmitting ? "Signing in..." : <>Sign in <ArrowRight size={17}/></>}
              </button>
            </form>
            <p className="mt-7 text-center text-sm text-neutral-500">New to NextCardz? <Link href="/signup" className="font-semibold text-[#c4e99a] hover:text-white">Create an account</Link></p>
            <div className="mt-7 flex items-center justify-center gap-2 border-t border-white/[.07] pt-5 text-xs text-neutral-600">
              <LockKeyhole size={13}/> Secure account access
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
