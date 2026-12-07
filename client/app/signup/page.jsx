"use client";

import React, { useState, useRef } from "react";
import logo from "../../src/assets/logo-half.png";
import Navbar from "../../src/components/Navbar";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Check, Eye, EyeOff, X, ArrowRight, Upload, UserRound, ShieldCheck } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", password: "", phone: "" });
  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState("");
  const fileInputRef = useRef(null);
  const [addresses, setAddresses] = useState([{ road: "", city: "", state: "", division: "", postalCode: "", country: "" }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({ length: false, number: false, special: false, capital: false });
  const [showPassword, setShowPassword] = useState(false);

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
    if (e.target.name === "password") validatePassword(e.target.value);
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setProfilePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setProfilePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  const triggerFileInput = () => fileInputRef.current?.click();
  const handleAddressChange = (index, e) => {
    const { name, value } = e.target;
    const next = [...addresses];
    next[index][name] = value;
    setAddresses(next);
  };
  const addAddress = () => setAddresses([...addresses, { road: "", city: "", state: "", division: "", postalCode: "", country: "" }]);
  const removeAddress = (index) => setAddresses(addresses.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword(formData.password)) {
      toast.error("Please meet all password requirements");
      return;
    }
    setIsSubmitting(true);
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => formDataToSend.append(key, formData[key]));
      formDataToSend.append("addresses", JSON.stringify(addresses));
      if (profileImage) formDataToSend.append("profilePicture", profileImage);
      const response = await fetch("/api/auth/register", { method: "POST", body: formDataToSend });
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

  const requirements = [
    ["length", "At least 8 characters"],
    ["capital", "One uppercase letter"],
    ["number", "One number"],
    ["special", "One special character"],
  ];

  return (
    <div className="auth-page auth-signup min-h-screen bg-black text-white">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-5 pb-16 pt-28 lg:px-8">
        <div className="mb-9 flex flex-col items-center text-center">
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#101010] p-2">
            <img src={logo.src || logo} alt="NextCardz" className="h-full w-full object-contain" />
          </span>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.22em] text-[#b7df83]">Get started</p>
          <h1 className="text-3xl font-semibold tracking-[-.05em] sm:text-4xl">Create your account</h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-neutral-500">A few details to set up your NextCardz account. You can complete your profile later.</p>
        </div>

        <form onSubmit={handleSubmit} className="mx-auto max-w-4xl rounded-[28px] border border-white/10 bg-[#090909] p-5 shadow-[0_24px_80px_rgba(0,0,0,.4)] sm:p-8 lg:p-10">
          <div className="mb-8 flex flex-col gap-5 border-b border-white/[.08] pb-8 sm:flex-row sm:items-center">
            <button type="button" onClick={triggerFileInput} className="group relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-[#111] text-neutral-400 transition hover:border-[#b7df83] hover:text-[#b7df83]">
              {profilePreview ? <img src={profilePreview} alt="Profile preview" className="h-full w-full object-cover"/> : <UserRound size={26}/>}
              <span className="absolute inset-x-0 bottom-0 flex h-6 items-center justify-center bg-black/80 text-[9px] uppercase tracking-wider opacity-0 transition group-hover:opacity-100">Change</span>
            </button>
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden"/>
            <div className="min-w-0 flex-1">
              <p className="font-medium">Profile photo <span className="ml-1 text-xs font-normal text-neutral-600">Optional</span></p>
              <p className="mt-1 text-sm text-neutral-500">Add a photo so people can recognize your account.</p>
              <div className="mt-3 flex gap-3">
                <button type="button" onClick={triggerFileInput} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-neutral-300 transition hover:bg-white/[.06]"><Upload size={14}/> Upload image</button>
                {profilePreview && <button type="button" onClick={handleRemoveImage} className="rounded-lg px-3 py-2 text-xs text-red-400 hover:bg-red-400/10">Remove</button>}
              </div>
            </div>
            <div className="hidden items-center gap-2 self-start rounded-full border border-[#b7df83]/20 bg-[#b7df83]/[.06] px-3 py-2 text-xs text-[#c4e99a] sm:flex"><ShieldCheck size={14}/> Secure signup</div>
          </div>

          <div className="mb-5 flex items-center justify-between">
            <div><h2 className="text-base font-semibold">Personal information</h2><p className="mt-1 text-xs text-neutral-600">Fields marked with * are required.</p></div>
            <span className="text-xs text-neutral-600">01 / 01</span>
          </div>

          <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
            <div><label htmlFor="signup-first" className="mb-2 block text-sm font-medium text-neutral-300">First name <span className="text-[#c4e99a]">*</span></label><input id="signup-first" type="text" name="firstName" autoComplete="given-name" value={formData.firstName} onChange={handleChange} placeholder="Your first name" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/></div>
            <div><label htmlFor="signup-last" className="mb-2 block text-sm font-medium text-neutral-300">Last name <span className="text-[#c4e99a]">*</span></label><input id="signup-last" type="text" name="lastName" autoComplete="family-name" value={formData.lastName} onChange={handleChange} placeholder="Your last name" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/></div>
            <div><label htmlFor="signup-email" className="mb-2 block text-sm font-medium text-neutral-300">Email address <span className="text-[#c4e99a]">*</span></label><input id="signup-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} placeholder="you@example.com" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/></div>
            <div><label htmlFor="signup-phone" className="mb-2 block text-sm font-medium text-neutral-300">Phone number <span className="text-[#c4e99a]">*</span></label><input id="signup-phone" type="tel" name="phone" autoComplete="tel" value={formData.phone} onChange={handleChange} placeholder="+880 1XXXXXXXXX" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/></div>
            <div className="sm:col-span-2">
              <label htmlFor="signup-password" className="mb-2 block text-sm font-medium text-neutral-300">Create password <span className="text-[#c4e99a]">*</span></label>
              <div className="relative"><input id="signup-password" type={showPassword ? "text" : "password"} name="password" autoComplete="new-password" value={formData.password} onChange={handleChange} placeholder="Create a strong password" className="h-12 w-full rounded-xl border border-white/10 bg-[#111] px-4 pr-12 text-sm outline-none transition placeholder:text-neutral-600 focus:border-[#b7df83] focus:ring-2 focus:ring-[#b7df83]/10" required/><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-neutral-500 hover:text-white">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">{requirements.map(([key, label]) => <div key={key} className={`flex items-center gap-2 text-xs ${passwordErrors[key] ? "text-[#bde58d]" : "text-neutral-600"}`}>{passwordErrors[key] ? <Check size={14}/> : <span className="h-3.5 w-3.5 rounded-full border border-current"/>}{label}</div>)}</div>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-4 border-t border-white/[.08] pt-7 sm:flex-row sm:items-center">
            <p className="text-sm text-neutral-500">Already have an account? <Link href="/signin" className="font-semibold text-[#c4e99a] hover:text-white">Sign in</Link></p>
            <button type="submit" disabled={isSubmitting} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#c4e99a] px-6 text-sm font-bold text-black transition hover:bg-[#d4f3b1] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Creating account..." : <>Create account <ArrowRight size={17}/></>}</button>
          </div>
        </form>
      </main>
    </div>
  );
}
