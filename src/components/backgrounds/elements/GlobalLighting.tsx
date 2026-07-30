import React from 'react';

const GlobalLighting: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Soft Vignette */}
      <div className="absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.4)]" />

      {/* Top-Light Glow */}
      <div className="absolute top-0 left-0 right-0 h-[20%] bg-gradient-to-b from-white/5 to-transparent" />

      {/* Bottom Reflection Effect */}
      <div className="absolute bottom-0 left-0 right-0 h-[10%] bg-gradient-to-t from-black/20 to-transparent" />

      {/* Subtle Grain Overlay (Optional but nice for AAA feel) */}
      <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  );
};

export default GlobalLighting;
