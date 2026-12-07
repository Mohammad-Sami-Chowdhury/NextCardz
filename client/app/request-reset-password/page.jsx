"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import logo from "../../src/assets/logo-half.png";
import Navbar from "../../src/components/Navbar";
import toast from "react-hot-toast";
import Link from "next/link";
import { authClient } from "../../lib/auth-client.js";
import { Mail, ArrowRight, ArrowLeft, KeyRound } from "lucide-react";

export default function RequestPasswordReset() {
  const [formData, setFormData] = useState({ email: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const email = formData.email.trim().toLowerCase();
      const { error } = await authClient.emailOtp.requestPasswordReset({ email });
      if (error) {
        toast.error(error.message || "Unable to request a password reset.");
        return;
      }
      localStorage.setItem("resetEmail", email);
      toast.success("Password reset code sent to your email.");
      router.push("/reset-otp-verify");
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-page auth-reset min-h-screen bg-black text-white">
      <Navbar/>
      <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-4 pb-12 pt-28">
        <section className="w-full max-w-[460px] rounded-[28px] border border-white/10 bg-[#090909] p-6 shadow-[0_24px_80px_rgba(0,0,0,.45)] sm:p-9">
          <div className="mb-8">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#111] p-3"><img src={logo.src} alt="NextCardz" className="h-full w-full object-contain"/></div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[#b7df83]">Account recovery</p>
            <h1 className="text-3xl font-semibold tracking-[-.05em]">Forgot your password?</h1>
            <p className="mt-3 text-sm leading-6 text-neutral-400">No worries. Enter the email address linked to your account and we’ll send you a reset code.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="reset-email" className="mb-2 block text-sm font-medium text-neutral-300">Email address</label>
              <div className="relative"><Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-600"/><input id="reset-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/></div>
            </div>
            <button type="submit" disabled={isSubmitting} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c4e99a] text-sm font-bold text-black transition hover:bg-[#d4f3b1] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Sending code..." : <>Send reset code <ArrowRight size={17}/></>}</button>
          </form>
          <Link href="/signin" className="mt-7 inline-flex w-full items-center justify-center gap-2 text-sm font-medium text-neutral-500 transition hover:text-white"><ArrowLeft size={15}/> Back to sign in</Link>
          <div className="mt-7 flex items-center justify-center gap-2 border-t border-white/[.07] pt-5 text-xs text-neutral-600"><KeyRound size={13}/> Password reset is protected by email verification</div>
        </section>
      </main>
    </div>
  );
}
