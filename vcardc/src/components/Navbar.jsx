import React from "react";
import { Loader, Palette, Sun, Moon, Edit } from "lucide-react";

const Navbar = ({
  showColorPicker,
  setShowColorPicker,
  updatingTheme,
  isDark,
  updateThemeSettings,
  colorScheme,
  setShowPinModal,
  setPin,
  colorSchemes,
  theme,
}) => {
  return (
    <>
      <div className="fixed top-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto backdrop-blur-sm bg-black/40 border border-white/10 rounded-full py-2 px-3 shadow-2xl flex items-center gap-1 transition-all duration-300 hover:scale-105 hover:bg-black/50">
          <button
            onClick={() => setShowColorPicker(!showColorPicker)}
            className="p-3 rounded-full hover:bg-white/10 text-white transition-all active:scale-90"
          >
            {updatingTheme ? <Loader className="animate-spin" size={18} /> : <Palette size={18} />}
          </button>
          <div className="w-px h-4 bg-white/20 mx-1"></div>
          <button
            onClick={() => updateThemeSettings(isDark ? "light" : "dark", colorScheme)}
            className="p-3 rounded-full hover:bg-white/10 text-white transition-all active:scale-90"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <div className="w-px h-4 bg-white/20 mx-1"></div>
          <button
            onClick={() => { setShowPinModal(true); setPin(""); }}
            className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all active:scale-90"
          >
            <Edit size={18} />
          </button>
        </div>
      </div>

      {/* Color Picker Popover */}
      {showColorPicker && (
        <div className="fixed top-24 left-0 right-0 flex justify-center z-40 animate-in slide-in-from-top-4">
          <div className="p-2 rounded-2xl bg-black/60 backdrop-blur-xl border border-white/10 flex gap-2 shadow-2xl">
            {Object.entries(colorSchemes).map(([key, scheme]) => (
              <button
                key={key}
                onClick={() => { updateThemeSettings(theme, key); setShowColorPicker(false); }}
                className={`w-10 h-10 rounded-full ${scheme.gradient} transition-all hover:scale-110 ring-2 ring-offset-2 ring-offset-black/50 ${colorScheme === key ? "ring-white" : "ring-transparent"}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;