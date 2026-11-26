import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LuX, LuRotateCcw, LuSparkles, LuZap, LuStar } from 'react-icons/lu';
import { FaCoins, FaGem } from 'react-icons/fa';
import confetti from 'canvas-confetti';
import { audioManager } from '../../services/audio';

interface LuckySpinProps {
  onClose: () => void;
  onWin: (reward: any) => void;
}

const LuckySpin: React.FC<LuckySpinProps> = ({ onClose, onWin }) => {
  const [isSpinning, setIsFlipping] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [reward, setReward] = useState<any>(null);

  const rewards = [
    { label: '500 COINS', icon: <FaCoins className="text-yellow-500" />, color: '#fbbf24', value: { coins: 500 } },
    { label: '50 DIAMONDS', icon: <FaGem className="text-cyan-400" />, color: '#22d3ee', value: { diamonds: 50 } },
    { label: 'X2 XP BOOST', icon: <LuZap className="text-blue-400" />, color: '#3b82f6', value: { boost: 'xp' } },
    { label: 'LEGEND BALL', icon: <LuStar className="text-purple-500" />, color: '#a855f7', value: { item: 'legend_ball' } },
    { label: '100 COINS', icon: <FaCoins className="text-yellow-500" />, color: '#fbbf24', value: { coins: 100 } },
    { label: '10 DIAMONDS', icon: <FaGem className="text-cyan-400" />, color: '#22d3ee', value: { diamonds: 10 } },
    { label: 'COMMON CRATE', icon: <LuSparkles className="text-slate-400" />, color: '#94a3b8', value: { item: 'common_crate' } },
    { label: 'JACKPOT', icon: <LuStar className="text-gold-500" />, color: '#f59e0b', value: { diamonds: 500, coins: 5000 } },
  ];

  const handleSpin = () => {
    if (isSpinning) return;

    setIsFlipping(true);
    audioManager.playSfx('click');

    const newRotation = rotation + 1800 + Math.random() * 360;
    setRotation(newRotation);

    setTimeout(() => {
      setIsFlipping(false);
      const finalAngle = newRotation % 360;
      const index = Math.floor(((360 - finalAngle) % 360) / (360 / rewards.length));
      const won = rewards[index];
      setReward(won);
      onWin(won.value);
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      audioManager.playSfx('score');
    }, 4000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-xl p-6"
    >
      <div className="relative w-full max-w-2xl glass-card rounded-[4rem] p-12 border-2 border-white/10 flex flex-col items-center shadow-[0_0_100px_rgba(58,141,255,0.2)]">
        <button onClick={onClose} className="absolute top-10 right-10 text-slate-500 hover:text-white transition-colors"><LuX size={32} /></button>

        <h2 className="text-5xl font-black italic tracking-tighter uppercase mb-2">Lucky Spin</h2>
        <p className="text-blue-500 font-bold uppercase tracking-[0.4em] text-xs mb-16">Try your luck in the neural vault</p>

        {/* The Wheel */}
        <div className="relative w-96 h-96 mb-16">
           <motion.div
             animate={{ rotate: rotation }}
             transition={{ duration: 4, ease: "circOut" }}
             className="w-full h-full rounded-full border-8 border-white/10 relative overflow-hidden shadow-2xl"
             style={{ background: 'conic-gradient(#05070E 0%, #0A0C16 100%)' }}
           >
              {rewards.map((r, i) => (
                 <div
                   key={i}
                   className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-1/2 origin-bottom flex flex-col items-center pt-8"
                   style={{ transform: `translateX(-50%) rotate(${i * (360/rewards.length)}deg)` }}
                 >
                    <div className="text-2xl mb-2">{r.icon}</div>
                    <span className="text-[7px] font-black text-white/40 uppercase tracking-widest rotate-180" style={{ writingMode: 'vertical-rl' }}>{r.label}</span>
                 </div>
              ))}
           </motion.div>

           {/* Center Pin */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-full border-4 border-blue-600 shadow-2xl z-20 flex items-center justify-center">
              <LuRotateCcw className="text-blue-600" size={20} />
           </div>

           {/* Pointer */}
           <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-30">
              <div className="w-8 h-10 bg-white clip-path-triangle shadow-2xl" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
           </div>
        </div>

        <button
          onClick={handleSpin}
          disabled={isSpinning}
          className={`px-20 h-20 rounded-[2rem] font-black italic text-2xl tracking-widest transition-all shadow-2xl ${isSpinning ? 'bg-white/5 text-slate-700' : 'bg-blue-600 text-white hover:scale-105 active:scale-95 shadow-blue-900/40'}`}
        >
          {isSpinning ? 'SPINNING...' : 'SPIN NOW'}
        </button>

        <AnimatePresence>
           {reward && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute inset-0 bg-[#05070E]/95 rounded-[4rem] flex flex-col items-center justify-center z-50 p-12 text-center"
              >
                 <LuSparkles size={80} className="text-gold-500 mb-8 animate-pulse" />
                 <h3 className="text-xs font-black text-blue-400 tracking-[0.5em] mb-4 uppercase">CONGRATULATIONS!</h3>
                 <h4 className="text-5xl font-black italic text-white uppercase tracking-tighter mb-8">YOU WON {reward.label}</h4>
                 <div className="w-32 h-32 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-6xl mb-12 shadow-2xl">
                    {reward.icon}
                 </div>
                 <button onClick={() => setReward(null)} className="px-12 h-16 bg-white text-black rounded-2xl font-black text-sm tracking-widest uppercase">COLLECT REWARD</button>
              </motion.div>
           )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default LuckySpin;
