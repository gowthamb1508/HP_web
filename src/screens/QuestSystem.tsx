import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
   LuCrown, LuActivity, LuChevronRight, LuZap, LuGift
} from 'react-icons/lu';
import { FaCoins, FaGem } from 'react-icons/fa';
import BackgroundManager from '../components/backgrounds/BackgroundManager';
import PremiumButton from '../components/game/PremiumButton';

interface QuestSystemProps {
  onBack: () => void;
}

const QuestSystem: React.FC<QuestSystemProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'season' | 'story'>('daily');

  return (
    <div className="fixed inset-0 z-50 bg-[#05070E] overflow-hidden flex flex-col">
      <BackgroundManager gameId="basketball" variant="normal" />

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />

      {/* --- HEADER --- */}
      <header className="relative z-10 p-10 flex justify-between items-center bg-black/40 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-8">
           <button onClick={onBack} className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-all">
              <LuChevronRight className="rotate-180" />
           </button>
           <div className="flex flex-col">
              <h1 className="text-5xl font-black italic tracking-tighter uppercase leading-none">Quest Log</h1>
              <span className="text-xs font-black text-blue-400 tracking-[0.4em] uppercase mt-2">Arena Protocols & Objectives</span>
           </div>
        </div>

        <div className="flex gap-4">
           <QuestTab label="DAILY" active={activeTab === 'daily'} onClick={() => setActiveTab('daily')} />
           <QuestTab label="WEEKLY" active={activeTab === 'weekly'} onClick={() => setActiveTab('weekly')} />
           <QuestTab label="STORY" active={activeTab === 'story'} onClick={() => setActiveTab('story')} />
        </div>
      </header>

      {/* --- CONTENT --- */}
      <main className="relative z-10 flex-1 overflow-y-auto p-12">
         <div className="max-w-5xl mx-auto space-y-6">
            <QuestCard
              title="Perfect Swish Legend"
              desc="Score 10 Perfect Swishes in Basketball Shoot."
              progress={6}
              goal={10}
              coins={500}
              xp={200}
            />
            <QuestCard
              title="Hand Cricket Pro"
              desc="Win 3 consecutive AI matches."
              progress={2}
              goal={3}
              diamonds={10}
              xp={300}
            />
            <QuestCard
              title="Daily Log"
              desc="Complete any 3 daily quests."
              progress={1}
              goal={3}
              coins={1000}
              xp={500}
              rarity="legendary"
            />
            <QuestCard
              title="Baller"
              desc="Shoot 50 total basketballs in one session."
              progress={42}
              goal={50}
              coins={250}
              xp={100}
            />
         </div>
      </main>

      {/* --- REWARDS BAR --- */}
      <footer className="relative z-10 p-10 bg-black/40 backdrop-blur-md flex justify-between items-center border-t border-white/5 shadow-2xl">
         <div className="flex items-center gap-10">
            <div className="flex flex-col">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-2">Total Quest Completion</span>
               <div className="flex items-baseline gap-4">
                  <h3 className="text-4xl font-black italic text-white uppercase tracking-tighter leading-none">Global Ops: 68%</h3>
                  <div className="w-64 h-3 bg-white/5 rounded-full overflow-hidden border border-white/10 relative">
                     <motion.div animate={{ width: '68%' }} className="h-full bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.5)]" />
                  </div>
               </div>
            </div>
         </div>

         <div className="flex gap-4">
            <PremiumButton label="COLLECT ALL REWARDS" onClick={() => {}} color="blue" size="xl" className="h-16 !rounded-2xl px-12" icon={<LuGift />} />
         </div>
      </footer>
    </div>
  );
};

const QuestTab = ({ label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`px-10 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all border-2 ${active ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : 'glass-card border-white/10 text-slate-500 hover:text-white'}`}
  >
     {label}
  </button>
);

const QuestCard = ({ title, desc, progress, goal, coins, diamonds, xp, rarity = 'common' }: any) => (
  <motion.div
    whileHover={{ x: 10 }}
    className={`glass-card p-10 rounded-[3rem] border-2 flex items-center gap-10 transition-all ${rarity === 'legendary' ? 'border-gold-500/30 bg-gold-500/5' : 'border-white/5 hover:border-white/10'}`}
  >
     <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-4xl shadow-inner border-2 ${rarity === 'legendary' ? 'bg-gold-500/10 border-gold-500/20 text-gold-500 shadow-[0_0_30px_rgba(234,179,8,0.2)]' : 'bg-white/5 border-white/10 text-blue-500'}`}>
        {rarity === 'legendary' ? <LuCrown /> : <LuActivity />}
     </div>

     <div className="flex-1">
        <div className="flex justify-between items-center mb-2">
           <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none">{title}</h3>
           <span className="text-sm font-black italic text-blue-500">{progress} / {goal}</span>
        </div>
        <p className="text-slate-500 text-sm font-medium uppercase tracking-wider mb-6">{desc}</p>
        <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10 relative">
           <motion.div
             initial={{ width: 0 }}
             animate={{ width: `${(progress / goal) * 100}%` }}
             className={`h-full ${rarity === 'legendary' ? 'bg-gold-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]' : 'bg-blue-600 shadow-[0_0_15px_rgba(59,130,246,0.5)]'}`}
           />
        </div>
     </div>

     <div className="w-px h-20 bg-white/5" />

     <div className="flex flex-col gap-2 min-w-[120px]">
        {coins && (
           <div className="flex items-center gap-3">
              <FaCoins className="text-yellow-500 text-xs" />
              <span className="text-sm font-black italic leading-none">+{coins}</span>
           </div>
        )}
        {diamonds && (
           <div className="flex items-center gap-3">
              <FaGem className="text-cyan-400 text-xs" />
              <span className="text-sm font-black italic leading-none">+{diamonds}</span>
           </div>
        )}
        {xp && (
           <div className="flex items-center gap-3">
              <LuZap className="text-blue-400 text-xs" />
              <span className="text-sm font-black italic leading-none">+{xp} XP</span>
           </div>
        )}
     </div>

     <button className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${progress >= goal ? 'bg-green-600 shadow-[0_0_20px_rgba(34,197,94,0.4)]' : 'bg-white/5 text-slate-700 cursor-not-allowed border border-white/5'}`}>
        <LuChevronRight size={24} />
     </button>
  </motion.div>
);

export default QuestSystem;
