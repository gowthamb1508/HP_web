import React from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import { motion } from 'framer-motion';

interface SportsArenaProps {
  variant?: 'normal' | 'win' | 'lose';
}

const SportsArena: React.FC<SportsArenaProps> = ({ variant = 'normal' }) => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#0f172a]">
      {/* Floor Reflections */}
      <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-slate-900 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-500/20 shadow-[0_0_20px_rgba(59,130,246,0.3)]" />

      {/* Moving Spotlights */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
         {[...Array(2)].map((_, i) => (
           <motion.div
             key={i}
             animate={{ x: ['-20%', '20%', '-20%'], rotate: [10, -10, 10] }}
             transition={{ duration: 10 + i * 5, repeat: Infinity, ease: "easeInOut" }}
             className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-64 h-[200%] bg-gradient-to-b from-blue-400 to-transparent blur-[60px]"
             style={{ transformOrigin: 'top center' }}
           />
         ))}
      </div>

      {/* LED Display (Animated Bars) */}
      <div className="absolute top-12 left-0 right-0 h-24 flex gap-1 opacity-20 px-12 pointer-events-none">
         {[...Array(40)].map((_, i) => (
           <motion.div
             key={i}
             animate={{ height: ['20%', '100%', '20%'] }}
             transition={{ duration: 1 + Math.random(), repeat: Infinity, delay: Math.random() }}
             className="flex-1 bg-blue-600 rounded-t-lg"
           />
         ))}
      </div>

      {/* Particles */}
      <ParticleSystem type="sparkles" count={40} colors={['#ffffff', '#3b82f6']} opacity={0.2} />

      {/* Win State */}
      {variant === 'win' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 pointer-events-none"
        >
          <ParticleSystem type="stars" count={100} colors={['#fbbf24', '#ffffff']} speed={1.5} />
        </motion.div>
      )}
    </div>
  );
};

export default SportsArena;
