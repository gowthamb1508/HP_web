import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type ArmPhase = 'hidden' | 'ready' | 'swing' | 'reveal';

interface ArmAnimationProps {
  phase: ArmPhase;
  symbol?: string;
  position?: 'bottom-left' | 'bottom-right' | 'top-center';
  isOut?: boolean;
}

const ArmAnimation: React.FC<ArmAnimationProps> = ({
  phase,
  symbol = '✊',
  position = 'bottom-right',
  isOut = false
}) => {
  const isLeft = position === 'bottom-left';

  const getVariants = () => {
    // Cinematic Face-to-Face positioning
    return {
      hidden: {
        x: isLeft ? -400 : 400,
        y: 200,
        rotate: isLeft ? -30 : 30,
        opacity: 0
      },
      ready: {
        x: isLeft ? -100 : 100,
        y: 100,
        rotate: isLeft ? -15 : 15,
        opacity: 1,
        transition: { type: 'spring', damping: 20, stiffness: 80 }
      },
      swing: {
        x: isLeft ? [-100, -120, -80, -100] : [100, 120, 80, 100],
        y: [100, 130, 70, 100],
        transition: { duration: 0.5, repeat: Infinity, ease: "easeInOut" }
      },
      reveal: {
        x: isLeft ? 50 : -50, // Move significantly towards center for impact
        y: 0,
        scale: 1.3,
        rotate: 0,
        transition: { type: 'spring', damping: 10, stiffness: 150 }
      }
    };
  };

  return (
    <div className="relative flex items-center justify-center">
      {/* Energy Aura behind hand */}
      <AnimatePresence>
        {phase === 'swing' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.4, scale: 1.2 }}
            exit={{ opacity: 0 }}
            className={`absolute inset-[-50%] blur-[80px] rounded-full z-0 ${isLeft ? 'bg-red-500' : 'bg-blue-500'}`}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial="hidden"
        animate={phase}
        variants={getVariants()}
        className={`relative w-48 h-[36rem] md:w-64 md:h-[42rem] rounded-[3rem] md:rounded-[4rem] flex flex-col items-center shadow-2xl transition-all duration-300 z-10 ${
          isOut
            ? 'bg-red-900/40 border-4 border-red-500 shadow-[0_0_100px_rgba(239,68,68,0.6)]'
            : 'bg-gradient-to-b from-orange-100/20 via-orange-200/10 to-transparent border-2 border-white/10 backdrop-blur-md'
        }`}
        style={{
           background: isOut ? undefined : `linear-gradient(to bottom, ${isLeft ? '#ff7e5f, #feb47b' : '#6a11cb, #2575fc'})`,
           boxShadow: `0 20px 80px ${isLeft ? 'rgba(255,100,100,0.3)' : 'rgba(100,100,255,0.3)'}`
        }}
      >
        {/* Realistic Muscle/Skin Detail Overlay */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] opacity-20 mix-blend-overlay rounded-inherit" />

        {/* Cinematic Lighting Highlights */}
        <div className={`absolute top-0 ${isLeft ? 'right-0' : 'left-0'} w-1/2 h-full bg-gradient-to-r from-white/20 to-transparent blur-2xl`} />

        {/* Sleeve/Wristband Detail */}
        <div className="absolute bottom-0 w-full h-[60%] bg-black/40 backdrop-blur-xl border-t border-white/10 rounded-b-inherit flex flex-col items-center pt-8">
           <div className="w-4/5 h-[1px] bg-white/20 mb-4" />
           <div className="text-[10px] font-black text-white/30 uppercase tracking-[1em]">PRO ATHLETE</div>
        </div>

        {/* Hand Symbol */}
        <div className={`flex-1 flex items-center justify-center text-[10rem] md:text-[12rem] relative z-20 pb-40`}>
          <AnimatePresence mode="wait">
            <motion.span
              key={phase === 'reveal' ? symbol : 'closed'}
              initial={{ scale: 0, opacity: 0, rotate: isLeft ? -20 : 20 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              className="drop-shadow-[0_40px_60px_rgba(0,0,0,0.6)] filter brightness-110"
            >
              {phase === 'reveal' ? symbol : '✊'}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Reveal Impact Effects */}
        {phase === 'reveal' && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 2 }}
              className={`absolute inset-0 rounded-full blur-[120px] -z-10 ${isLeft ? 'bg-red-500/60' : 'bg-blue-400/60'}`}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: [1, 0], scale: 4 }}
              transition={{ duration: 0.8 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 border-8 border-white rounded-full"
            />
          </>
        )}
      </motion.div>
    </div>
  );
};

export default ArmAnimation;
