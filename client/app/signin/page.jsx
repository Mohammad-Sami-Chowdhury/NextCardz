"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import logo from "../../src/assets/logo-half.png";
import Navbar from "../../src/components/Navbar";
import Footer from "../../src/components/Footer";
import toast from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import { authClient } from "../../lib/auth-client.js";

export default function SigninPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [stars, setStars] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });
      if (error) toast.error(error.message || "Google sign-in failed.");
    } catch (error) {
      console.error("Google sign-in error:", error);
      toast.error("Google sign-in is temporarily unavailable.");
    }
  };

  return (
    <div className="auth-page auth-signin bg-black">
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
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

        <div className="auth-card relative z-10 w-full lg:mb-0 mb-10 lg:mt-[80px] mt-[100px] max-w-2xl mx-4 p-8 bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5">
          <div className="text-center mb-10">
            <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center shadow-lg border border-white/10">
              <img
                src={logo.src}
                alt="Logo"
                className="w-16 h-16 object-contain"
              />
            </div>
            <h2 className="lg:text-5xl text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-3 tracking-tight">
              Login Your Account
            </h2>
            <p className="text-gray-500 text-lg">Join our premium community</p>
          </div>
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full mb-6 py-3.5 rounded-2xl border border-gray-700 bg-white text-gray-900 font-semibold flex items-center justify-center gap-3 hover:bg-gray-100 transition-colors"
          >
            <svg viewBox="0 0 48 48" className="w-5 h-5" aria-hidden="true">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.01 13.22l7.98 6.19C11.88 13.72 17.4 9.5 24 9.5Z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.73 6C44.43 37.98 46.98 31.91 46.98 24.55Z"/>
              <path fill="#FBBC05" d="M9.99 28.59A14.4 14.4 0 0 1 9.22 24c0-1.59.27-3.13.76-4.59L2.01 13.22A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.58 10.78l7.41-6.19Z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.17 2.3-6.6 0-12.12-4.22-14.01-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
            </svg>
            Continue with Google
          </button>
          <div className="flex items-center gap-4 mb-6">
            <div className="h-px flex-1 bg-gray-800" />
            <span className="text-xs uppercase tracking-widest text-gray-600">or continue with email</span>
            <div className="h-px flex-1 bg-gray-800" />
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

              <div className="group">
                <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full p-4 pr-12 rounded-2xl bg-black/40 text-white placeholder-gray-600 border border-gray-800 focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 backdrop-blur-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/5 transition-all duration-300"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5 text-gray-500 hover:text-gray-400" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-500 hover:text-gray-400" />
                    )}
                  </button>
                </div>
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
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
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
          <div className="flex gap-5 justify-center">
            <div>
              <p className="text-center text-gray-600 mt-8">
                Don&apos;t have an account?{" "}
                <Link
                  href="/signup"
                  className="text-gray-300 font-medium cursor-pointer hover:text-white underline transition-colors"
                >
                  Sign Up
                </Link>
              </p>
            </div>
            <div>
              <p className="text-center text-gray-600 mt-8">
                Forgot Your Password?{" "}
                <Link
                  href="/request-reset-password"
                  className="text-gray-300 font-medium cursor-pointer hover:text-white underline transition-colors"
                >
                  Reset
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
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
