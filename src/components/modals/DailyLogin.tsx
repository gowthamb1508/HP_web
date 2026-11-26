import React from 'react';
import { motion } from 'framer-motion';
import { LuX, LuGift, LuStar, LuZap, LuGem } from 'react-icons/lu';
import { FaCoins } from 'react-icons/fa';

interface DailyLoginProps {
  onClose: () => void;
  onClaim: (day: number) => void;
}

const DailyLogin: React.FC<DailyLoginProps> = ({ onClose, onClaim }) => {
  const currentDay = 4; // Mock

  const days = [
    { day: 1, reward: '100 COINS', icon: <FaCoins className="text-yellow-500" />, type: 'coins' },
    { day: 2, reward: '10 DIAMONDS', icon: <LuGem className="text-cyan-400" />, type: 'diamonds' },
    { day: 3, reward: '50 XP', icon: <LuZap className="text-blue-400" />, type: 'xp' },
    { day: 4, reward: '500 COINS', icon: <FaCoins className="text-yellow-500" />, type: 'coins', current: true },
    { day: 5, reward: '25 DIAMONDS', icon: <LuGem className="text-cyan-400" />, type: 'diamonds' },
    { day: 6, reward: 'LEGEND BOX', icon: <LuStar className="text-purple-500" />, type: 'item' },
    { day: 7, reward: 'ULTIMATE PACK', icon: <LuGift className="text-gold-500" />, type: 'item', big: true },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-xl p-6"
    >
      <div className="relative w-full max-w-5xl glass-card rounded-[4rem] p-12 border-2 border-white/10 flex flex-col shadow-[0_0_100px_rgba(0,0,0,0.8)]">
        <button onClick={onClose} className="absolute top-10 right-10 text-slate-500 hover:text-white transition-colors"><LuX size={32} /></button>

        <div className="flex items-center gap-6 mb-16">
           <div className="w-16 h-16 rounded-2xl bg-blue-600/20 flex items-center justify-center text-blue-500 text-3xl border border-blue-500/20 shadow-lg">
              <LuGift />
           </div>
           <div className="flex flex-col">
              <h2 className="text-5xl font-black italic tracking-tighter uppercase leading-none">Daily Login</h2>
              <span className="text-xs font-black text-slate-500 tracking-[0.4em] mt-2 uppercase">Your 7-Day Deployment Calendar</span>
           </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-6 mb-16">
           {days.map((d) => (
              <div
                key={d.day}
                onClick={() => d.current && onClaim(d.day)}
                className={`relative h-64 rounded-3xl border-2 flex flex-col items-center justify-center gap-6 cursor-pointer transition-all ${d.day < currentDay ? 'border-green-500/30 bg-green-500/5' : d.current ? 'border-blue-500 bg-blue-600/10 scale-105 shadow-2xl' : 'border-white/5 bg-white/[0.02] hover:border-white/20'}`}
              >
                 {d.day < currentDay && <div className="absolute top-4 right-4 text-green-500 font-black italic text-[8px]">CLAIMED</div>}
                 {d.current && <div className="absolute top-4 right-4 bg-blue-600 px-3 py-1 rounded-lg text-[8px] font-black italic animate-pulse shadow-lg">COLLECT</div>}

                 <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Day {d.day}</span>

                 <div className={`text-5xl drop-shadow-2xl ${d.big ? 'scale-125' : ''}`}>
                    {d.icon}
                 </div>

                 <div className="text-center px-4">
                    <span className="text-[10px] font-black text-white uppercase tracking-tighter leading-tight block">{d.reward}</span>
                 </div>

                 {d.big && <div className="absolute -inset-1 bg-gold-500/10 blur-xl rounded-3xl -z-10 animate-pulse" />}
              </div>
           ))}
        </div>

        <div className="flex justify-between items-center p-8 glass-card rounded-[2.5rem] border border-white/5 bg-white/[0.01]">
           <div className="flex items-center gap-6">
              <div className="text-3xl text-gold-500"><LuStar /></div>
              <div className="flex flex-col">
                 <span className="text-sm font-black italic text-white uppercase tracking-widest leading-none">Login Streak: {currentDay} Days</span>
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1 leading-relaxed">Reach Day 7 to unlock the Legendary Arena Crate</p>
              </div>
           </div>
           <button onClick={onClose} className="px-12 h-14 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white/10 transition-all">Dismiss Protocols</button>
        </div>
      </div>
    </motion.div>
  );
};

export default DailyLogin;
