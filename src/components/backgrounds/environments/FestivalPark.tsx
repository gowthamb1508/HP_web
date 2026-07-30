import React from 'react';
import ParticleSystem from '../elements/ParticleSystem';
import BubbleBackground from '../elements/BubbleBackground';
import { CloudLayer } from '../elements/AtmosphericLayers';
import { motion } from 'framer-motion';

const FestivalPark: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-sky-400 to-sky-200">
      {/* Sun Glow */}
      <div className="absolute top-12 right-12 w-64 h-64 bg-yellow-100/30 blur-[100px] rounded-full" />

      {/* Drifting Clouds */}
      <CloudLayer count={6} opacity={0.4} />

      {/* Bubbles / Floating Magic - Sunny Variant */}
      <BubbleBackground
        count={20}
        minSize={20}
        maxSize={60}
        opacity={0.3}
        color="255, 255, 255"
      />

      {/* Sparkles */}
      <ParticleSystem
        type="sparkles"
        count={50}
        colors={['#ffffff', '#fef3c7', '#bfdbfe']}
        speed={1}
        opacity={0.5}
      />

      {/* Ground Grass Glow */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-emerald-500/20 to-transparent" />

      {/* Occasional Balloon */}
      <div className="absolute inset-0 pointer-events-none">
         {[...Array(3)].map((_, i) => (
           <motion.div
             key={i}
             initial={{ y: '120vh', x: `${20 + i * 30}%` }}
             animate={{ y: '-20vh' }}
             transition={{ duration: 30 + i * 10, repeat: Infinity, delay: i * 5 }}
             className="w-12 h-16 bg-red-400/50 rounded-[50%_50%_50%_50%_/_40%_40%_60%_60%] blur-[2px]"
           />
         ))}
      </div>
    </div>
  );
};

export default FestivalPark;
