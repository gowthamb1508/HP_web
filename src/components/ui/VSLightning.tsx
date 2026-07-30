import React from 'react';
import { motion } from 'framer-motion';

const VSLightning: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex items-center justify-center overflow-hidden">
      <svg width="400" height="600" viewBox="0 0 400 600" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-50 blur-[1px]">
        {/* Primary Bolt */}
        <motion.path
          d="M220 0L140 280H210L100 600L280 320H190L260 0H220Z"
          fill="url(#lightningGradient)"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: [0, 1, 1, 0],
            opacity: [0, 1, 0.8, 0],
            scale: [0.98, 1.02, 1],
            filter: ["brightness(1) blur(2px)", "brightness(2) blur(4px)", "brightness(1) blur(2px)"]
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            repeatDelay: 2.5,
            ease: "easeInOut"
          }}
        />

        {/* Secondary Spark */}
        <motion.path
          d="M260 50L200 220H270L150 400L240 200H180L230 50H260Z"
          fill="url(#lightningGradient)"
          className="opacity-40"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            pathLength: [0, 1, 0],
            opacity: [0, 0.6, 0],
          }}
          transition={{
            duration: 0.4,
            repeat: Infinity,
            repeatDelay: 3.5,
            ease: "linear"
          }}
        />

        <defs>
          <linearGradient id="lightningGradient" x1="200" y1="0" x2="200" y2="600" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366f1" />
            <stop offset="0.5" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      </svg>

      {/* Radial center glow */}
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute w-96 h-96 bg-blue-500/20 blur-[120px] rounded-full"
      />
    </div>
  );
};

export default VSLightning;
