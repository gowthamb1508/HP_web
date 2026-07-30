import React from 'react';
import { motion } from 'framer-motion';

const LightningPulse: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center">
      <svg width="200" height="400" viewBox="0 0 200 400" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-60 blur-[1px]">
        <motion.path
          d="M120 0L40 180H100L20 400L180 160H110L160 0H120Z"
          fill="url(#lightningGradient)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: [0, 1, 1, 0],
            opacity: [0, 1, 0.8, 0],
            scale: [0.95, 1.05, 1],
            filter: ["brightness(1) blur(2px)", "brightness(2) blur(4px)", "brightness(1) blur(2px)"]
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            repeatDelay: 2,
            ease: "easeInOut"
          }}
        />
        <defs>
          <linearGradient id="lightningGradient" x1="100" y1="0" x2="100" y2="400" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366f1" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>

      {/* Radial center glow */}
      <motion.div
        animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
        transition={{ duration: 1, repeat: Infinity }}
        className="absolute w-64 h-64 bg-blue-500/20 blur-[100px] rounded-full"
      />
    </div>
  );
};

export default LightningPulse;
