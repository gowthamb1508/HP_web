import React from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import BubbleBackground from '../elements/BubbleBackground';
import { motion } from 'framer-motion';

interface CyberArenaProps {
  variant?: 'normal' | 'win' | 'lose' | 'dashboard';
}

const CyberArena: React.FC<CyberArenaProps> = ({ variant = 'normal' }) => {
  return (
    <div className={`fixed inset-0 z-0 overflow-hidden ${variant === 'dashboard' ? 'bg-[#0A0A0F]' : 'bg-[#050816]'}`}>
      {/* Grid Floor */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none"
           style={{
             backgroundImage: variant === 'dashboard'
               ? 'linear-gradient(rgba(0, 229, 255, 0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 0, 127, 0.16) 1px, transparent 1px)'
               : 'linear-gradient(rgba(99, 102, 241, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.2) 1px, transparent 1px)',
             backgroundSize: '40px 40px',
             perspective: '500px',
             transform: 'rotateX(60deg) translateY(-200px) scale(2)'
           }}
      />

      {/* Cyber Bubbles - Neon Variant */}
      <BubbleBackground
        count={15}
        minSize={60}
        maxSize={150}
        opacity={0.05}
        color={variant === 'dashboard' ? '0, 229, 255' : '99, 102, 241'}
      />

      {/* Rotating Geometric Shapes */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
         {[...Array(3)].map((_, i) => (
           <motion.div
             key={i}
             animate={{ rotate: 360 }}
             transition={{ duration: 20 + i * 10, repeat: Infinity, ease: "linear" }}
             className={`absolute border-2 rounded-full ${variant === 'dashboard' ? (i % 2 === 0 ? 'border-cyan-400' : 'border-pink-500') : 'border-indigo-500'}`}
             style={{ width: 400 + i * 200, height: 400 + i * 200, borderStyle: i % 2 === 0 ? 'solid' : 'dashed' }}
           />
         ))}
      </div>

      {/* Laser Lines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: '-100%', y: `${20 * i}%` }}
            animate={{ x: '200%' }}
            transition={{ duration: 3, delay: i * 0.5, repeat: Infinity, ease: "linear" }}
            className={`h-[1px] w-full blur-[1px] ${variant === 'dashboard' ? 'bg-gradient-to-r from-transparent via-cyan-400 to-pink-500' : 'bg-gradient-to-r from-transparent via-blue-500 to-transparent'}`}
          />
        ))}
      </div>

      {/* Energy Particles */}
      <ParticleSystem
        type="energy"
        count={30}
        colors={variant === 'dashboard' ? ['#00E5FF', '#FF007F', '#38BDF8'] : ['#6366f1', '#a855f7', '#06b6d4']}
        speed={1.5}
        opacity={variant === 'win' ? 0.8 : 0.4}
      />

      {/* Win State: Pulse Glow */}
      {variant === 'win' && (
        <motion.div
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute inset-0 bg-blue-500/20 blur-[100px] pointer-events-none"
        />
      )}
    </div>
  );
};

export default CyberArena;
