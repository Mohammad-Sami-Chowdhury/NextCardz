// import React, { useState, useEffect } from "react";
// import { X, Edit, ImageIcon, Camera, User, Plus, Trash2, Globe, Palette, Video, Mic, Megaphone, Users, TrendingUp, Music, Linkedin, Github, Twitter, Instagram, Facebook, Youtube, Lock, FileText } from "lucide-react";

// // Helpers
// const SkillIconPreview = ({ name }) => {
//   const [imgError, setImgError] = useState(false);
//   useEffect(() => setImgError(false), [name]);
//   if (!name) return <div className="text-white/20 text-[10px]">Icon</div>;
//   const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
//   const map = { "c++": "cplusplus", cpp: "cplusplus", "c#": "csharp", net: "dotnet", nextjs: "nextjs", reactjs: "react", node: "nodejs", js: "javascript", express: "express", expressjs: "express" };
//   const slug = map[cleanName] || cleanName;
//   const iconUrl = `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-original.svg`;
//   const getGenericIcon = () => <span className="font-bold text-white/50 uppercase">{name.charAt(0)}</span>;
//   if (imgError) return getGenericIcon();
//   return <img src={iconUrl} className="w-6 h-6 object-contain" alt="" onError={() => setImgError(true)} />;
// };

// const SocialIconPreview = ({ url }) => {
//   if (!url) return <Globe size={18} className="text-white/20" />;
//   let brand = "web";
//   try {
//     const urlStr = url.startsWith("http") ? url : `https://${url}`;
//     const hostname = new URL(urlStr).hostname.replace("www.", "");
//     brand = hostname.split(".")[0];
//   } catch (e) {}
//   if (brand === "linkedin") return <Linkedin size={18} className="text-blue-400" />;
//   if (brand === "github") return <Github size={18} className="text-white" />;
//   if (brand === "facebook") return <Facebook size={18} className="text-blue-500" />;
//   if (brand === "twitter" || brand === "x") return <Twitter size={18} className="text-sky-400" />;
//   if (brand === "instagram") return <Instagram size={18} className="text-pink-500" />;
//   if (brand === "youtube") return <Youtube size={18} className="text-red-500" />;
//   return <img src={`https://cdn.simpleicons.org/${brand}/white`} className="w-5 h-5 object-contain" onError={(e) => { e.target.style.display = "none"; }} alt="" />;
// };

// // --- MAIN COMPONENT ---
// const EditSheet = ({
//   showEditModal, setShowEditModal, editForm, setEditForm, handleEditSubmit,
//   handleImageChange, handleCoverChange, handleCVChange,
//   selectedCvFile, // 🔥 Received from VCard
//   removeProfileImage, removeCoverImage, imagePreview, coverPreview,
//   vcardData, editLoading, colors, inputStyle, handleArray,
// }) => {
//   if (!showEditModal) return null;

//   return (
//     <div className="fixed inset-0 z-[70] flex justify-center items-end sm:items-center bg-black/60 backdrop-blur-sm">
//       <div className="w-full max-w-2xl h-[90vh] sm:h-[85vh] bg-[#121212] sm:rounded-[2.5rem] rounded-t-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-20 duration-500">

//         {/* Header */}
//         <div className="shrink-0 px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/5 backdrop-blur-md z-10">
//           <h2 className="text-xl font-bold text-white flex items-center gap-2"><Edit size={20} /> Edit Profile</h2>
//           <button onClick={() => setShowEditModal(false)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"><X size={20} /></button>
//         </div>

//         <form onSubmit={handleEditSubmit} className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">

//           {/* Images */}
//           <div className="space-y-6">
//             <div className="relative h-40 rounded-3xl overflow-hidden border border-white/10 group bg-black/40">
//               {coverPreview ? <img src={coverPreview} className="w-full h-full object-cover opacity-60" alt="" /> : <div className="flex items-center justify-center h-full text-white/30">No Cover</div>}
//               <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition cursor-pointer">
//                 <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full font-bold text-sm"><ImageIcon size={16} /> Change Cover</div>
//                 <input type="file" hidden onChange={handleCoverChange} accept="image/*" />
//               </label>
//             </div>
//             <div className="flex items-center gap-6">
//               <div className="relative w-24 h-24 shrink-0">
//                 {imagePreview ? <img src={imagePreview} className="w-full h-full rounded-full object-cover border-2 border-white/20" alt="" /> : <div className="w-full h-full rounded-full bg-white/10 flex items-center justify-center"><User /></div>}
//                 <label className={`absolute bottom-0 right-0 p-2 rounded-full ${colors.gradient} cursor-pointer shadow-lg hover:scale-110 transition`}><Camera size={14} /><input type="file" hidden onChange={handleImageChange} accept="image/*" /></label>
//               </div>
//               {(vcardData.profileImage || vcardData.coverImage) && (
//                 <div className="flex gap-2 mt-2">
//                   {vcardData.profileImage && <button type="button" onClick={removeProfileImage} className="text-xs text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg">Remove Pic</button>}
//                   {vcardData.coverImage && <button type="button" onClick={removeCoverImage} className="text-xs text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg">Remove Cover</button>}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Info */}
//           <div className="space-y-4">
//             <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 ml-2">Core Info</h3>
//             <div className="grid md:grid-cols-2 gap-4">
//               {["name", "title", "company", "email", "phone", "location", "website"].map((f) => (
//                 <input key={f} type="text" placeholder={f.toUpperCase()} value={editForm[f]} onChange={(e) => setEditForm({ ...editForm, [f]: e.target.value })} className={`${inputStyle} ${f === "website" || f === "location" ? "md:col-span-2" : ""}`} />
//               ))}
//             </div>
//           </div>

//           {/* Skills */}
//           <div className="space-y-3 pt-4 border-t border-white/10">
//             <div className="flex justify-between items-center px-2">
//               <h3 className="text-sm font-bold uppercase tracking-wider text-white/40">Skills</h3>
//               <button type="button" onClick={() => handleArray("skills", "add")} className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20"><Plus size={16} /></button>
//             </div>
//             {editForm.skills.map((item, i) => (
//               <div key={i} className="flex gap-2 items-center">
//                 <div className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden"><SkillIconPreview name={item.name} /></div>
//                 <input value={item.name} onChange={(e) => handleArray("skills", "update", i, "name", e.target.value)} className={`${inputStyle} w-full`} placeholder="e.g. React" />
//                 <input type="number" value={item.level} onChange={(e) => handleArray("skills", "update", i, "level", e.target.value)} className={`${inputStyle} w-24 text-center`} placeholder="%" />
//                 <button type="button" onClick={() => handleArray("skills", "remove", i)} className="p-4 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={18} /></button>
//               </div>
//             ))}
//           </div>

//           {/* Socials */}
//           <div className="space-y-3 pt-4 border-t border-white/10">
//             <div className="flex justify-between items-center px-2">
//               <h3 className="text-sm font-bold uppercase tracking-wider text-white/40">Social Links</h3>
//               <button type="button" onClick={() => handleArray("socialLinks", "add")} className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20"><Plus size={16} /></button>
//             </div>
//             {editForm.socialLinks.map((item, i) => (
//               <div key={i} className="flex gap-2 items-center">
//                 <div className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden"><SocialIconPreview url={item.url} /></div>
//                 <input value={item.url} onChange={(e) => handleArray("socialLinks", "update", i, "url", e.target.value)} className={`${inputStyle} w-full`} placeholder="URL" />
//                 <button type="button" onClick={() => handleArray("socialLinks", "remove", i)} className="p-4 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20"><Trash2 size={18} /></button>
//               </div>
//             ))}
//           </div>

//           {/* 🔥 CV UPLOAD SECTION (UPDATED LOGIC) */}
//           <div className="space-y-4 pt-4 border-t border-white/10">
//             <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 ml-2">Resume / CV</h3>
//             <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
//               <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 shrink-0"><FileText size={24} /></div>

//               <div className="flex-1 overflow-hidden">
//                 {selectedCvFile ? (
//                   // 🔥 Logic: Show selected file name immediately
//                   <div className="flex flex-col animate-in fade-in slide-in-from-left-2">
//                     <span className="text-sm text-green-400 font-bold truncate">Selected: {selectedCvFile.name}</span>
//                     <span className="text-[10px] text-white/50">Click "Save Profile" to upload</span>
//                   </div>
//                 ) : vcardData.cvFile?.url ? (
//                   // 🔥 Logic: Show existing file
//                   <div className="flex flex-col">
//                     <span className="text-sm text-white font-medium truncate">CV_Uploaded.pdf</span>
//                     <a href={vcardData.cvFile.url} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline flex items-center gap-1 mt-1">View Current CV</a>
//                   </div>
//                 ) : (
//                   // 🔥 Logic: No file
//                   <span className="text-sm text-white/40">No CV Uploaded</span>
//                 )}
//               </div>

//               <label className={`cursor-pointer px-4 py-2 rounded-lg text-white text-xs font-bold transition ${selectedCvFile ? "bg-green-500/20 text-green-400 border border-green-500/50" : "bg-white/10 hover:bg-white/20"}`}>
//                 {selectedCvFile ? "Change File" : "Upload PDF"}
//                 <input type="file" hidden accept="application/pdf" onChange={handleCVChange} />
//               </label>
//             </div>
//           </div>

//           {/* PIN */}
//           <div className="space-y-4 pt-4 border-t border-white/10">
//             <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 ml-2">Security</h3>
//             <div className="relative group">
//               <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-white/80 transition-colors"><Lock size={18} /></div>
//               <input type="text" inputMode="numeric" maxLength={4} placeholder="Set New 4-Digit PIN" value={editForm.newPin || ""} onChange={(e) => setEditForm({ ...editForm, newPin: e.target.value.replace(/[^0-9]/g, '') })} className={`${inputStyle} pl-12 tracking-widest font-mono`} />
//             </div>
//           </div>

//           <div className="h-20"></div>
//         </form>

//         <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black via-black/90 to-transparent pointer-events-none">
//           <button onClick={handleEditSubmit} disabled={editLoading} className={`w-full py-4 rounded-2xl ${colors.gradient} text-white font-bold shadow-lg active:scale-95 transition-all pointer-events-auto`}>
//             {editLoading ? "Saving..." : "Save Profile"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditSheet;

import React, { useState, useEffect } from "react";
import {
  X,
  Edit,
  ImageIcon,
  Camera,
  User,
  Plus,
  Trash2,
  Globe,
  Linkedin,
  Github,
  Twitter,
  Instagram,
  Facebook,
  Youtube,
  Lock,
  FileText,
  Briefcase,
  Zap,
  Loader,
} from "lucide-react";

// Helpers
const SkillIconPreview = ({ name }) => {
  const [imgError, setImgError] = useState(false);
  useEffect(() => setImgError(false), [name]);
  if (!name) return <div className="text-white/20 text-[10px]">Icon</div>;
  const cleanName = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  const map = {
    "c++": "cplusplus",
    cpp: "cplusplus",
    "c#": "csharp",
    net: "dotnet",
    nextjs: "nextjs",
    reactjs: "react",
    node: "nodejs",
    js: "javascript",
    express: "express",
    expressjs: "express",
  };
  const slug = map[cleanName] || cleanName;
  const iconUrl = `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${slug}/${slug}-original.svg`;
  const getGenericIcon = () => (
    <span className="font-bold text-white/50 uppercase">{name.charAt(0)}</span>
  );
  if (imgError) return getGenericIcon();
  return (
    <img
      src={iconUrl}
      className="w-6 h-6 object-contain"
      alt=""
      onError={() => setImgError(true)}
    />
  );
};

const SocialIconPreview = ({ url }) => {
  if (!url) return <Globe size={18} className="text-white/20" />;
  let brand = "web";
  try {
    const urlStr = url.startsWith("http") ? url : `https://${url}`;
    const hostname = new URL(urlStr).hostname.replace("www.", "");
    brand = hostname.split(".")[0];
  } catch (e) {}
  if (brand === "linkedin")
    return <Linkedin size={18} className="text-blue-400" />;
  if (brand === "github") return <Github size={18} className="text-white" />;
  if (brand === "facebook")
    return <Facebook size={18} className="text-blue-500" />;
  if (brand === "twitter" || brand === "x")
    return <Twitter size={18} className="text-sky-400" />;
  if (brand === "instagram")
    return <Instagram size={18} className="text-pink-500" />;
  if (brand === "youtube")
    return <Youtube size={18} className="text-red-500" />;
  return (
    <img
      src={`https://cdn.simpleicons.org/${brand}/white`}
      className="w-5 h-5 object-contain"
      onError={(e) => {
        e.target.style.display = "none";
      }}
      alt=""
    />
  );
};

// --- MAIN COMPONENT ---
const EditSheet = ({
  showEditModal,
  setShowEditModal,
  editForm,
  setEditForm,
  handleEditSubmit,
  handleImageChange,
  handleCoverChange,
  handleCVChange,
  selectedCvFile,
  removeProfileImage,
  removeCoverImage,
  imagePreview,
  coverPreview,
  vcardData,
  editLoading,
  colors,
  inputStyle,
  handleArray,
}) => {
  if (!showEditModal) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-end sm:items-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl h-[90vh] sm:h-[85vh] bg-[#121212] sm:rounded-[2.5rem] rounded-t-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-20 duration-500">
        {/* Header */}
        <div className="shrink-0 px-6 py-5 border-b border-white/10 flex justify-between items-center bg-white/5 backdrop-blur-md z-10">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Edit size={20} /> Edit Profile
          </h2>
          <button
            onClick={() => setShowEditModal(false)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleEditSubmit}
          className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8 pb-32"
        >
          {/* Images */}
          <div className="space-y-6">
            <div className="relative h-40 rounded-3xl overflow-hidden border border-white/10 group bg-black/40">
              {coverPreview ? (
                <img
                  src={coverPreview}
                  className="w-full h-full object-cover opacity-60"
                  alt=""
                />
              ) : (
                <div className="flex items-center justify-center h-full text-white/30">
                  No Cover
                </div>
              )}
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition cursor-pointer">
                <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full font-bold text-sm">
                  <ImageIcon size={16} /> Change Cover
                </div>
                <input
                  type="file"
                  hidden
                  onChange={handleCoverChange}
                  accept="image/*"
                />
              </label>
            </div>
            <div className="flex items-center gap-6">
              <div className="relative w-24 h-24 shrink-0">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    className="w-full h-full rounded-full object-cover border-2 border-white/20"
                    alt=""
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-white/10 flex items-center justify-center">
                    <User />
                  </div>
                )}
                <label
                  className={`absolute bottom-0 right-0 p-2 rounded-full ${colors.gradient} cursor-pointer shadow-lg hover:scale-110 transition`}
                >
                  <Camera size={14} />
                  <input
                    type="file"
                    hidden
                    onChange={handleImageChange}
                    accept="image/*"
                  />
                </label>
              </div>
              {(vcardData.profileImage || vcardData.coverImage) && (
                <div className="flex gap-2 mt-2">
                  {vcardData.profileImage && (
                    <button
                      type="button"
                      onClick={removeProfileImage}
                      className="text-xs text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg"
                    >
                      Remove Pic
                    </button>
                  )}
                  {vcardData.coverImage && (
                    <button
                      type="button"
                      onClick={removeCoverImage}
                      className="text-xs text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg"
                    >
                      Remove Cover
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Core Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 ml-2">
              Core Info
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                "name",
                "title",
                "company",
                "email",
                "phone",
                "location",
                "website",
              ].map((f) => (
                <input
                  key={f}
                  type="text"
                  placeholder={f.toUpperCase()}
                  value={editForm[f]}
                  onChange={(e) =>
                    setEditForm({ ...editForm, [f]: e.target.value })
                  }
                  className={`${inputStyle} ${f === "website" || f === "location" ? "md:col-span-2" : ""}`}
                />
              ))}
            </div>
          </div>

          {/* Services */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 flex items-center gap-2">
                <Briefcase size={16} /> Services
              </h3>
              <button
                type="button"
                onClick={() => handleArray("services", "add")}
                className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20"
              >
                <Plus size={16} />
              </button>
            </div>

            {editForm.services.map((service, i) => (
              <div
                key={i}
                className="p-4 rounded-3xl bg-white/5 border border-white/10 space-y-3 relative group animate-in zoom-in-95"
              >
                <button
                  type="button"
                  onClick={() => handleArray("services", "remove", i)}
                  className="absolute -top-2 -right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <X size={14} />
                </button>

                {/* Service Title */}
                <input
                  value={service.title}
                  onChange={(e) =>
                    handleArray(
                      "services",
                      "update",
                      i,
                      "title",
                      e.target.value,
                    )
                  }
                  className={inputStyle}
                  placeholder="Service Title (e.g. Web Development)"
                />

                {/* Service Description */}
                <textarea
                  value={service.description}
                  onChange={(e) =>
                    handleArray(
                      "services",
                      "update",
                      i,
                      "description",
                      e.target.value,
                    )
                  }
                  className={`${inputStyle} h-20 py-3`}
                  placeholder="Short Description"
                />

                {/* Service Features (Added this part) */}
                <div className="space-y-1">
                  <label className="text-[10px] text-white/30 ml-2 uppercase font-bold">
                    Features (Comma separated)
                  </label>
                  <input
                    value={
                      Array.isArray(service.features)
                        ? service.features.join(", ")
                        : service.features
                    }
                    onChange={(e) =>
                      handleArray(
                        "services",
                        "update",
                        i,
                        "features",
                        e.target.value.split(",").map((f) => f.trim()),
                      )
                    }
                    className={`${inputStyle} text-sm text-blue-400 placeholder:text-white/20`}
                    placeholder="e.g. React, Next.js, Tailwind"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Skills */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 flex items-center gap-2">
                <Zap size={16} /> Expertise
              </h3>
              <button
                type="button"
                onClick={() => handleArray("skills", "add")}
                className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20"
              >
                <Plus size={16} />
              </button>
            </div>
            {editForm.skills.map((item, i) => (
              <div
                key={i}
                className="flex gap-2 items-center animate-in slide-in-from-left-2"
              >
                <div className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  <SkillIconPreview name={item.name} />
                </div>
                <input
                  value={item.name}
                  onChange={(e) =>
                    handleArray("skills", "update", i, "name", e.target.value)
                  }
                  className={`${inputStyle} w-full`}
                  placeholder="Skill name"
                />
                <input
                  type="number"
                  value={item.level}
                  onChange={(e) =>
                    handleArray("skills", "update", i, "level", e.target.value)
                  }
                  className={`${inputStyle} w-24 text-center`}
                  placeholder="%"
                />
                <button
                  type="button"
                  onClick={() => handleArray("skills", "remove", i)}
                  className="p-4 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* Socials */}
          <div className="space-y-3 pt-4 border-t border-white/10">
            <div className="flex justify-between items-center px-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 flex items-center gap-2">
                <Globe size={16} /> Social Links
              </h3>
              <button
                type="button"
                onClick={() => handleArray("socialLinks", "add")}
                className="p-1.5 bg-white/10 rounded-lg hover:bg-white/20"
              >
                <Plus size={16} />
              </button>
            </div>
            {editForm.socialLinks.map((item, i) => (
              <div
                key={i}
                className="flex gap-2 items-center animate-in slide-in-from-left-2"
              >
                <div className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
                  <SocialIconPreview url={item.url} />
                </div>
                <input
                  value={item.url}
                  onChange={(e) =>
                    handleArray(
                      "socialLinks",
                      "update",
                      i,
                      "url",
                      e.target.value,
                    )
                  }
                  className={`${inputStyle} w-full`}
                  placeholder="URL"
                />
                <button
                  type="button"
                  onClick={() => handleArray("socialLinks", "remove", i)}
                  className="p-4 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          {/* CV Upload */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 ml-2">
              Resume / CV
            </h3>
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center text-red-400 shrink-0">
                <FileText size={24} />
              </div>
              <div className="flex-1 overflow-hidden">
                {selectedCvFile ? (
                  <div className="flex flex-col animate-in fade-in slide-in-from-left-2">
                    <span className="text-sm text-green-400 font-bold truncate">
                      Selected: {selectedCvFile.name}
                    </span>
                    <span className="text-[10px] text-white/50">
                      Save profile to upload
                    </span>
                  </div>
                ) : vcardData.cvFile?.url ? (
                  <div className="flex flex-col">
                    <span className="text-sm text-white font-medium truncate">
                      CV_Uploaded.pdf
                    </span>
                    <a
                      href={vcardData.cvFile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-blue-400 hover:underline flex items-center gap-1 mt-1"
                    >
                      View Current CV
                    </a>
                  </div>
                ) : (
                  <span className="text-sm text-white/40">No CV Uploaded</span>
                )}
              </div>
              <label
                className={`cursor-pointer px-4 py-2 rounded-lg text-white text-xs font-bold transition ${selectedCvFile ? "bg-green-500/20 text-green-400 border border-green-500/50" : "bg-white/10 hover:bg-white/20"}`}
              >
                {selectedCvFile ? "Change File" : "Upload PDF"}
                <input
                  type="file"
                  hidden
                  accept="application/pdf"
                  onChange={handleCVChange}
                />
              </label>
            </div>
          </div>

          {/* Security PIN */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 ml-2">
              Security
            </h3>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-white/80 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="Set New 4-Digit PIN"
                value={editForm.newPin || ""}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    newPin: e.target.value.replace(/[^0-9]/g, ""),
                  })
                }
                className={`${inputStyle} pl-12 tracking-widest font-mono`}
              />
            </div>
            <p className="text-[10px] text-white/30 ml-2">
              Leave blank to keep your current PIN.
            </p>
          </div>

          {/* Spacer for button */}
          <div className="h-20"></div>
        </form>

        {/* Footer Save Button */}
        <div className="shrink-0 p-6 bg-gradient-to-t from-black via-black/90 to-transparent">
          <button
            onClick={handleEditSubmit}
            disabled={editLoading}
            className={`w-full py-4 rounded-2xl ${colors.gradient} text-white font-bold shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2`}
          >
            {editLoading ? (
              <>
                <Loader className="animate-spin" size={20} /> Saving...
              </>
            ) : (
              "Save Profile"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditSheet;
