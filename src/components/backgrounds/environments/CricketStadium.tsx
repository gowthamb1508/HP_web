import React from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import { FogLayer } from '../elements/AtmosphericLayers';
import { motion, AnimatePresence } from 'framer-motion';

interface CricketStadiumProps {
  variant?: 'normal' | 'wicket' | 'win' | 'lose' | 'boundary' | 'six';
}

const CricketStadium: React.FC<CricketStadiumProps> = ({ variant = 'normal' }) => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#02040a]">
      {/* Base Pitch/Field Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-[50%] bg-gradient-to-t from-green-900/10 via-transparent to-transparent opacity-40" />

      {/* Floodlights - Dramatic Highlights */}
      <div className="absolute top-0 left-0 right-0 h-full flex justify-around pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="relative w-1/6 h-[60%]">
            <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[300%] h-full bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.15)_0%,_transparent_70%)] blur-[100px]" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-[80%] bg-gradient-to-b from-white/10 to-transparent blur-md" />
          </div>
        ))}
      </div>

      {/* Stadium Structure (Dark Panels) */}
      <div className="absolute top-0 left-0 right-0 h-[40%] bg-gradient-to-b from-black/80 to-transparent z-[1]" />

      {/* Crowd Silhouettes (Higher Fidelity) */}
      <div className="absolute bottom-0 left-0 right-0 h-[30%] opacity-[0.08] pointer-events-none">
        <motion.div
          animate={variant === 'boundary' || variant === 'six' || variant === 'win' ? { y: [0, -10, 0] } : {}}
          transition={{ duration: 0.3, repeat: (variant === 'win' ? Infinity : 3) }}
          className="w-full h-full"
        >
          <svg width="100%" height="100%" viewBox="0 0 1000 100" preserveAspectRatio="none">
            <pattern id="crowd-v2" x="0" y="0" width="30" height="100" patternUnits="userSpaceOnUse">
               <circle cx="15" cy="40" r="10" fill="white" />
               <rect x="5" cy="55" width="20" height="40" rx="8" fill="white" />
            </pattern>
            <rect width="100%" height="100%" fill="url(#crowd-v2)" />
          </svg>
        </motion.div>
      </div>

      {/* Atmospheric Particles */}
      <FogLayer color={variant === 'wicket' ? '#7f1d1d' : '#0f172a'} opacity={0.4} />
      <ParticleSystem type="dust" count={120} minSize={1} maxSize={2} speed={0.3} opacity={0.2} />

      {/* Dynamic Flashes */}
      <AnimatePresence>
        {variant === 'wicket' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-red-900/40 z-10 pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Celebrations */}
      {(variant === 'boundary' || variant === 'six' || variant === 'win') && (
        <ParticleSystem
          type="sparkles"
          count={100}
          colors={['#fbbf24', '#ffffff', '#3b82f6']}
          speed={2}
        />
      )}
    </div>
  );
};

export default CricketStadium;
