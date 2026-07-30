import React from 'react';
import { motion } from 'framer-motion';
import HandAnimation, { HandPhase } from '../ui/HandAnimation';

interface AnimatedHandRevealerProps {
  userMove: number | string | null;
  cpuMove: number | string | null;
  phase: HandPhase;
  userLabel?: string;
  cpuLabel?: string;
  isUserOut?: boolean;
  isCpuOut?: boolean;
  onRevealComplete?: () => void;
}

const AnimatedHandRevealer: React.FC<AnimatedHandRevealerProps> = ({
  userMove,
  cpuMove,
  phase,
  isUserOut = false,
  isCpuOut = false,
}) => {
  const symbolMap: Record<string | number, string> = {
    1: '☝️', 2: '✌️', 3: '🤟', 4: '🖖', 5: '✋', 6: '✊',
    'rock': '✊', 'paper': '✋', 'scissors': '✌️',
    'fist': '✊'
  };

  return (
    <div className="relative w-full flex items-center justify-center gap-12 md:gap-32 h-80">
      {/* Bot Hand (Left style) */}
      <div className="flex flex-col items-center">
         <HandAnimation
           phase={phase}
           symbol={cpuMove ? (symbolMap[cpuMove] || '✊') : '✊'}
           side="left"
           isWinner={isCpuOut === false && phase === 'reveal' && userMove === cpuMove} // Logic depends on usage, but for generic, let's keep simple
           isLoser={isCpuOut}
         />
      </div>

      {/* VS Decor */}
      <div className="flex flex-col items-center">
        <div className="text-4xl font-black italic text-white/5 tracking-tighter select-none">VERSUS</div>
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-1 h-20 bg-gradient-to-b from-transparent via-white/10 to-transparent"
        />
      </div>

      {/* User Hand (Right style) */}
      <div className="flex flex-col items-center">
         <HandAnimation
           phase={phase}
           symbol={userMove ? (symbolMap[userMove] || '✊') : '✊'}
           side="right"
           isLoser={isUserOut}
         />
      </div>
    </div>
  );
};

export default AnimatedHandRevealer;
