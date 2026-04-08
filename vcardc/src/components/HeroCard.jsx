import React, { useState } from "react";
import {
  Briefcase,
  Download,
  Share2,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Instagram,
  Facebook,
  Youtube,
  FileDown, // 🔥 New Icon for CV
} from "lucide-react";

// --- Helper Component: Social Icon ---
const SocialIcon = ({ link, isDark }) => {
  const [imgError, setImgError] = useState(false);

  const getBrandName = () => {
    if (link.icon && link.icon !== "Globe") {
      return link.icon.toLowerCase();
    }
    try {
      const urlStr = link.url.startsWith("http")
        ? link.url
        : `https://${link.url}`;
      const urlObj = new URL(urlStr);
      const hostname = urlObj.hostname.replace("www.", "");
      return hostname.split(".")[0];
    } catch (e) {
      return "web";
    }
  };

  const brand = getBrandName();
  if (brand === "linkedin")
    return <Linkedin size={18} fill="currentColor" className="opacity-80" />;
  if (brand === "github")
    return <Github size={18} fill="currentColor" className="opacity-80" />;
  if (brand === "twitter" || brand === "x")
    return <Twitter size={18} fill="currentColor" className="opacity-80" />;
  if (brand === "facebook")
    return <Facebook size={18} fill="currentColor" className="opacity-80" />;
  if (brand === "instagram")
    return <Instagram size={18} className="opacity-80" />;
  if (brand === "youtube")
    return <Youtube size={18} fill="currentColor" className="opacity-80" />;
  if (imgError || brand === "web") {
    return <Globe size={18} />;
  }

  const iconColor = isDark ? "white" : "1e293b";
  const iconUrl = `https://cdn.simpleicons.org/${brand}/${iconColor}`;

  return (
    <img
      src={iconUrl}
      alt={brand}
      className="w-4 h-4 object-contain transition-transform group-hover:scale-110"
      onError={() => setImgError(true)}
    />
  );
};

// --- Main Component: HeroCard ---
const HeroCard = ({
  vcardData,
  liquidGlass,
  colors,
  textPrimary,
  imagePreview,
  coverPreview,
  downloadVCard,
  shareProfile,
  isDark,
}) => {
  return (
    <div
      className={`relative group ${liquidGlass} rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)]`}
    >
      {/* Cover Image */}
      <div className="h-40 w-full relative overflow-hidden">
        {coverPreview ? (
          <img
            src={coverPreview}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            alt="Cover"
          />
        ) : (
          <div className={`w-full h-full ${colors.gradient} opacity-80`}></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
      </div>

      <div className="px-6 pb-8 relative -mt-16 flex flex-col items-center">
        {/* Profile Image */}
        <div className="relative">
          <div
            className={`absolute -inset-1 rounded-full ${colors.gradient} blur opacity-50 animate-pulse`}
          ></div>
          {imagePreview ? (
            <img
              src={imagePreview}
              className={`w-32 h-32 rounded-full object-cover border-[6px] shadow-2xl relative z-10 ${
                isDark ? "border-[#1a1a1a]" : "border-white"
              }`}
              alt="Profile"
            />
          ) : (
            <div
              className={`w-32 h-32 rounded-full ${
                colors.gradient
              } flex items-center justify-center text-5xl font-bold text-white border-[6px] shadow-2xl relative z-10 ${
                isDark ? "border-[#1a1a1a]" : "border-white"
              }`}
            >
              {vcardData.name.charAt(0)}
            </div>
          )}
        </div>

        {/* Name & Title */}
        <h1
          className={`mt-4 text-3xl font-bold text-center ${textPrimary} tracking-tight`}
        >
          {vcardData.name}
        </h1>
        <p className={`text-center font-medium ${colors.accent} mt-1`}>
          {vcardData.title}
        </p>

        {/* Company Badge */}
        {vcardData.company && (
          <div
            className={`mt-3 px-4 py-1.5 rounded-full border backdrop-blur-md flex items-center gap-2 text-xs font-bold tracking-wider uppercase
            ${
              isDark
                ? "bg-white/5 border-white/10 text-white/70"
                : "bg-black/5 border-black/5 text-slate-700"
            }
          `}
          >
            <Briefcase size={12} /> {vcardData.company}
          </div>
        )}

        {/* Social Icons Section */}
        <div className="flex gap-3 mt-6 flex-wrap justify-center">
          {vcardData.socialLinks?.map((link, i) => (
            <a
              key={i}
              href={
                link.url.startsWith("http") ? link.url : `https://${link.url}`
              }
              target="_blank"
              rel="noreferrer"
              className={`p-3 rounded-full backdrop-blur-md border transition-all active:scale-90 group flex items-center justify-center
                ${
                  isDark
                    ? "bg-white/5 hover:bg-white/20 border-white/5 text-white"
                    : "bg-white/60 hover:bg-white border-white/40 text-slate-700 shadow-sm"
                }
              `}
              title={link.url}
            >
              <SocialIcon link={link} isDark={isDark} />
            </a>
          ))}
        </div>

        {/* Action Buttons Row */}
        <div className="grid grid-cols-2 gap-3 w-full mt-8">
          {/* Button 1: Save Contact */}
          <button
            onClick={downloadVCard}
            className={`py-4 rounded-2xl justify-center ${colors.gradient} text-white font-bold shadow-lg shadow-black/20 flex flex-row items-center gap-x-1 active:scale-95 transition-transform`}
          >
            <Download size={20} /> Save
          </button>

          {/* Button 2: Download CV (or Fallback to Share) */}
          {vcardData.cvFile?.url ? (
            <a
              href={vcardData.cvFile.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`py-4 rounded-2xl justify-center backdrop-blur-md font-bold flex flex-row items-center gap-x-2 active:scale-95 transition-transform border
                ${
                  isDark
                    ? "bg-white/10 border-white/10 text-white hover:bg-white/15"
                    : "bg-white/60 border-white/40 text-slate-800 hover:bg-white shadow-sm"
                }
              `}
            >
              <FileDown size={20} /> Resume
            </a>
          ) : (
            <button
              onClick={shareProfile}
              className={`py-4 rounded-2xl justify-center backdrop-blur-md font-bold flex flex-row items-center gap-x-1 active:scale-95 transition-transform border
                ${
                  isDark
                    ? "bg-white/10 border-white/10 text-white hover:bg-white/15"
                    : "bg-white/60 border-white/40 text-slate-800 hover:bg-white shadow-sm"
                }
              `}
            >
              <Share2 size={20} className="mb-1" /> Share
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default HeroCard;