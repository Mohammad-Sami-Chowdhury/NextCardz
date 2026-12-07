"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Navbar from "../../src/components/Navbar";
import logo from "../../src/assets/logo-half.png";
import { authClient } from "../../lib/auth-client.js";

export default function ResetPassword() {
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [stars, setStars] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const starArray = [];
    for (let i = 0; i < 150; i++) {
      const size = Math.random() * 2 + 1;
      starArray.push({
        id: i,
        top: Math.random() * 100 + "%",
        left: Math.random() * 100 + "%",
        size: size + "px",
        duration: Math.random() * 8 + 5 + "s",
        delay: Math.random() * 5 + "s",
        opacity: Math.random() * 0.8 + 0.2,
        blur: Math.random() * 1 + "px",
      });
    }
    setStars(starArray);
  }, []);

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
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp,
        password: formData.password,
      });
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
    <div className="auth-page auth-reset relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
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
              filter: `blur(${star.blur})`,
            }}
          ></div>
        ))}
      </div>

      <div className="auth-card relative z-10 w-full my-10 max-w-2xl mx-4 p-8 bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5">
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center shadow-lg border border-white/10">
            <img
              src={logo.src}
              alt="Logo"
              className="w-16 h-16 object-contain"
            />
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-3 tracking-tight">
            Reset Your Password
          </h2>
          <p className="text-gray-500 text-lg">
            Enter and confirm your new password
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                New Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full p-4 rounded-2xl bg-black/40 text-white placeholder-gray-600 border border-gray-800 focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 backdrop-blur-sm"
                required
              />
            </div>
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full p-4 rounded-2xl bg-black/40 text-white placeholder-gray-600 border border-gray-800 focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 backdrop-blur-sm"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 text-white rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02]"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Resetting...</span>
              </>
            ) : (
              <>
                <span>Reset Password</span>
                <svg
                  className="w-5 h-5 group-hover:translate-x-1 transition-transform"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>
      <style>{`@keyframes starMove {0% { opacity: 0.2; } 50% { opacity: 0.8; } 100% { opacity: 0.2; }} .animate-star { animation: starMove infinite ease-in-out; }`}</style>
    </div>
  );
}
