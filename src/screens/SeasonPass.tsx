import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
   LuAward, LuZap, LuLock, LuLockOpen, LuCrown, LuStar, LuGem, LuClock, LuChevronRight
} from 'react-icons/lu';
import { FaCoins } from 'react-icons/fa';
import BackgroundManager from '../components/backgrounds/BackgroundManager';
import PremiumButton from '../components/game/PremiumButton';

interface SeasonPassProps {
  onBack: () => void;
}

const SeasonPass: React.FC<SeasonPassProps> = ({ onBack }) => {
  const [isPremium, setIsPremium] = useState(false);
  const currentLevel = 18;
  const currentXp = 450;
  const maxXp = 1000;

  return (
    <div className="fixed inset-0 z-50 bg-[#05070E] overflow-hidden flex flex-col">
      <BackgroundManager gameId="rps" variant="normal" />

      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-transparent to-purple-900/20 mix-blend-overlay pointer-events-none" />

      {/* --- HEADER --- */}
      <header className="relative z-10 p-10 flex justify-between items-center bg-black/40 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-8">
           <button onClick={onBack} className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-all">
              <LuChevronRight className="rotate-180" />
           </button>
           <div className="flex flex-col">
              <h1 className="text-5xl font-black italic tracking-tighter uppercase leading-none">Cyber Arena</h1>
              <span className="text-xs font-black text-blue-400 tracking-[0.4em] uppercase mt-2">Season 04 Pass</span>
           </div>
        </div>

        <div className="flex items-center gap-10">
           <div className="flex flex-col items-end">
              <div className="flex items-center gap-3 mb-2">
                 <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Level</span>
                 <span className="text-4xl font-black italic text-white leading-none">{currentLevel}</span>
              </div>
              <div className="w-64 h-2 bg-white/10 rounded-full overflow-hidden border border-white/5 relative">
                 <motion.div
                   initial={{ width: 0 }}
                   animate={{ width: `${(currentXp / maxXp) * 100}%` }}
                   className="h-full bg-gradient-to-r from-blue-600 to-indigo-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                 />
              </div>
              <span className="text-[10px] font-black text-blue-400/60 mt-2 uppercase tracking-widest">{currentXp} / {maxXp} XP TO NEXT LEVEL</span>
           </div>

           {!isPremium && (
              <button
                onClick={() => setIsPremium(true)}
                className="px-10 py-4 bg-gradient-to-r from-gold-500 to-yellow-600 rounded-[1.5rem] font-black italic text-sm tracking-widest text-black shadow-2xl hover:scale-105 transition-all flex items-center gap-3"
              >
                 <LuCrown /> UPGRADE TO PREMIUM
              </button>
           )}
        </div>
      </header>

      {/* --- CONTENT --- */}
      <main className="relative z-10 flex-1 overflow-x-auto whitespace-nowrap p-20 flex items-center gap-12 scrollbar-hide">
         {Array.from({ length: 100 }).map((_, i) => {
            const level = i + 1;
            const isUnlocked = level <= currentLevel;
            const isNext = level === currentLevel + 1;

            return (
               <div key={i} className={`inline-flex flex-col items-center gap-8 ${isNext ? 'opacity-100 scale-110' : level > currentLevel + 1 ? 'opacity-40' : 'opacity-80'}`}>
                  <span className={`text-2xl font-black italic ${isUnlocked ? 'text-blue-500' : 'text-slate-600'}`}>{level}</span>

                  {/* Premium Reward */}
                  <RewardSlot
                    type="premium"
                    rarity={level % 10 === 0 ? 'legendary' : level % 5 === 0 ? 'epic' : 'rare'}
                    isLocked={!isPremium || !isUnlocked}
                    item={level % 10 === 0 ? "GOLDEN BALL" : "500 DIAMONDS"}
                    icon={level % 10 === 0 ? <LuStar size={40} /> : <LuGem size={40} />}
                  />

                  {/* Connector */}
                  <div className="w-1 h-12 bg-white/5 rounded-full" />

                  {/* Free Reward */}
                  <RewardSlot
                    type="free"
                    rarity={level % 5 === 0 ? 'rare' : 'common'}
                    isLocked={!isUnlocked}
                    item={level % 5 === 0 ? "250 COINS" : "10 XP"}
                    icon={level % 5 === 0 ? <FaCoins size={32} /> : <LuZap size={32} />}
                  />
               </div>
            );
         })}
      </main>

      {/* --- BOTTOM HUD --- */}
      <footer className="relative z-10 p-10 bg-black/40 backdrop-blur-md flex justify-between items-center">
         <div className="flex gap-10">
            <PassStat label="REWARDS CLAIMED" value="12 / 200" icon={<LuAward />} />
            <PassStat label="SEASON ENDS" value="14 DAYS" icon={<LuClock />} />
         </div>

         <div className="flex gap-4">
            <PremiumButton label="CLAIM ALL" onClick={() => {}} color="blue" size="xl" className="h-16 !rounded-2xl px-12" />
         </div>
      </footer>
    </div>
  );
};

const RewardSlot = ({ type, rarity, isLocked, item, icon }: any) => (
  <div className={`w-40 h-40 glass-card rounded-[2.5rem] border-2 flex flex-col items-center justify-center relative group cursor-pointer transition-all ${isLocked ? 'border-white/5 opacity-50 grayscale' : rarity === 'legendary' ? 'border-gold-500 shadow-[0_0_40px_rgba(234,179,8,0.2)]' : 'border-blue-500/30'}`}>
     {isLocked && <div className="absolute top-4 right-4 text-slate-500"><LuLock size={12} /></div>}
   {!isLocked && <div className="absolute top-4 right-4 text-green-500"><LuLockOpen size={12} /></div>}

     <div className={`mb-4 transition-transform group-hover:scale-110 ${rarity === 'legendary' ? 'text-gold-500' : rarity === 'epic' ? 'text-purple-400' : 'text-blue-400'}`}>
        {icon}
     </div>

     <div className="flex flex-col items-center">
        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{rarity} {type}</span>
        <span className="text-[10px] font-black text-white uppercase tracking-tighter text-center px-4 overflow-hidden text-ellipsis w-full">{item}</span>
     </div>

     <div className={`absolute -bottom-2 px-3 py-1 rounded-lg text-[7px] font-black tracking-widest uppercase ${type === 'premium' ? 'bg-gold-500 text-black' : 'bg-white/10 text-white'}`}>
        {type}
     </div>
  </div>
);

const PassStat = ({ label, value, icon }: any) => (
  <div className="flex items-center gap-4">
     <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xl text-blue-500 border border-white/5">{icon}</div>
     <div className="flex flex-col">
        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</span>
        <span className="text-xl font-black italic text-white">{value}</span>
     </div>
  </div>
);

export default SeasonPass;
