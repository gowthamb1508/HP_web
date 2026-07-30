import React from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import { LightRays, FogLayer } from '../elements/AtmosphericLayers';
import { motion } from 'framer-motion';

const ZenDojo: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#1a0f0a]">
      {/* Bamboo Silhouettes */}
      <div className="absolute inset-0 flex justify-between px-12 opacity-10 pointer-events-none">
         {[...Array(6)].map((_, i) => (
           <motion.div
             key={i}
             animate={{ rotate: [-2, 2, -2] }}
             transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}
             className="w-1 h-full bg-slate-900 shadow-[0_0_20px_black]"
           />
         ))}
      </div>

      {/* Soft Sunlight */}
      <LightRays color="#fef3c7" opacity={0.05} />

      {/* Mist */}
      <FogLayer color="#4a2511" opacity={0.1} />

      {/* Cherry Blossom Petals */}
      <ParticleSystem
        type="petals"
        count={30}
        colors={['#fecdd3', '#fbcfe8', '#ffffff']}
        speed={0.8}
        opacity={0.6}
        minSize={3}
        maxSize={6}
      />

      {/* Lantern Glow */}
      <div className="absolute top-12 left-12 w-24 h-24 bg-orange-500/10 blur-[40px] rounded-full animate-pulse" />
      <div className="absolute top-12 right-12 w-24 h-24 bg-orange-500/10 blur-[40px] rounded-full animate-pulse" />
    </div>
  );
};

export default ZenDojo;
