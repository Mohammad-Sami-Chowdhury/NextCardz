import React, { useState, useEffect } from "react";
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  ChevronRight,
  Smartphone,
  Layers,
  Code,
  Palette,
  Video,
  Camera,
  Mic,
  PenTool,
  Megaphone,
  Users,
  TrendingUp,
  Cpu,
  Music,
} from "lucide-react";

const SkillBadge = ({ skill, liquidGlass, textPrimary }) => {
  const [iconSrc, setIconSrc] = useState(null);
  const [useGenericIcon, setUseGenericIcon] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const sanitize = (name) => {
    if (name.toLowerCase() === "c++" || name.toLowerCase() === "cpp")
      return "cplusplus";
    if (name.toLowerCase() === "c#" || name.toLowerCase() === "csharp")
      return "csharp";
    return name.toLowerCase().replace(/[^a-z0-9]/g, ""); // spaces removed
  };

  const cleanName = sanitize(skill.name);
  const lowerName = skill.name.toLowerCase();

  useEffect(() => {
    setIconSrc(
      `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${cleanName}/${cleanName}-original.svg`,
    );
  }, [cleanName]);

  const handleError = () => {
    if (attempt === 0 && cleanName.endsWith("js") && cleanName.length > 2) {
      const newSlug = cleanName.replace("js", "");
      setIconSrc(
        `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${newSlug}/${newSlug}-original.svg`,
      );
      setAttempt(1);
    } else {
      setUseGenericIcon(true);
    }
  };

  const getGenericIcon = () => {
    if (
      lowerName.includes("design") ||
      lowerName.includes("ui") ||
      lowerName.includes("ux") ||
      lowerName.includes("art") ||
      lowerName.includes("draw")
    )
      return <Palette size={18} />;
    if (
      lowerName.includes("graphic") ||
      lowerName.includes("vector") ||
      lowerName.includes("illustrat")
    )
      return <PenTool size={18} />;
    if (
      lowerName.includes("video") ||
      lowerName.includes("edit") ||
      lowerName.includes("premiere") ||
      lowerName.includes("effect") ||
      lowerName.includes("motion")
    )
      return <Video size={18} />;
    if (lowerName.includes("photo") || lowerName.includes("camera"))
      return <Camera size={18} />;
    if (
      lowerName.includes("market") ||
      lowerName.includes("seo") ||
      lowerName.includes("social") ||
      lowerName.includes("ad")
    )
      return <Megaphone size={18} />;
    if (
      lowerName.includes("manage") ||
      lowerName.includes("lead") ||
      lowerName.includes("team") ||
      lowerName.includes("hr")
    )
      return <Users size={18} />;
    if (
      lowerName.includes("business") ||
      lowerName.includes("finance") ||
      lowerName.includes("analy")
    )
      return <TrendingUp size={18} />;
    if (
      lowerName.includes("audio") ||
      lowerName.includes("sound") ||
      lowerName.includes("music") ||
      lowerName.includes("mix")
    )
      return <Music size={18} />;
    if (lowerName.includes("speak") || lowerName.includes("communicat"))
      return <Mic size={18} />;
    if (lowerName.includes("hard") || lowerName.includes("repair"))
      return <Cpu size={18} />;

    return (
      <span className="text-white font-bold text-sm uppercase">
        {skill.name.charAt(0)}
      </span>
    );
  };

  return (
    <div
      className={`
        group relative overflow-hidden pl-2 pr-5 py-2 rounded-full 
        ${liquidGlass} border border-white/20 
        flex items-center gap-3 transition-all duration-300 
        hover:scale-105 hover:shadow-lg hover:border-white/40 cursor-default
      `}
    >
      {/* Icon Circle */}
      <div
        className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center shadow-inner overflow-hidden ${useGenericIcon ? "bg-gradient-to-br from-indigo-500 to-purple-600 text-white" : "bg-white/10 p-1.5"}`}
      >
        {!useGenericIcon ? (
          <img
            src={iconSrc}
            alt={skill.name}
            className="w-full h-full object-contain drop-shadow-md"
            onError={handleError}
          />
        ) : (
          getGenericIcon()
        )}
      </div>

      <div className="flex flex-col">
        <span className={`font-bold text-sm leading-none ${textPrimary}`}>
          {skill.name}
        </span>
        <div className="w-16 h-1 bg-white/10 rounded-full mt-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full ${parseInt(skill.level) > 80 ? "bg-emerald-400" : "bg-amber-400"}`}
            style={{ width: `${skill.level}%` }}
          ></div>
        </div>
      </div>

      {/* Shine Effect */}
      <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-10"></div>
    </div>
  );
};

// --- MAIN TAB SECTION ---
const TabSection = ({
  activeTab,
  setActiveTab,
  tabs,
  vcardData,
  skills,
  services,
  liquidGlass,
  colors,
  textPrimary,
  textSecondary,
}) => {
  return (
    <>
      <div className="mt-8 mb-6 p-1.5 rounded-2xl bg-black/5 dark:bg-black/20 backdrop-blur-xl border border-white/10 flex relative shadow-inner">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-300 relative z-10 ${activeTab === tab.id ? "text-white" : "text-slate-500 dark:text-white/40 hover:text-slate-700 dark:hover:text-white/70"}`}
          >
            <tab.icon size={14} /> {tab.label}
          </button>
        ))}
        <div
          className={`absolute top-1.5 bottom-1.5 rounded-xl shadow-lg transition-all duration-300 ease-out border border-white/10 ${colors.blob} opacity-80`}
          style={{
            left: `${(tabs.findIndex((t) => t.id === activeTab) * 100) / tabs.length + 1}%`,
            width: `${94 / tabs.length}%`,
          }}
        ></div>
      </div>

      <div className="space-y-4 min-h-[300px]">
        {/* Contact Tab */}
        {activeTab === "contact" && (
          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {[
              {
                icon: Mail,
                label: "Email",
                val: vcardData.email,
                link: `mailto:${vcardData.email}`,
                bg: "bg-blue-500/20",
                col: "text-blue-500 dark:text-blue-300",
              },
              {
                icon: Phone,
                label: "Phone",
                val: vcardData.phone,
                link: `tel:${vcardData.phone}`,
                bg: "bg-green-500/20",
                col: "text-green-600 dark:text-green-300",
              },
              {
                icon: MapPin,
                label: "Location",
                val: vcardData.location,
                link: "#",
                bg: "bg-red-500/20",
                col: "text-red-500 dark:text-red-300",
              },
              {
                icon: Globe,
                label: "Website",
                val: vcardData.website,
                link: `https://${vcardData.website}`,
                bg: "bg-purple-500/20",
                col: "text-purple-600 dark:text-purple-300",
              },
            ]
              .filter((i) => i.val)
              .map((item, idx) => (
                <a
                  key={idx}
                  href={item.link}
                  className={`flex items-center gap-4 p-4 rounded-3xl ${liquidGlass} hover:bg-white/40 dark:hover:bg-white/15 transition-all group active:scale-98 border border-white/20`}
                >
                  <div
                    className={`p-3 rounded-2xl ${item.bg} ${item.col} backdrop-blur-md shadow-inner`}
                  >
                    <item.icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-xs font-bold uppercase tracking-wider opacity-60 ${textPrimary}`}
                    >
                      {item.label}
                    </p>
                    <p className={`font-semibold truncate ${textPrimary}`}>
                      {item.val}
                    </p>
                  </div>
                </a>
              ))}
          </div>
        )}
        {activeTab === "skills" && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-wrap justify-center gap-3">
              {skills.map((skill, i) => (
                <SkillBadge
                  key={i}
                  skill={skill}
                  liquidGlass={liquidGlass}
                  textPrimary={textPrimary}
                />
              ))}
            </div>
          </div>
        )}

        {/* Services Tab */}
        {activeTab === "services" && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {services.map((service, i) => (
              <div
                key={i}
                className={`p-6 rounded-[2rem] ${liquidGlass} relative overflow-hidden group border border-white/20 hover:border-white/40 transition-colors`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center ${colors.glass} border border-white/20 text-white shadow-lg`}
                >
                  {service.icon === "Smartphone" ? (
                    <Smartphone size={24} />
                  ) : service.icon === "Layers" ? (
                    <Layers size={24} />
                  ) : (
                    <Code size={24} />
                  )}
                </div>
                <h3 className={`text-xl font-bold ${textPrimary} mb-2`}>
                  {service.title}
                </h3>
                <p className={`text-sm ${textSecondary} leading-relaxed mb-2`}>
                  {service.description}
                </p>
                {service.features && service.features.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {service.features.map((feature, idx) => (
                      <span
                        key={idx}
                        className={`text-[10px] px-2 py-1 rounded border border-white/10 ${textSecondary} bg-white/5`}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default TabSection;
