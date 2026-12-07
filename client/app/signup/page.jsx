"use client";

import React, { useState, useEffect, useRef } from "react";
import logo from "../../src/assets/logo-half.png";
import Navbar from "../../src/components/Navbar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, Eye, EyeOff, X } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState("");
  const fileInputRef = useRef(null);

  const [addresses, setAddresses] = useState([
    {
      road: "",
      city: "",
      state: "",
      division: "",
      postalCode: "",
      country: "",
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({
    length: false,
    number: false,
    special: false,
    capital: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [stars, setStars] = useState([]);

  const validatePassword = (password) => {
    const validations = {
      length: password.length >= 8,
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
      capital: /[A-Z]/.test(password),
    };
    setPasswordErrors(validations);
    return Object.values(validations).every(Boolean);
  };

  const handleChange = (e) => {
    if (e.target.name === "password") {
      validatePassword(e.target.value);
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setProfilePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setProfilePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleAddressChange = (index, e) => {
    const { name, value } = e.target;
    const newAddresses = [...addresses];
    newAddresses[index][name] = value;
    setAddresses(newAddresses);
  };

  const addAddress = () => {
    setAddresses([
      ...addresses,
      {
        road: "",
        city: "",
        state: "",
        division: "",
        postalCode: "",
        country: "",
      },
    ]);
  };

  const removeAddress = (index) => {
    const newAddresses = [...addresses];
    newAddresses.splice(index, 1);
    setAddresses(newAddresses);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword(formData.password)) {
      toast.error("Please meet all password requirements");
      return;
    }

    setIsSubmitting(true);

    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) =>
        formDataToSend.append(key, formData[key])
      );
      formDataToSend.append("addresses", JSON.stringify(addresses));
      if (profileImage) formDataToSend.append("profilePicture", profileImage);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        body: formDataToSend,
      });
      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("email", formData.email.trim().toLowerCase());
        localStorage.setItem("otpPending", "true");
        toast.success("Verification code sent to your email.");
        router.push("/otpverify");
      } else {
        toast.error(result.message || "Signup failed!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong!");
    } finally {
      setIsSubmitting(false);
    }
  };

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

  return (
    <div className="auth-page auth-signup relative min-h-screen flex items-center justify-center bg-black overflow-hidden">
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

      <div className="absolute top-20 -left-20 w-96 h-96 bg-purple-900/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-blue-900/5 rounded-full blur-3xl animate-pulse delay-1000"></div>

      <div className="auth-card relative z-10 w-full mt-[150px] mb-10 max-w-5xl mx-4 p-8 bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5">
        <div className="text-center mb-10">
          <div className="w-24 h-24 mx-auto mb-4 rounded-2xl bg-gradient-to-r from-gray-800 to-gray-900 flex items-center justify-center shadow-lg border border-white/10">
            <img
              src={logo.src || logo}
              alt="Logo"
              className="w-16 h-16 object-contain"
            />
          </div>
          <h2 className="lg:text-5xl text-xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-3 tracking-tight">
            Create Account
          </h2>
          <p className="text-gray-500 text-lg">Join our premium community</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative group">
              <div
                className="w-32 h-32 rounded-2xl border-2 border-dashed border-gray-700 hover:border-gray-600 transition-all duration-300 cursor-pointer bg-black/40 flex items-center justify-center overflow-hidden"
                onClick={triggerFileInput}
              >
                {profilePreview ? (
                  <img
                    src={profilePreview}
                    alt="Profile preview"
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  <div className="text-center p-4">
                    <span className="text-xs text-gray-500">
                      Click to upload
                    </span>
                  </div>
                )}
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              accept="image/*"
              className="hidden"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="John"
                className="w-full p-4 rounded-2xl bg-black/40 text-white placeholder-gray-600 border border-gray-800 focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 backdrop-blur-sm"
                required
              />
            </div>
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Doe"
                className="w-full p-4 rounded-2xl bg-black/40 text-white placeholder-gray-600 border border-gray-800 focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20 transition-all duration-300 backdrop-blur-sm"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-4 rounded-2xl bg-black/40 text-white border border-gray-800"
                required
              />
            </div>
            <div className="group">
              <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
                Password
              </label>
              {/* <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full p-4 pr-12 rounded-2xl bg-black/40 text-white border border-gray-800"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/5"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
                <p className="text-xs text-red-500 font-bold">One small letter, One capital letter, One special caracter, One number</p>
              </div> */}
              <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          className="w-full p-4 pr-12 rounded-2xl bg-black/40 text-white border border-gray-800 focus:border-blue-500 outline-none transition-colors"
          placeholder="Enter password"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/5 text-gray-400"
        >
          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
        </button>
      </div>

      {/* ডাইনামিক চেকলিস্ট */}
      <div className="mt-4 space-y-2 text-sm font-medium">
        <p className="text-gray-400 mb-2">Password must contain:</p>
        
        <div className={`flex items-center gap-2 transition-colors duration-300 ${passwordErrors.length ? "text-green-500" : "text-red-500"}`}>
          {passwordErrors.length ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          <span>At least 8 characters</span>
        </div>

        <div className={`flex items-center gap-2 transition-colors duration-300 ${passwordErrors.capital ? "text-green-500" : "text-red-500"}`}>
          {passwordErrors.capital ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          <span>One capital letter</span>
        </div>

        <div className={`flex items-center gap-2 transition-colors duration-300 ${passwordErrors.special ? "text-green-500" : "text-red-500"}`}>
          {passwordErrors.special ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          <span>One special character</span>
        </div>

        <div className={`flex items-center gap-2 transition-colors duration-300 ${passwordErrors.number ? "text-green-500" : "text-red-500"}`}>
          {passwordErrors.number ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          <span>One number</span>
        </div>
      </div>
            </div>
          </div>
          <div className="group">
            <label className="block mb-3 text-gray-300 font-medium text-sm uppercase tracking-wide">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-4 rounded-2xl bg-black/40 text-white border border-gray-800"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-gradient-to-r from-gray-800 to-gray-900 text-white rounded-2xl font-bold"
          >
            {isSubmitting ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p className="text-center text-gray-600 mt-8">
          Already have an account?{" "}
          <Link
            href="/signin"
            className="text-gray-300 font-medium cursor-pointer hover:text-white underline transition-colors"
          >
            Sign In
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
        @keyframes slideIn {
            from { opacity: 0; transform: translateX(-10px); }
            to { opacity: 1; transform: translateX(0); }
        }
        .requirement-animate { animation: slideIn 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
}
