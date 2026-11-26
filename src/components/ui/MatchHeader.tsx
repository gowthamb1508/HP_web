import React from 'react';
import { motion } from 'framer-motion';
import { LuZap } from 'react-icons/lu';
import { useGameStore } from '../../services/store';

interface PlayerInfo {
  name: string;
  avatar?: string;
  score: number | string;
  isBot?: boolean;
}

interface CenterData {
  label: string;
  value: string | number;
  subLabel?: string;
}

interface MatchHeaderProps {
  player1?: PlayerInfo;
  player2?: PlayerInfo;
  centerData?: CenterData;
  onBack?: () => void;
  // Cricket specific props (optional for backward compatibility/flexibility)
  userScore?: number;
  userWickets?: number;
  cpuScore?: number;
  cpuWickets?: number;
  target?: number | null;
  overs?: number;
  balls?: number;
  userRole?: 'batting' | 'bowling';
  commentary?: string;
}

const MatchHeader: React.FC<MatchHeaderProps> = ({
  player1,
  player2,
  centerData,
  userScore,
  userWickets,
  cpuScore,
  cpuWickets,
  target,
  overs,
  balls,
  userRole,
  commentary
}) => {
  const { user } = useGameStore();

  // If cricket props are provided, use the specialized layout
  if (userScore !== undefined) {
    return (
      <motion.div
        initial={{ y: -100 }} animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-[100] px-4 sm:px-8 lg:px-12 pt-6 sm:pt-8 flex flex-col items-center pointer-events-none"
      >
        <div className="w-full max-w-6xl flex justify-between items-start gap-2 sm:gap-5 lg:gap-8">

          <div className="glass-card flex-1 min-w-0 p-2 sm:p-4 lg:p-5 rounded-2xl sm:rounded-[2rem] border border-blue-500/50 flex items-center gap-2 sm:gap-4 shadow-2xl relative overflow-hidden pointer-events-auto bg-black/60">
             <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500 shadow-[0_0_15px_#3b82f6]" />
             <div className="relative">
                <img src={user?.avatar} className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl border border-blue-400 object-cover" alt="Avatar" />
                <div className="absolute -bottom-1 -right-1 bg-blue-600 px-1.5 py-0.5 rounded text-[7px] font-black italic border border-[#05070E]">LV 42</div>
             </div>
             <div className="flex flex-col flex-1">
                <span className="text-[9px] sm:text-xs font-black italic tracking-tighter uppercase text-white leading-none mb-1">YOU</span>
                <div className="flex items-baseline gap-2">
                   <span className="text-2xl sm:text-4xl lg:text-5xl font-black italic tracking-tighter drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">{userScore}</span>
                   <span className="text-sm sm:text-lg font-bold text-slate-500">/{userWickets}</span>
                </div>
             </div>
             {userRole === 'batting' && <LuZap className="hidden sm:block text-blue-500 text-xl animate-pulse drop-shadow-glow" />}
          </div>

          <div className="flex flex-col items-center gap-1 sm:gap-2 pointer-events-auto">
             <div className="glass-card px-4 sm:px-8 lg:px-12 py-3 sm:py-4 rounded-2xl sm:rounded-[2rem] border border-purple-500/60 shadow-2xl flex flex-col items-center relative min-w-[150px] sm:min-w-[260px] bg-black/75">
                <div className="absolute top-[-9px] bg-[#05070E] px-3 sm:px-5 py-0.5 rounded-full border border-purple-500 text-[8px] sm:text-[10px] font-black italic text-white shadow-xl">TARGET: <span className="text-purple-400">{target || '--'}</span></div>
                <div className="flex gap-4 sm:gap-8 items-center">
                   <div className="flex flex-col items-center">
                      <span className="text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">OVER</span>
                      <span className="text-xl sm:text-3xl font-black italic tracking-tighter">{Math.floor((balls||0)/6)}.{(balls||0) % 6}</span>
                   </div>
                   <div className="w-px h-8 sm:h-10 bg-white/10" />
                   <div className="flex flex-col items-center">
                      <span className="text-[8px] sm:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">RUN RATE</span>
                      <span className="text-xl sm:text-3xl font-black italic tracking-tighter text-blue-400">{overs}</span>
                   </div>
                </div>
                <div className="mt-2 sm:mt-3 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                   <motion.div
                     animate={{ width: `${((balls||0) / ((overs||1) * 6)) * 100}%` }}
                     className="h-full bg-blue-500 shadow-[0_0_10px_#3b82f6]"
                   />
                </div>
             </div>
             <div className="glass-card hidden sm:block px-5 py-1.5 rounded-xl border border-white/10 bg-black/50 shadow-xl max-w-[300px] text-center">
                <span className="text-[8px] font-black italic text-blue-400 uppercase tracking-widest line-clamp-1">{commentary}</span>
             </div>
          </div>

          <div className="glass-card flex-1 min-w-0 p-2 sm:p-4 lg:p-5 rounded-2xl sm:rounded-[2rem] border border-red-500/50 flex items-center gap-2 sm:gap-4 flex-row-reverse text-right shadow-2xl relative overflow-hidden pointer-events-auto bg-black/60">
             <div className="absolute top-0 right-0 w-1.5 h-full bg-red-600 shadow-[0_0_15px_#dc2626]" />
             <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center text-2xl sm:text-4xl border border-red-400 shadow-2xl">🤖</div>
             <div className="flex flex-col flex-1">
                <span className="text-[9px] sm:text-xs font-black italic tracking-tighter uppercase text-white leading-none mb-1">OPPONENT</span>
                <div className="flex items-baseline gap-2 flex-row-reverse">
                   <span className="text-2xl sm:text-4xl lg:text-5xl font-black italic tracking-tighter text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">{cpuScore}</span>
                   <span className="text-sm sm:text-lg font-bold text-slate-500">/{cpuWickets}</span>
                </div>
             </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Generic fallback layout for other games
  return (
    <motion.div
      initial={{ y: -100 }} animate={{ y: 0 }}
      className="fixed top-0 left-0 right-0 z-[100] px-12 pt-10 flex flex-col items-center pointer-events-none"
    >
      <div className="w-full max-w-7xl flex justify-between items-center gap-10">

        {/* PLAYER 1 */}
        {player1 && (
          <div className="glass-card flex-1 p-4 rounded-3xl border border-white/10 flex items-center gap-4 shadow-2xl pointer-events-auto">
             <img src={player1.avatar || user?.avatar} className="w-12 h-12 rounded-xl border border-white/20 object-cover" alt="P1" />
             <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase">{player1.name}</span>
                <span className="text-2xl font-black italic text-white leading-none">{player1.score}</span>
             </div>
          </div>
        )}

        {/* CENTER BOX */}
        {centerData && (
          <div className="glass-card px-10 py-4 rounded-[2rem] border border-white/10 shadow-2xl flex flex-col items-center pointer-events-auto">
             <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{centerData.label}</span>
             <span className="text-3xl font-black italic text-white tracking-tighter">{centerData.value}</span>
             {centerData.subLabel && <span className="text-[10px] font-bold text-blue-400 mt-1">{centerData.subLabel}</span>}
          </div>
        )}

        {/* PLAYER 2 */}
        {player2 && (
          <div className="glass-card flex-1 p-4 rounded-3xl border border-white/10 flex items-center gap-4 flex-row-reverse text-right shadow-2xl pointer-events-auto">
             <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-2xl border border-white/20">{player2.isBot ? "🤖" : "👤"}</div>
             <div className="flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase">{player2.name}</span>
                <span className="text-2xl font-black italic text-white leading-none">{player2.score}</span>
             </div>
          </div>
        )}

      </div>
    </motion.div>
  );
};

export default MatchHeader;
