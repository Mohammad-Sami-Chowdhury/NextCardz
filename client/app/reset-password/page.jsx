"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "../../src/components/Navbar";
import { authClient } from "../../lib/auth-client.js";
import { Eye, EyeOff, LockKeyhole, ArrowRight } from "lucide-react";

export default function ResetPassword() {
  const [formData, setFormData] = useState({ password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = localStorage.getItem("resetEmail");
    const otp = localStorage.getItem("resetOtp");
    if (!email || !otp) {
      toast.error("Your reset code is missing. Please restart password reset.");
      router.push("/request-reset-password");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    try {
      setIsSubmitting(true);
      const { error } = await authClient.emailOtp.resetPassword({ email, otp, password: formData.password });
      if (error) {
        setError(error.message || "Failed to reset password.");
        return;
      }
      toast.success("Password reset successful!");
      localStorage.removeItem("resetEmail");
      localStorage.removeItem("resetOtp");
      localStorage.removeItem("otpPending");
      localStorage.removeItem("otpVerified");
      router.push("/signin");
    } catch (err) {
      console.error(err);
      setError("Server error. Try again later.");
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
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#111] text-[#c4e99a]"><LockKeyhole size={25}/></div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[#b7df83]">Secure your account</p>
            <h1 className="text-3xl font-semibold tracking-[-.05em]">Create a new password</h1>
            <p className="mt-3 text-sm leading-6 text-neutral-400">Choose a strong password you haven’t used before.</p>
          </div>
          {error && <div role="alert" className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[.07] px-4 py-3 text-sm text-red-300">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div><label htmlFor="new-password" className="mb-2 block text-sm font-medium text-neutral-300">New password</label><div className="relative"><input id="new-password" type={showPassword ? "text" : "password"} name="password" autoComplete="new-password" value={formData.password} onChange={handleChange} placeholder="At least 8 characters" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 pr-12 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 hover:text-white">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></div>
            <div><label htmlFor="confirm-password" className="mb-2 block text-sm font-medium text-neutral-300">Confirm new password</label><div className="relative"><input id="confirm-password" type={showConfirmPassword ? "text" : "password"} name="confirmPassword" autoComplete="new-password" value={formData.confirmPassword} onChange={handleChange} placeholder="Re-enter your password" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 pr-12 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/><button type="button" aria-label={showConfirmPassword ? "Hide password" : "Show password"} onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 hover:text-white">{showConfirmPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></div>
            <button type="submit" disabled={isSubmitting} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c4e99a] text-sm font-bold text-black transition hover:bg-[#d4f3b1] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Updating password..." : <>Update password <ArrowRight size={17}/></>}</button>
          </form>
        </section>
      </main>
    </div>
  );
}
