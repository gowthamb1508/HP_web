import React from 'react';
import { motion } from 'framer-motion';

const SYMBOLS: Record<number | string, string> = {
  0: '✊',
  1: '☝️',
  2: '✌️',
  3: '🤟',
  4: '🖖',
  5: '✋',
  6: '👍',
  'rock': '✊',
  'paper': '✋',
  'scissors': '✌️'
};

export type HandPhase = 'hidden' | 'ready' | 'shaking' | 'reveal' | 'swing';

interface HandAnimationProps {
  isPlayer?: boolean;
  move?: number | string | null;
  isRevealed?: boolean;
  isOut?: boolean;
  isShaking?: boolean;
  phase?: HandPhase;
  side?: 'left' | 'right' | string;
  isWinner?: boolean;
  isLoser?: boolean;
  symbol?: string;
}

const HandAnimation: React.FC<HandAnimationProps> = ({
  isPlayer = true,
  move,
  isRevealed = false,
  isOut = false,
  isShaking = false,
  phase,
  side,
  isWinner = false,
  isLoser = false,
  symbol
}) => {
  // Map props for versatility across different games (HandCricket vs RPS)
  const resolvedSide = side || (isPlayer ? 'right' : 'left');
  const isLeftSide = resolvedSide === 'left';

  const currentSymbol = symbol || (isRevealed && move !== null ? SYMBOLS[move!] : '✊');
  const resolvedShaking = isShaking || phase === 'shaking' || phase === 'swing';
  const resolvedRevealed = isRevealed || phase === 'reveal';

  return (
    <div className={`relative flex flex-col items-center ${!isLeftSide ? 'items-end' : 'items-start'}`}>
      <motion.div
        initial={{
          x: isLeftSide ? -500 : 500,
          opacity: 0,
          rotate: isLeftSide ? 30 : -30
        }}
        animate={{
          x: resolvedShaking ? (isLeftSide ? [0, 40, 0] : [0, -40, 0]) : 0,
          y: resolvedShaking ? [0, -10, 0] : 0,
          opacity: 1,
          rotate: 0,
          scale: resolvedRevealed && !isOut && !isLoser ? 1.4 : (isOut || isLoser ? 0.8 : 1),
        }}
        transition={resolvedShaking ? { duration: 0.25, repeat: Infinity, ease: "linear" } : { type: 'spring', damping: 12, stiffness: 100 }}
        className={`relative z-20 flex items-center justify-center w-[min(42vw,28rem)] h-36 sm:h-44 lg:h-56 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] border-2 sm:border-4
          ${isOut || isLoser ? 'bg-red-600/40 border-red-500 shadow-[0_0_50px_rgba(239,68,68,0.4)]' :
            isWinner ? 'bg-green-600/40 border-green-500 shadow-[0_0_50px_rgba(34,197,94,0.4)]' :
            'bg-gradient-to-r from-white/10 to-transparent border-white/10 backdrop-blur-xl'}
          ${!isLeftSide ? 'flex-row-reverse rounded-l-full' : 'flex-row rounded-r-full'}
        `}
      >
        {/* Wrist/Watchband Detail */}
        <div className={`flex flex-col items-center justify-center w-36 h-full border-white/10
          ${!isLeftSide ? 'bg-blue-600/40 border-l-2' : 'bg-red-600/40 border-r-2'}
        `}>
           <div className={`w-14 h-20 rounded-xl mb-2 border-2 ${!isLeftSide ? 'bg-black/80 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-black border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`} />
           <span className="text-[9px] font-black tracking-[0.4em] text-white/60 uppercase">{!isLeftSide ? 'PLAYER' : 'BOT'}</span>
        </div>

        {/* Hand Move Symbol */}
        <div className="flex-1 flex items-center justify-center">
          <motion.span
            key={currentSymbol}
            initial={{ scale: 0.5, opacity: 0, rotate: !isLeftSide ? 10 : -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            className="text-[6rem] sm:text-[8rem] lg:text-[12rem] drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] filter brightness-110"
          >
            {currentSymbol}
          </motion.span>
        </div>

        {/* Energy Pulse during reveal */}
        {resolvedRevealed && !isOut && !isLoser && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 0.4, 0], scale: [1, 2, 1.5] }}
            className={`absolute inset-0 z-10 blur-[80px] ${!isLeftSide ? 'bg-blue-400' : 'bg-red-400'}`}
          />
        )}
      </motion.div>

      {/* Realistic shadow below hand */}
      <div className="w-[80%] h-8 bg-black/60 blur-2xl rounded-full mt-6 opacity-40 mx-auto" />
    </div>
  );
};

export default HandAnimation;
