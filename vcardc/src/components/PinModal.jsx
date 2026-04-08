import React from "react";
import { X, Loader } from "lucide-react";

const PinModal = ({ showPinModal, setShowPinModal, pin, setPin, handlePinSubmit, pinError, pinLoading, colors }) => {
  if (!showPinModal) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xl flex items-center justify-center z-[60] p-6 animate-in fade-in">
      <div className="w-full max-w-sm p-8 rounded-[2.5rem] bg-[#1a1a1a]/80 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-xl font-bold text-white">Owner Access</h3>
          <button onClick={() => setShowPinModal(false)} className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handlePinSubmit}>
          <div className="flex justify-center mb-6">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              maxLength={4}
              className="bg-transparent border-b-2 border-white/20 text-center text-4xl font-bold tracking-[1em] w-48 py-2 outline-none focus:border-white transition-colors text-white placeholder-white/10"
              placeholder="••••"
            />
          </div>
          {pinError && <p className="text-red-400 text-sm text-center mb-6 bg-red-500/10 py-2 rounded-lg">{pinError}</p>}
          <button type="submit" disabled={pinLoading} className={`w-full py-4 rounded-2xl ${colors.gradient} text-white font-bold shadow-lg active:scale-95 transition-all flex justify-center`}>
            {pinLoading ? <Loader className="animate-spin" /> : "Unlock Editor"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PinModal;