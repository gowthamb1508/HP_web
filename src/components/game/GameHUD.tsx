import React from 'react';
import { motion } from 'framer-motion';
import { FaUser, FaRobot, FaCoins, FaBolt, FaArrowLeft, FaGem } from 'react-icons/fa';

interface GameHUDProps {
  player1: { name: string; avatar?: string; score: number; xp: number; isBot?: boolean };
  player2: { name: string; avatar?: string; score: number; isBot?: boolean };
  coins: number;
  xp: number;
  gems?: number;
  label?: string;
  onBack?: () => void;
}

const GameHUD: React.FC<GameHUDProps> = ({
  player1,
  player2,
  coins,
  xp,
  gems = 250,
  label = "VS",
  onBack
}) => {
  return (
    <div className="fixed top-0 left-0 right-0 z-[60] p-4 flex flex-col items-center pointer-events-none">
      {/* Top Floating Bar */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {onBack && (
          <motion.button
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            onClick={onBack}
            className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-slate-400 hover:text-white border border-white/10 mr-2"
          >
            <FaArrowLeft />
          </motion.button>
        )}

        {/* Profile 1 */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-card pl-2 pr-4 py-2 rounded-full border border-white/10 flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-full border-2 border-blue-500 overflow-hidden shadow-lg shadow-blue-500/20">
            {player1.avatar ? (
              <img src={player1.avatar} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white"><FaUser /></div>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] font-black text-slate-400 uppercase leading-none">{player1.name}</span>
            <span className="text-xl font-black italic text-white leading-none">{player1.score}</span>
          </div>
        </motion.div>

        {/* Center Badge */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-gradient-to-b from-slate-700 to-slate-900 border-2 border-white/10 px-4 py-1 rounded-xl shadow-2xl relative z-10"
        >
          <span className="text-xs font-black italic text-white tracking-widest">{label}</span>
          <div className="absolute -inset-1 bg-indigo-500/10 blur-lg -z-10" />
        </motion.div>

        {/* Profile 2 */}
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="glass-card pr-2 pl-4 py-2 rounded-full border border-white/10 flex items-center gap-3 flex-row-reverse"
        >
          <div className="w-10 h-10 rounded-full border-2 border-purple-500 overflow-hidden shadow-lg shadow-purple-500/20">
            {player2.avatar ? (
              <img src={player2.avatar} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white">{player2.isBot ? <FaRobot /> : <FaUser />}</div>
            )}
          </div>
          <div className="flex flex-col text-right">
            <span className="text-[8px] font-black text-slate-400 uppercase leading-none">{player2.name}</span>
            <span className="text-xl font-black italic text-white leading-none">{player2.score}</span>
          </div>
        </motion.div>
      </div>

      {/* Resource Indicators */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex gap-4 mt-2 pointer-events-auto"
      >
        <ResourcePill icon={<FaCoins className="text-yellow-500" />} value={coins} color="yellow" />
        <ResourcePill icon={<FaGem className="text-cyan-400" />} value={gems} color="cyan" />
        <ResourcePill icon={<FaBolt className="text-blue-500" />} value={xp} color="blue" />
      </motion.div>
    </div>
  );
};

const ResourcePill = ({ icon, value, color }: any) => (
  <div className="bg-black/40 backdrop-blur-xl border border-white/5 px-3 py-1 rounded-full flex items-center gap-2 shadow-xl">
    <span className="text-xs">{icon}</span>
    <span className={`text-[10px] font-black italic ${color === 'yellow' ? 'text-yellow-500' : color === 'cyan' ? 'text-cyan-400' : 'text-blue-500'}`}>{value}</span>
  </div>
);

export default GameHUD;
