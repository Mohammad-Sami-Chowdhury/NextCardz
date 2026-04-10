import React, { useState, useEffect } from "react";
import { User, Zap, Briefcase } from "lucide-react";
import Background from "../components/Background";
import Navbar from "../components/Navbar";
import HeroCard from "../components/HeroCard";
import TabSection from "../components/TabSection";
import PinModal from "../components/PinModal";
import EditSheet from "../components/EditSheet";
import Footer from "../components/Footer";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/api`;

const VCard = () => {
  const [vcardId, setVcardId] = useState(null);
  const [vcardData, setVcardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [theme, setTheme] = useState("dark");
  const [colorScheme, setColorScheme] = useState("professional");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [activeTab, setActiveTab] = useState("contact");

  const [showPinModal, setShowPinModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [pin, setPin] = useState("");
  const [editToken, setEditToken] = useState(null);
  const [pinError, setPinError] = useState("");
  const [pinLoading, setPinLoading] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    title: "",
    company: "",
    email: "",
    phone: "",
    location: "",
    website: "",
    skills: [],
    services: [],
    socialLinks: [],
    newPin: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editSuccess, setEditSuccess] = useState(false);

  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [cvFile, setCvFile] = useState(null);

  const [updatingTheme, setUpdatingTheme] = useState(false);
  const [themeSuccess, setThemeSuccess] = useState(false);
  const [themeError, setThemeError] = useState(null);

  const colorSchemes = {
    professional: {
      label: "Deep Space",
      gradient: "bg-gradient-to-br from-indigo-500 via-purple-500 to-blue-600",
      accent: "text-indigo-400",
      glass: "bg-indigo-500/10",
      border: "border-indigo-500/20",
      shadow: "shadow-indigo-500/20",
      blob: "bg-indigo-600",
    },
    navy: {
      label: "Oceanic",
      gradient: "bg-gradient-to-br from-cyan-500 via-blue-600 to-teal-400",
      accent: "text-cyan-400",
      glass: "bg-cyan-500/10",
      border: "border-cyan-500/20",
      shadow: "shadow-cyan-500/20",
      blob: "bg-cyan-600",
    },
    emerald: {
      label: "Aurora",
      gradient: "bg-gradient-to-br from-emerald-400 via-teal-500 to-lime-500",
      accent: "text-emerald-400",
      glass: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      shadow: "shadow-emerald-500/20",
      blob: "bg-emerald-600",
    },
    sapphire: {
      label: "Glacier",
      gradient: "bg-gradient-to-br from-blue-400 via-sky-500 to-indigo-400",
      accent: "text-sky-400",
      glass: "bg-sky-500/10",
      border: "border-sky-500/20",
      shadow: "shadow-sky-500/20",
      blob: "bg-blue-600",
    },
    bronze: {
      label: "Sunset",
      gradient: "bg-gradient-to-br from-orange-400 via-pink-500 to-rose-500",
      accent: "text-rose-400",
      glass: "bg-rose-500/10",
      border: "border-rose-500/20",
      shadow: "shadow-rose-500/20",
      blob: "bg-rose-600",
    },
  };

  const colors = colorSchemes[colorScheme] || colorSchemes.professional;
  const isDark = theme === "dark";
  const baseBg = isDark ? "bg-[#000000]" : "bg-[#f2f2f7]";
  const textPrimary = isDark ? "text-white" : "text-slate-900";
  const textSecondary = isDark ? "text-white/60" : "text-slate-500";
  const liquidGlass = isDark
    ? "bg-white/10 backdrop-blur-3xl border border-white/10 shadow-[inset_0_0_20px_rgba(255,255,255,0.05)]"
    : "bg-white/60 backdrop-blur-3xl border border-white/40 shadow-xl shadow-slate-300/50";
  const inputStyle = `w-full p-4 rounded-2xl bg-transparent border border-white/10 ${textPrimary} placeholder:text-white/30 focus:bg-white/5 focus:border-white/30 outline-none transition-all duration-300 backdrop-blur-sm`;

  useEffect(() => {
    const pathParts = window.location.pathname.split("/");
    const id = pathParts[pathParts.length - 1];
    if (id) setVcardId(id);
    else {
      setLoading(false);
      setError("Please add VCard ID to URL");
    }
  }, []);

  useEffect(() => {
    if (vcardId) fetchVCard();
  }, [vcardId]);

  useEffect(() => {
    if (vcardData && vcardData.name) {
      setTimeout(() => {
        document.title = `${vcardData.name} | NextCardz | Digital Profile`;
      }, 50);
    } else if (loading) {
      document.title = "Loading Profile...";
    }
  }, [vcardData, loading]);

  const fetchVCard = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/vcards/${vcardId}`);
      const data = await response.json();
      if (data.success) {
        setVcardData(data.data);
        setTheme(data.data.theme || "dark");
        setColorScheme(data.data.colorScheme || "professional");
        if (data.data.profileImage?.url)
          setImagePreview(data.data.profileImage.url);
        if (data.data.coverImage?.url)
          setCoverPreview(data.data.coverImage.url);
      } else setError(data.message);
    } catch (err) {
      setError("Failed to load VCard.");
    } finally {
      setLoading(false);
    }
  };

  const updateThemeSettings = async (newTheme, newColorScheme) => {
    try {
      setUpdatingTheme(true);
      if (newTheme) setTheme(newTheme);
      if (newColorScheme) setColorScheme(newColorScheme);
      await fetch(`${API_URL}/vcards/${vcardId}/theme`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: newTheme, colorScheme: newColorScheme }),
      });
      setThemeSuccess(true);
      setTimeout(() => setThemeSuccess(false), 2000);
    } catch (e) {
      setThemeError("Network error");
    } finally {
      setUpdatingTheme(false);
    }
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinLoading(true);
    setPinError("");
    try {
      const res = await fetch(`${API_URL}/vcards/${vcardId}/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (data.success) {
        setEditToken(data.data.token);
        setShowPinModal(false);
        setShowEditModal(true);
        setEditForm({
          ...vcardData,
          skills: vcardData.skills || [],
          services: vcardData.services || [],
          socialLinks: vcardData.socialLinks || [],
          newPin: "",
        });
        setPin("");
      } else setPinError("Invalid PIN");
    } catch (err) {
      setPinError("Error verifying PIN");
    } finally {
      setPinLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const formData = new FormData();
      if (profileImage) formData.append("profileImage", profileImage);
      if (coverImage) formData.append("coverImage", coverImage);
      if (cvFile) formData.append("cvFile", cvFile);

      [
        "name",
        "title",
        "company",
        "email",
        "phone",
        "location",
        "website",
      ].forEach((f) => formData.append(f, editForm[f]));
      formData.append("skills", JSON.stringify(editForm.skills));
      formData.append("services", JSON.stringify(editForm.services));
      formData.append("socialLinks", JSON.stringify(editForm.socialLinks));

      if (editForm.newPin && editForm.newPin.length === 4) {
        formData.append("pin", editForm.newPin);
      }

      const res = await fetch(`${API_URL}/vcards/${vcardId}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${editToken}`,
        },
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setVcardData(data.data);
        if (data.data.profileImage?.url)
          setImagePreview(data.data.profileImage.url);
        if (data.data.coverImage?.url)
          setCoverPreview(data.data.coverImage.url);
        setCvFile(null);
        setProfileImage(null);
        setCoverImage(null);

        setEditSuccess(true);
        setTimeout(() => {
          setShowEditModal(false);
          setEditSuccess(false);
        }, 1500);
      } else alert("Update failed");
    } catch (err) {
      alert("Error updating");
    } finally {
      setEditLoading(false);
    }
  };

  const handleArray = (type, action, index, field, value) => {
    setEditForm((prev) => {
      const list = [...prev[type]];
      if (action === "add") {
        if (type === "skills") list.push({ name: "", level: "50" });
        else if (type === "services")
          list.push({ title: "", description: "", icon: "Code", features: [] });
        else list.push({ platform: "", url: "", icon: "Globe" });
      } else if (action === "remove") list.splice(index, 1);
      else if (action === "update") list[index][field] = value;
      return { ...prev, [type]: list };
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };
  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };
  const handleCVChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCvFile(file);
    }
  };

  const removeImage = async (type) => {
    if (!window.confirm(`Remove ${type}?`)) return;
    const res = await fetch(
      `${API_URL}/vcards/${vcardId}/remove-image?type=${type}`,
      { method: "DELETE", headers: { Authorization: `Bearer ${editToken}` } },
    );
    if ((await res.json()).success) {
      if (type === "profile") {
        setVcardData((p) => ({ ...p, profileImage: null }));
        setImagePreview(null);
        setProfileImage(null);
      } else if (type === "cover") {
        setVcardData((p) => ({ ...p, coverImage: null }));
        setCoverPreview(null);
        setCoverImage(null);
      } else if (type === "cv") {
        setVcardData((p) => ({ ...p, cvFile: null }));
        setCvFile(null);
      }
    }
  };

  const downloadVCard = () => {
    if (!vcardData) return; // FN property-te dynamic name use kora holo, jeta phone-e title hishebe dekha jabe
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${vcardData.name}\nTITLE:${vcardData.title}\nORG:${vcardData.company}\nEMAIL:${vcardData.email}\nTEL:${vcardData.phone}\nURL:${vcardData.website}\nEND:VCARD`;
    const blob = new Blob([vcard], { type: "text/vcard" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${vcardData.name.replace(" ", "_")}.vcf`;
    link.click();
  };

  const shareProfile = () => {
    if (navigator.share) {
      navigator
        .share({
          title: vcardData.name,
          text: `Check out ${vcardData.name}'s profile`,
          url: window.location.href,
        })
        .catch((err) => console.log("Error sharing:", err));
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Profile link copied to clipboard!");
    }
  };

  if (loading)
    return (
      <div
        className={`min-h-screen ${baseBg} flex items-center justify-center font-sans`}
      >
        Loading...
      </div>
    );
  if (error)
    return (
      <div
        className={`min-h-screen ${baseBg} flex items-center justify-center font-sans`}
      >
        {error}
      </div>
    );
  if (!vcardData) return null;

  const tabs = [{ id: "contact", label: "Details", icon: User }];
  if (vcardData.skills?.length > 0)
    tabs.push({ id: "skills", label: "Expertise", icon: Zap });
  if (vcardData.services?.length > 0)
    tabs.push({ id: "services", label: "Services", icon: Briefcase });

  return (
    <div
      className={`min-h-screen ${baseBg} font-sans selection:bg-white/30 ${textPrimary} overflow-x-hidden`}
    >
      <Background colors={colors} baseBg={baseBg} />
      <Navbar
        showColorPicker={showColorPicker}
        setShowColorPicker={setShowColorPicker}
        updatingTheme={updatingTheme}
        isDark={isDark}
        updateThemeSettings={updateThemeSettings}
        colorScheme={colorScheme}
        setShowPinModal={setShowPinModal}
        setPin={setPin}
        colorSchemes={colorSchemes}
        theme={theme}
      />
      <div className="relative z-10 max-w-md mx-auto pt-28 pb-12 px-6">
        <HeroCard
          vcardData={vcardData}
          liquidGlass={liquidGlass}
          colors={colors}
          textPrimary={textPrimary}
          imagePreview={imagePreview}
          coverPreview={coverPreview}
          downloadVCard={downloadVCard}
          shareProfile={shareProfile}
          isDark={isDark}
        />
        <TabSection
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          tabs={tabs}
          vcardData={vcardData}
          skills={vcardData.skills}
          services={vcardData.services}
          liquidGlass={liquidGlass}
          colors={colors}
          textPrimary={textPrimary}
          textSecondary={textSecondary}
        />
        <Footer vcardData={vcardData} isDark={isDark} />
      </div>
      <PinModal
        showPinModal={showPinModal}
        setShowPinModal={setShowPinModal}
        pin={pin}
        setPin={setPin}
        handlePinSubmit={handlePinSubmit}
        pinError={pinError}
        pinLoading={pinLoading}
        colors={colors}
      />
      <EditSheet
        showEditModal={showEditModal}
        setShowEditModal={setShowEditModal}
        editForm={editForm}
        setEditForm={setEditForm}
        handleEditSubmit={handleEditSubmit}
        handleImageChange={handleImageChange}
        handleCoverChange={handleCoverChange}
        handleCVChange={handleCVChange}
        selectedCvFile={cvFile}
        removeProfileImage={() => removeImage("profile")}
        removeCoverImage={() => removeImage("cover")}
        imagePreview={imagePreview}
        coverPreview={coverPreview}
        vcardData={vcardData}
        editLoading={editLoading}
        colors={colors}
        inputStyle={inputStyle}
        handleArray={handleArray}
      />
    </div>
  );
};

export default VCard;
