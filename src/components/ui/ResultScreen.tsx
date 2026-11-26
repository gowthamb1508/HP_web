import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LuZap, LuCoins, LuShare2, LuRotateCcw, LuAward } from 'react-icons/lu';
import { FaHome } from 'react-icons/fa';
import Lottie from 'lottie-react';
import confetti from 'canvas-confetti';
import { audioManager } from '../../services/audio';

interface Stat {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

interface ResultScreenProps {
  winner: { name: string; avatar?: string; isUser: boolean };
  title: string; // "VICTORY" or "DEFEAT"
  stats: Stat[];
  xpEarned: number;
  coinsEarned: number;
  onPlayAgain: () => void;
  onHome: () => void;
  currentXp: number;
  level: number;
}

const ResultScreen: React.FC<ResultScreenProps> = ({
  winner,
  title,
  stats,
  xpEarned,
  coinsEarned,
  onPlayAgain,
  onHome,
  currentXp,
  level
}) => {
  const [celebrationData, setCelebrationData] = useState<any>(null);
  const [showContent, setShowContent] = useState(false);
  const isVictory = title.toLowerCase().includes('victory') || title.toLowerCase().includes('win');

  const xpMax = 500;
  const initialXpPercent = (currentXp / xpMax) * 100;
  const finalXpPercent = ((currentXp + xpEarned) % xpMax / xpMax) * 100;
  const isLevelUp = (currentXp + xpEarned) >= xpMax;

  useEffect(() => {
    const lottieUrl = isVictory
      ? 'https://assets10.lottiefiles.com/packages/lf20_u4j3tazc.json' // Fireworks
      : 'https://assets5.lottiefiles.com/packages/lf20_q77pbgm1.json'; // Subtle rain/defeat

    fetch(lottieUrl)
      .then(res => res.json())
      .then(data => setCelebrationData(data))
      .catch(err => console.error(err));

    const timer = setTimeout(() => {
      setShowContent(true);
      audioManager.playSfx(isVictory ? 'victory' : 'defeat');
    }, 500);

    return () => clearTimeout(timer);
  }, [isVictory]);

  useEffect(() => {
    if (!isVictory) return

    const duration = 4500
    const endTime = Date.now() + duration
    const interval = window.setInterval(() => {
      const remaining = endTime - Date.now()
      if (remaining <= 0) {
        window.clearInterval(interval)
        return
      }

      const particleCount = Math.max(12, 45 * (remaining / duration))
      confetti({
        particleCount,
        spread: 75,
        startVelocity: 42,
        origin: { x: 0.08, y: 0.62 },
        colors: ['#facc15', '#ffffff', '#38bdf8', '#a855f7'],
        zIndex: 300,
      })
      confetti({
        particleCount,
        spread: 75,
        startVelocity: 42,
        origin: { x: 0.92, y: 0.62 },
        colors: ['#facc15', '#ffffff', '#38bdf8', '#a855f7'],
        zIndex: 300,
      })
    }, 250)

    return () => window.clearInterval(interval)
  }, [isVictory])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#020617]/90 backdrop-blur-xl overflow-hidden">
      {/* Stadium Background Theme */}
      <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]" />

      {/* Background Lottie (Fireworks/Confetti) */}
      <div className="absolute inset-0 pointer-events-none opacity-60 scale-150 z-10">
        {celebrationData && <Lottie animationData={celebrationData} loop={isVictory} />}
      </div>

      <AnimatePresence>
        {showContent && (
          <motion.div
            initial={{ scale: 0.7, opacity: 0, y: 100 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', damping: 15, stiffness: 100 }}
            className="relative w-full max-w-2xl glass-card rounded-[4rem] p-10 md:p-14 border-2 border-white/10 text-center shadow-[0_0_150px_rgba(0,0,0,0.6)]"
          >
            {/* Title Section */}
            <motion.div
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5, type: 'spring' }}
              className="mb-14"
            >
               <h1 className={`text-7xl md:text-8xl font-black italic tracking-tighter uppercase drop-shadow-[0_0_30px_rgba(255,255,255,0.3)] ${
                 isVictory ? 'text-white' : 'text-red-500'
               }`}>
                 {title}
               </h1>
               <div className="h-1.5 w-48 bg-gradient-to-r from-transparent via-white/20 to-transparent mx-auto mt-4" />
               {isVictory && (
                 <motion.p
                   initial={{ opacity: 0, y: 16, scale: 0.85 }}
                   animate={{ opacity: 1, y: [0, -4, 0], scale: [1, 1.04, 1] }}
                   transition={{ delay: 0.35, duration: 1.8, repeat: Infinity, repeatType: 'reverse' }}
                   className="mt-5 text-lg md:text-2xl font-black italic uppercase tracking-[0.18em] text-gold-400 drop-shadow-[0_0_24px_rgba(250,204,21,0.7)]"
                 >
                   Congratulations, {winner.name}!
                 </motion.p>
               )}
            </motion.div>

            {/* Winner MVP Badge */}
            <div className="relative mb-16">
               <motion.div
                 initial={{ rotate: -20, scale: 0 }}
                 animate={{ rotate: 0, scale: 1 }}
                 transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
                 className="relative w-44 h-44 mx-auto"
               >
                 <div className={`w-full h-full rounded-full border-8 border-white p-1 shadow-2xl relative z-10 overflow-hidden ${
                   isVictory ? 'bg-gold-500' : 'bg-slate-800'
                 }`}>
                    {winner.avatar ? (
                      <img src={winner.avatar} className="w-full h-full object-cover rounded-full" alt="Winner" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl text-white">
                        <LuAward />
                      </div>
                    )}
                 </div>

                 {/* MVP Label */}
                 <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20 bg-white text-gold-600 px-8 py-1.5 rounded-full font-black text-2xl italic border-4 border-gold-500 shadow-2xl"
                 >
                   MVP
                 </motion.div>

                 {/* Halo Glow */}
                 <div className="absolute inset-[-20%] bg-gold-500/20 blur-[80px] rounded-full -z-10 animate-pulse" />
               </motion.div>
            </div>

            {/* Rewards Section */}
            <div className="flex justify-center gap-6 mb-12">
               <RewardBadge icon={<LuZap />} value={xpEarned} label="XP" color="blue" delay={0.6} />
               <RewardBadge icon={<LuCoins />} value={coinsEarned} label="COINS" color="gold" delay={0.8} />
            </div>

            {/* XP Progress Dashboard */}
            <div className="max-w-md mx-auto mb-14">
               <div className="flex justify-between text-[10px] font-black text-slate-500 tracking-[0.3em] uppercase mb-2">
                 <span>Level {isLevelUp ? level + 1 : level}</span>
                 <span>{currentXp + xpEarned} / {xpMax}</span>
               </div>
               <div className="h-5 w-full bg-white/5 rounded-full overflow-hidden border-2 border-white/10 relative p-1 shadow-inner">
                  <motion.div
                    initial={{ width: `${initialXpPercent}%` }}
                    animate={{ width: `${finalXpPercent}%` }}
                    transition={{ delay: 1.2, duration: 2, ease: "circOut" }}
                    className={`h-full rounded-full relative ${
                      isLevelUp ? 'bg-gradient-to-r from-purple-600 to-pink-600' : 'bg-gradient-to-r from-blue-600 to-indigo-600'
                    }`}
                  >
                    <motion.div
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 bg-white/30 w-1/2 blur-lg"
                    />
                  </motion.div>
               </div>
               {isLevelUp && (
                 <motion.div
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 3 }}
                   className="text-gold-500 font-black italic mt-3 text-sm tracking-widest animate-bounce"
                 >
                   LEVEL UP!
                 </motion.div>
               )}
            </div>

            {/* Match Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
               {stats.map((stat, i) => (
                 <motion.div
                   key={i}
                   initial={{ opacity: 0, scale: 0.8 }}
                   animate={{ opacity: 1, scale: 1 }}
                   transition={{ delay: 1.5 + (i * 0.1) }}
                   className="glass-card p-5 rounded-3xl border border-white/5 bg-white/[0.02] flex flex-col items-center justify-center text-center"
                 >
                    {stat.icon && <div className="text-xl text-blue-500 mb-2">{stat.icon}</div>}
                    <div className="text-[9px] font-black text-slate-500 tracking-widest uppercase mb-1">{stat.label}</div>
                    <div className="text-2xl font-black italic text-white tracking-tighter">{stat.value}</div>
                 </motion.div>
               ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col md:flex-row gap-5">
               <button
                 onClick={onPlayAgain}
                 className="flex-1 py-7 bg-blue-600 text-white rounded-[2.5rem] font-black text-3xl italic tracking-tighter flex items-center justify-center gap-5 shadow-[0_20px_50px_rgba(59,130,246,0.5)] hover:scale-[1.02] active:scale-95 transition-all border-t-4 border-white/20"
               >
                 <LuRotateCcw /> PLAY AGAIN
               </button>
               <div className="flex gap-4">
                 <ActionButton icon={<FaHome />} onClick={onHome} />
                 <ActionButton icon={<LuShare2 />} />
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const RewardBadge = ({ icon, value, label, color, delay }: any) => (
  <motion.div
    initial={{ scale: 0, y: 30 }}
    animate={{ scale: 1, y: 0 }}
    transition={{ delay, type: 'spring', damping: 10, stiffness: 100 }}
    className={`flex items-center gap-4 px-10 py-5 rounded-[2.5rem] border-2 shadow-2xl ${
      color === 'blue' ? 'bg-blue-600/10 border-blue-500 text-blue-400' : 'bg-gold-500/10 border-gold-500 text-gold-500'
    }`}
  >
    <div className="text-4xl">{icon}</div>
    <div className="text-left">
       <div className="text-5xl font-black italic leading-none">+{value}</div>
       <div className="text-[10px] font-black uppercase tracking-widest mt-1 opacity-60">{label}</div>
    </div>
  </motion.div>
);

const ActionButton = ({ icon, onClick }: any) => (
  <button
    onClick={onClick}
    className="w-24 py-7 bg-white/5 border-2 border-white/10 text-white rounded-[2.5rem] font-black text-3xl flex items-center justify-center hover:bg-white/10 transition-all active:scale-90"
  >
    {icon}
  </button>
);

export default ResultScreen;
