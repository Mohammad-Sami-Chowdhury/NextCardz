"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import logo from "../../src/assets/logo-half.png";
import Navbar from "../../src/components/Navbar";
import toast from "react-hot-toast";
import Link from "next/link";

export default function RequestPasswordReset() {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const [formData, setFormData] = useState({
    email: "",
  });
  const [stars, setStars] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch(`${backendUrl}/api/auth/request-reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("OTP sent to your email!");
        if (typeof window !== "undefined") {
          localStorage.setItem("resetEmail", formData.email);
        }
        router.push("/reset-otp-verify");
      } else {
        toast.error(data.message || "Failed to send OTP.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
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
              boxShadow: `0 0 ${parseInt(star.size) * 2}px ${parseInt(
                star.size
              )}px rgba(255, 255, 255, 0.3)`,
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 w-full my-10 max-w-2xl mx-4 p-8 bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5">
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center shadow-lg border border-white/10">
            <img
              src={logo.src}
              alt="Logo"
              className="w-16 h-16 object-contain"
            />
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-3 tracking-tight">
            Enter Your Password
          </h2>
          <p className="text-gray-500 text-lg">Join our premium community</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="john@example.com"
                className="w-full p-4 rounded-2xl bg-black/40 text-white placeholder-gray-600 border border-gray-800 focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 backdrop-blur-sm"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 disabled:from-gray-900 disabled:to-gray-900 text-white rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] disabled:scale-100 shadow-2xl hover:shadow-gray-700/20 border border-gray-700/50 flex items-center justify-center gap-3 group disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Reseting...</span>
              </>
            ) : (
              <>
                <span>Reset</span>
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
        <p className="text-center text-gray-600 mt-8">
          Don't have an account?{" "}
          <Link
            href="/signup"
            className="text-gray-300 font-medium cursor-pointer hover:text-white underline transition-colors"
          >
            Sign Up
          </Link>
        </p>
      </div>
      <style>{`
        @keyframes starMove {
          0% { transform: translateY(0) translateX(0) scale(1); opacity: 0.2; }
          25% { transform: translateY(-10px) translateX(5px) scale(1.1); opacity: 0.6; }
          50% { transform: translateY(-20px) translateX(2px) scale(1.2); opacity: 0.8; }
          75% { transform: translateY(-10px) translateX(-5px) scale(1.1); opacity: 0.6; }
          100% { transform: translateY(0) translateX(0) scale(1); opacity: 0.2; }
        }
        .animate-star {
          animation-name: starMove;
          animation-iteration-count: infinite;
          animation-timing-function: ease-in-out;
        }
      `}</style>
    </div>
  );
}
