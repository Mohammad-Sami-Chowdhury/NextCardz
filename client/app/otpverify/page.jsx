"use client";

import React, { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Navbar from "../../src/components/Navbar";

export default function OTPVerifyPage() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const inputRefs = useRef([]);
  const router = useRouter();
  const [stars, setStars] = useState([]);

  useEffect(() => {
    const email = localStorage.getItem("email");
    const otpPending = localStorage.getItem("otpPending");

    if (!email || otpPending !== "true") {
      router.push("/404");
    }
  }, [router]);

  useEffect(() => {
    if (timer > 0 && !canResend) {
      const countdown = setTimeout(() => setTimer(timer - 1), 1000);
      return () => clearTimeout(countdown);
    } else if (timer === 0) {
      setCanResend(true);
    }
  }, [timer, canResend]);

  const handleChange = (index, value) => {
    if (/^[0-9]$/.test(value) || value === "") {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      if (value !== "" && index < 5) {
        inputRefs.current[index + 1].focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (/^[0-9]+$/.test(pastedData)) {
      const newOtp = pastedData.split("").slice(0, 6);
      setOtp([...newOtp, ...Array(6 - newOtp.length).fill("")]);
      const lastFilledIndex = Math.min(newOtp.length - 1, 5);
      inputRefs.current[lastFilledIndex].focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otpString = otp.join("");
    const email = localStorage.getItem("email");
    if (!email) {
      toast.error("Email not found. Please signup again.");
      return;
    }
    if (otpString.length !== 6) {
      toast.error("Please enter complete 6-digit OTP");
      return;
    }

    setIsVerifying(true);

    try {
      const response = await fetch(`${backendUrl}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpString }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Email Verified Successfully!");
        setIsVerified(true);
        localStorage.removeItem("email");
        localStorage.removeItem("otpPending");
      } else {
        toast.error(data.message || "Invalid OTP");
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0].focus();
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error. Try again later.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    const email = localStorage.getItem("email");
    if (!email) return;

    try {
      const response = await fetch(`${backendUrl}/api/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message);
        setTimer(60);
        setCanResend(false);
        setOtp(["", "", "", "", "", ""]);
        inputRefs.current[0].focus();
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error. Try again later.");
    }
  };

  useEffect(() => {
    const starArray = [];
    for (let i = 0; i < 120; i++) {
      const size = Math.random() * 2 + 1;
      starArray.push({
        id: i,
        top: Math.random() * 100 + "%",
        left: Math.random() * 100 + "%",
        size: size + "px",
        duration: Math.random() * 8 + 5 + "s",
        delay: Math.random() * 5 + "s",
        opacity: Math.random() * 0.8 + 0.2,
      });
    }
    setStars(starArray);
  }, []);

  if (isVerified) {
    return (
      <div className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />
        <div className="absolute inset-0">
          {stars.map((star) => (
            <div
              key={star.id}
              className="absolute bg-white rounded-full animate-star"
              style={{
                top: star.top,
                left: star.left,
                width: star.size,
                height: star.size,
                animationDuration: star.duration,
                animationDelay: star.delay,
                opacity: star.opacity,
              }}
            ></div>
          ))}
        </div>
        <div className="relative z-10 w-full max-w-[95%] sm:max-w-md mx-auto p-4 sm:p-8 bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center">
            <svg
              className="w-8 h-8 sm:w-10 sm:h-10 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-3">
            Verification Successful!
          </h2>
          <p className="text-gray-400 mb-8">
            Your account has been successfully verified. Welcome to our
            community!
          </p>
          <button
            onClick={() => router.push("/signin")}
            className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 text-white rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] border border-gray-700/50"
          >
            Go to Dashboard
          </button>
        </div>
        <style>{`@keyframes starMove {0% { opacity: 0.2; } 50% { opacity: 0.8; } 100% { opacity: 0.2; }}.animate-star { animation: starMove infinite ease-in-out; }`}</style>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden px-4 py-6 sm:px-6 lg:px-8">
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-star"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDuration: star.duration,
              animationDelay: star.delay,
              opacity: star.opacity,
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-[95%] sm:max-w-md mx-auto p-4 sm:p-8 bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-3">Verify OTP</h2>
          <p className="text-gray-500 mb-2">
            Enter the 6-digit code sent to your email
          </p>
        </div>
        <form onSubmit={handleVerify} className="space-y-8">
          <div className="space-y-6">
            <div className="flex justify-center space-x-2 sm:space-x-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength="1"
                  value={digit}
                  onChange={(e) => handleChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="w-10 h-10 sm:w-14 sm:h-14 text-center text-xl bg-black/40 border-2 border-gray-800 rounded-xl text-white focus:border-gray-600 focus:outline-none transition-all duration-300"
                  required
                />
              ))}
            </div>
          </div>
          <div className="text-center">
            <p className="text-gray-500">
              {canResend ? "Didn't receive code?" : `Resend in ${timer}s`}
            </p>
          </div>
          {canResend && (
            <button
              type="button"
              onClick={handleResend}
              className="w-full py-4 bg-gray-900/50 text-gray-300 rounded-2xl border border-gray-700/50"
            >
              Resend OTP
            </button>
          )}
          <button
            type="submit"
            disabled={isVerifying || otp.join("").length !== 6}
            className="w-full py-3 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 text-white rounded-2xl font-bold transition-all duration-300 transform hover:scale-[1.02]"
          >
            {isVerifying ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
        <p className="text-center text-gray-600 mt-8">
          Wrong email?{" "}
          <span
            onClick={() => window.history.back()}
            className="text-gray-300 font-medium cursor-pointer hover:text-white underline"
          >
            Go back
          </span>
        </p>
      </div>
      <style>{`@keyframes starMove {0% { opacity: 0.2; } 50% { opacity: 0.8; } 100% { opacity: 0.2; }}.animate-star { animation: starMove infinite ease-in-out; }`}</style>
    </div>
  );
}
