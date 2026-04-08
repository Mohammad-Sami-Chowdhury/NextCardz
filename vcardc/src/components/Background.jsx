import React from "react";

const Background = ({ colors, baseBg }) => {
  return (
    <>
      <style>{`
        @keyframes float {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: float 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
      <div className={`fixed inset-0 overflow-hidden pointer-events-none z-0 ${baseBg}`}>
        <div className={`absolute top-0 left-[-10%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-40 animate-blob ${colors.blob}`}></div>
        <div className="absolute bottom-0 right-[-10%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-30 animate-blob animation-delay-2000 bg-purple-900"></div>
        <div className="absolute top-[40%] left-[30%] w-[400px] h-[400px] rounded-full blur-[100px] opacity-20 animate-blob animation-delay-4000 bg-pink-600 mix-blend-multiply"></div>
        <div className="absolute inset-0 opacity-[0.05] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]"></div>
      </div>
    </>
  );
};

export default Background;