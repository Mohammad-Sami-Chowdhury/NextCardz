import React from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <div className="my-6 flex flex-col items-center justify-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
      {/* Main Copyright Text */}
      <div
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full border bg-white/5 border-white/5 backdrop-blur-sm transition-all hover:scale-105`}
      >
        <span className={`text-[10px] uppercase tracking-wider text-white`}>
          © {currentYear} Powered by
        </span>
        <div className="flex items-center gap-1">
          <span className={`text-[10px] font-bold text-white`}>NextCardz</span>
        </div>
      </div>
    </div>
  );
};

export default Footer;
