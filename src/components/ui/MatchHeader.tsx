import React from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaRobot, FaArrowLeft } from 'react-icons/fa';

interface MatchHeaderProps {
  player1: { name: string; avatar?: string; score: number; isBot?: boolean };
  player2: { name: string; avatar?: string; score: number; isBot?: boolean };
  centerData?: { label: string; value: string | number; subLabel?: string };
  onBack?: () => void;
  accentColor?: string;
}

const MatchHeader: React.FC<MatchHeaderProps> = ({
  player1,
  player2,
  centerData,
  onBack,
  accentColor = '#3b82f6'
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 p-4 md:p-6 flex items-center justify-between pointer-events-none">
      {/* Player 1 (Left) */}
      <motion.div
        initial={{ x: -50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex items-center gap-4 glass-card px-5 py-3 rounded-2xl pointer-events-auto border-l-4 border-blue-500"
      >
        {onBack && (
          <button onClick={onBack} className="mr-2 text-slate-400 hover:text-white transition-colors">
            <FaArrowLeft />
          </button>
        )}
        <div className="w-10 h-10 rounded-full border-2 border-blue-500 overflow-hidden shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          {player1.avatar ? (
            <img src={player1.avatar} alt={player1.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
              {player1.isBot ? <FaRobot /> : <FaUser />}
            </div>
          )}
        </div>
        <div>
          <div className="text-[8px] font-black text-slate-500 tracking-widest uppercase">{player1.name}</div>
          <div className="text-2xl font-black italic text-white tracking-tighter leading-none">{player1.score}</div>
        </div>
      </motion.div>

      {/* Center Data */}
      {centerData && (
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col items-center glass-card px-8 py-3 rounded-b-3xl border-b-2"
          style={{ borderColor: accentColor }}
        >
          <div className="text-[10px] font-black text-slate-500 tracking-[0.3em] uppercase mb-0.5">{centerData.label}</div>
          <div className="text-3xl font-black italic text-white tracking-widest">{centerData.value}</div>
          {centerData.subLabel && (
            <div className="text-[8px] font-bold text-slate-400 tracking-wider uppercase mt-1">{centerData.subLabel}</div>
          )}
        </motion.div>
      )}

      {/* Player 2 (Right) */}
      <motion.div
        initial={{ x: 50, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="flex items-center gap-4 glass-card px-5 py-3 rounded-2xl pointer-events-auto border-r-4 border-purple-500 text-right flex-row-reverse"
      >
        <div className="w-10 h-10 rounded-full border-2 border-purple-500 overflow-hidden shadow-[0_0_15px_rgba(168,85,247,0.3)]">
          {player2.avatar ? (
            <img src={player2.avatar} alt={player2.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">
              {player2.isBot ? <FaRobot /> : <FaUser />}
            </div>
          )}
        </div>
        <div>
          <div className="text-[8px] font-black text-slate-500 tracking-widest uppercase">{player2.name}</div>
          <div className="text-2xl font-black italic text-white tracking-tighter leading-none">{player2.score}</div>
        </div>
      </motion.div>
    </header>
  );
};

export default MatchHeader;
