import React from 'react';
import { motion } from 'framer-motion';
import { FaCrown, FaUser, FaRobot } from 'react-icons/fa';

interface LivePlayerPanelProps {
  player: {
    name: string;
    avatar?: string;
    runs: number;
    balls: number;
    xp: number;
    isBot?: boolean;
  };
  isLeading?: boolean;
  side: 'left' | 'right';
}

const LivePlayerPanel: React.FC<LivePlayerPanelProps> = ({
  player,
  isLeading = false,
  side
}) => {
  const strikeRate = player.balls > 0 ? ((player.runs / player.balls) * 100).toFixed(1) : '0.0';
  const xpProgress = (player.xp % 500) / 5;

  return (
    <motion.div
      initial={{ x: side === 'left' ? -50 : 50, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className={`relative glass-card p-4 rounded-2xl border border-white/10 flex flex-col items-center w-40 ${
        side === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {/* Crown */}
      {isLeading && (
        <motion.div
          initial={{ scale: 0, y: -20 }}
          animate={{ scale: 1, y: -10 }}
          className="absolute -top-4 z-20 text-gold-500 text-2xl drop-shadow-[0_0_10px_#fbbf24]"
        >
          <FaCrown />
        </motion.div>
      )}

      {/* Avatar & XP */}
      <div className="relative mb-3">
        <div className={`w-14 h-14 rounded-full border-2 overflow-hidden ${
          player.isBot ? 'border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
        }`}>
          {player.avatar ? (
            <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-slate-800 text-white text-xl">
              {player.isBot ? <FaRobot /> : <FaUser />}
            </div>
          )}
        </div>

        {/* XP Bar around avatar (Simplified) */}
        <div className="absolute -bottom-1 left-0 right-0 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            className={`h-full ${player.isBot ? 'bg-purple-500' : 'bg-blue-500'}`}
          />
        </div>
      </div>

      {/* Info */}
      <div className="text-center w-full">
        <h4 className="text-[10px] font-black text-white italic truncate uppercase tracking-tighter mb-1">
          {player.name}
        </h4>

        <div className="flex flex-col gap-0.5">
           <div className="text-xl font-black italic text-white leading-none">
             {player.runs} <span className="text-[10px] text-slate-500 font-bold not-italic">({player.balls})</span>
           </div>
           <div className="text-[8px] font-bold text-slate-400 tracking-widest uppercase">
             SR: {strikeRate}
           </div>
        </div>
      </div>

      {/* Glow Overlay */}
      <div className={`absolute inset-0 rounded-2xl opacity-5 -z-10 ${
        player.isBot ? 'bg-purple-500' : 'bg-blue-500'
      }`} />
    </motion.div>
  );
};

export default LivePlayerPanel;
