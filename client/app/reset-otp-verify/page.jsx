"use client";

import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { authClient } from "../../lib/auth-client.js";
import { MailCheck, ArrowLeft, ArrowRight } from "lucide-react";

export default function ResetOtpVerify() {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const inputRefs = useRef([]);
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem("resetEmail")) router.push("/404");
  }, [router]);
  useEffect(() => {
    if (timer > 0 && !canResend) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    }
    if (timer === 0) setCanResend(true);
  }, [timer, canResend]);

  const handleChange = (index, value) => {
    if (/^[0-9]$/.test(value) || value === "") {
      const next = [...otp];
      next[index] = value;
      setOtp(next);
      if (value && index < 5) inputRefs.current[index + 1]?.focus();
    }
  };
  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) inputRefs.current[index - 1]?.focus();
  };
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").slice(0, 6);
    if (/^[0-9]+$/.test(pasted)) {
      const digits = pasted.split("");
      setOtp([...digits, ...Array(6 - digits.length).fill("")]);
      inputRefs.current[Math.min(digits.length - 1, 5)]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    const email = localStorage.getItem("resetEmail");
    if (!email) {
      toast.error("No email found. Please start over.");
      router.push("/request-reset-password");
      return;
    }
    if (enteredOtp.length !== 6) return toast.error("Please enter the complete 6-digit code.");
    setIsVerifying(true);
    try {
      const { error } = await authClient.emailOtp.checkVerificationOtp({ email, type: "forget-password", otp: enteredOtp });
      if (error) {
        toast.error(error.message || "Invalid or expired OTP.");
        return;
      }
      localStorage.setItem("resetOtp", enteredOtp);
      toast.success("OTP verified successfully!");
      setIsVerified(true);
      setTimeout(() => router.push("/reset-password"), 1000);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    const email = localStorage.getItem("resetEmail");
    if (!email) {
      toast.error("No email found. Please go back.");
      router.push("/request-reset-password");
      return;
    }
    try {
      setCanResend(false);
      setTimer(60);
      const { error } = await authClient.emailOtp.requestPasswordReset({ email });
      if (error) {
        toast.error(error.message || "Failed to resend OTP.");
        setCanResend(true);
        return;
      }
      localStorage.removeItem("resetOtp");
      toast.success("A new password reset code has been sent.");
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong.");
      setCanResend(true);
    }
  };

  return (
    <div className="auth-page auth-otp min-h-screen bg-black text-white">
      <main className="flex min-h-screen items-center justify-center px-4 py-12">
        <section className="w-full max-w-[460px] rounded-[28px] border border-white/10 bg-[#090909] p-6 shadow-[0_24px_80px_rgba(0,0,0,.45)] sm:p-9">
          <div className="mb-8">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#111] text-[#c4e99a]"><MailCheck size={25}/></div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.2em] text-[#b7df83]">Password recovery</p>
            <h1 className="text-3xl font-semibold tracking-[-.05em]">{isVerified ? "Code confirmed" : "Enter your reset code"}</h1>
            <p className="mt-3 text-sm leading-6 text-neutral-400">{isVerified ? "Your email code is verified. Taking you to the next step..." : "Enter the 6-digit code sent to your email to continue resetting your password."}</p>
          </div>
          {!isVerified && <form onSubmit={handleVerify}>
            <label className="mb-3 block text-sm font-medium text-neutral-300">6-digit code</label>
            <div className="mb-6 flex justify-between gap-2 sm:gap-3">{otp.map((digit, index) => <input key={index} ref={(el) => (inputRefs.current[index] = el)} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength="1" aria-label={`Verification digit ${index + 1}`} value={digit} onChange={(e) => handleChange(index, e.target.value)} onKeyDown={(e) => handleKeyDown(index, e)} onPaste={handlePaste} className="h-12 min-w-0 w-full rounded-xl border border-white/10 bg-[#111] text-center text-xl font-semibold text-white outline-none transition focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10 sm:h-14" required/>)}</div>
            <p className="mb-6 text-center text-xs text-neutral-500">{canResend ? "Didn't receive the code?" : <>You can request another code in <span className="font-semibold tabular-nums text-neutral-300">{timer}s</span></>}</p>
            {canResend && <button type="button" onClick={handleResend} className="mb-3 h-11 w-full rounded-xl border border-white/10 text-sm font-medium text-neutral-300 transition hover:bg-white/[.05]">Resend reset code</button>}
            <button type="submit" disabled={isVerifying || otp.join("").length !== 6} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#c4e99a] text-sm font-bold text-black transition hover:bg-[#d4f3b1] disabled:cursor-not-allowed disabled:opacity-50">{isVerifying ? "Verifying..." : <>Verify code <ArrowRight size={17}/></>}</button>
          </form>}
          <button onClick={() => router.push("/request-reset-password")} className="mt-6 inline-flex w-full items-center justify-center gap-2 text-xs font-medium text-neutral-500 transition hover:text-white"><ArrowLeft size={14}/> Back to email</button>
        </section>
      </main>
    </div>
  );
}
