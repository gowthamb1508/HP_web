import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type HandPhase = 'hidden' | 'ready' | 'shake' | 'reveal' | 'closed';

interface HandAnimationProps {
  phase: HandPhase;
  symbol: string;
  side?: 'left' | 'right';
  isWinner?: boolean;
  isLoser?: boolean;
}

const HandAnimation: React.FC<HandAnimationProps> = ({
  phase,
  symbol,
  side = 'left',
  isWinner = false,
  isLoser = false
}) => {
  const isLeft = side === 'left';

  const getVariants = () => {
    return {
      hidden: {
        y: 800,
        x: isLeft ? -300 : 300,
        rotate: isLeft ? -45 : 45,
        opacity: 0,
        scale: 0.5
      },
      ready: {
        y: 0,
        x: 0,
        rotate: isLeft ? -10 : 10,
        opacity: 1,
        scale: 1,
        transition: {
          type: 'spring',
          damping: 20,
          stiffness: 80,
        }
      },
      closed: {
        y: 0,
        x: 0,
        rotate: isLeft ? -5 : 5,
        opacity: 1,
        scale: 1,
        transition: { type: 'spring', damping: 25, stiffness: 100 }
      },
      shake: {
        x: isLeft ? [0, -15, 15, -10, 10, 0] : [0, 15, -15, 10, -10, 0],
        y: [0, -8, 8, -4, 4, 0],
        rotate: isLeft ? [-10, -12, -8, -10] : [10, 12, 8, 10],
        transition: { duration: 0.25, repeat: Infinity, ease: "linear" }
      },
      reveal: {
        y: isWinner ? -80 : isLoser ? 150 : 0,
        x: isLeft ? 100 : -100,
        scale: isWinner ? 1.6 : isLoser ? 0.8 : 1.3,
        rotate: 0,
        filter: isLoser ? 'grayscale(0.6) brightness(0.4)' : 'grayscale(0) brightness(1.1)',
        transition: {
          type: 'spring',
          damping: 10,
          stiffness: 120,
          scale: { duration: 0.4 }
        }
      }
    };
  };

  return (
    <div className="relative flex items-end justify-center h-full">
      {/* Background Energy Aura */}
      <AnimatePresence>
        {(phase === 'shake' || phase === 'reveal') && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{
               opacity: isWinner ? 0.9 : 0.4,
               scale: isWinner ? 2.5 : 1.8,
               filter: isWinner ? 'blur(50px)' : 'blur(100px)'
            }}
            exit={{ opacity: 0 }}
            className={`absolute inset-[-80%] rounded-full z-0 pointer-events-none transition-colors duration-500 ${
              isWinner ? 'bg-gold-500/40 shadow-[0_0_150px_#eab308]' :
              isLeft ? 'bg-blue-600/30' : 'bg-red-600/30'
            }`}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial="hidden"
        animate={phase}
        variants={getVariants()}
        className={`relative w-80 h-[50rem] md:w-96 md:h-[60rem] rounded-[5rem] flex flex-col items-center shadow-[0_0_80px_rgba(0,0,0,0.8)] transition-all duration-300 z-10 overflow-hidden ${
          isWinner
            ? 'border-[6px] border-gold-400 shadow-[0_0_100px_rgba(234,179,8,0.4)]'
            : 'border-2 border-white/10'
        }`}
        style={{
           background: isWinner
             ? 'linear-gradient(to bottom, rgba(234,179,8,0.3), rgba(0,0,0,0.8))'
             : `linear-gradient(to bottom, ${isLeft ? 'rgba(59,130,246,0.2)' : 'rgba(239,68,68,0.2)'}, rgba(0,0,0,0.9))`,
           backdropFilter: 'blur(30px)'
        }}
      >
        {/* Breathing Animation Layer */}
        <motion.div
           animate={{ scale: [1, 1.02, 1], opacity: [0.1, 0.2, 0.1] }}
           transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
           className="absolute inset-0 bg-white pointer-events-none"
        />

        {/* Global Lighting Highlight */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

        {/* Arm Sleeve / Body */}
        <div className="absolute bottom-0 w-full h-[70%] bg-black/60 backdrop-blur-2xl border-t-2 border-white/10 flex flex-col items-center pt-16">
           <div className={`w-3/4 h-[4px] mb-8 rounded-full ${isLeft ? 'bg-blue-500' : 'bg-red-500'}`} />
           <div className={`text-sm font-black uppercase tracking-[1.5em] mb-4 ${isLeft ? 'text-blue-400' : 'text-red-400'}`}>
              {isLeft ? 'PLAYER ONE' : 'CPU ELITE'}
           </div>
           <div className="w-16 h-16 rounded-2xl border border-white/5 bg-white/5 flex items-center justify-center">
              <span className="text-white/20 font-black italic">{isLeft ? '01' : '02'}</span>
           </div>
        </div>

        {/* Hand Gesture */}
        <div className="flex-1 flex items-center justify-center relative z-20 pb-48">
          <AnimatePresence mode="wait">
            <motion.div
              key={phase === 'reveal' ? symbol : 'closed'}
              initial={{ scale: 0.4, opacity: 0, rotate: isLeft ? -30 : 30 }}
              animate={{
                scale: 1.2,
                opacity: 1,
                rotate: 0,
                filter: isWinner ? 'brightness(1.8) drop-shadow(0 0 60px #eab308)' : 'brightness(1)'
              }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="text-[15rem] md:text-[20rem] select-none filter drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]"
            >
              {phase === 'reveal' ? symbol : '✊'}
            </motion.div>
          </AnimatePresence>

          {/* Winner Sparkle particles */}
          {isWinner && (
             <motion.div
               animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="absolute inset-0 bg-gold-400/20 rounded-full blur-[100px]"
             />
          )}
        </div>

        {/* Impact Flash */}
        {phase === 'reveal' && (
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: [1, 0] }}
             transition={{ duration: 0.2 }}
             className="absolute inset-0 z-50 bg-white"
           />
        )}
      </motion.div>
    </div>
  );
};

export default HandAnimation;
