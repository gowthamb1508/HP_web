import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaRobot, FaTrophy, FaChartLine, FaEdit, FaCheck, FaTimes } from 'react-icons/fa';
import { useGameStore } from '../../services/store';

interface PlayerProfileCardProps {
  name: string;
  avatar?: string;
  level: number;
  xp: number;
  wins: number;
  matches: number;
  isOnline?: boolean;
  side: 'left' | 'right';
  isBot?: boolean;
  countryFlag?: string;
}

const PlayerProfileCard: React.FC<PlayerProfileCardProps> = ({
  name,
  avatar,
  level,
  xp,
  wins,
  matches,
  isOnline = true,
  side,
  isBot = false,
  countryFlag = '🇮🇳'
}) => {
  const { user, setUser } = useGameStore();
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(name);

  const winRate = matches > 0 ? Math.round((wins / matches) * 100) : 0;
  const xpProgress = (xp % 500) / 5;

  const handleUpdateName = () => {
    if (user && !isBot) {
      setUser({ ...user, name: newName });
      setIsEditing(false);
    }
  };

  return (
    <motion.div
      initial={{ x: side === 'left' ? -100 : 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', damping: 20, stiffness: 100 }}
      className={`relative glass-morphism rounded-3xl p-6 border border-white/10 w-80 ${
        side === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      {/* Profile Section */}
      <div className={`flex items-center gap-4 mb-6 ${side === 'right' ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className="relative">
          <div className={`w-16 h-16 rounded-full border-4 overflow-hidden shadow-2xl ${
            isBot ? 'border-purple-500 shadow-purple-500/20' : 'border-blue-500 shadow-blue-500/20'
          }`}>
            {avatar ? (
              <img src={avatar} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-800 text-2xl text-white">
                {isBot ? <FaRobot /> : <FaUser />}
              </div>
            )}
          </div>
          {isOnline && (
            <div className={`absolute bottom-0 ${side === 'right' ? 'left-0' : 'right-0'} w-4 h-4 bg-green-500 border-2 border-[#0a0f1e] rounded-full shadow-lg shadow-green-500/50`} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className={`flex items-center gap-2 mb-0.5 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
            <span className="text-lg">{countryFlag}</span>
            <AnimatePresence mode="wait">
              {isEditing && !isBot ? (
                <motion.div
                  key="editing"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-2"
                >
                  <input
                    autoFocus
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateName()}
                    className="bg-white/10 border border-white/20 rounded px-2 py-0.5 text-xs font-black text-white uppercase outline-none w-full"
                  />
                  <button onClick={handleUpdateName} className="text-green-500"><FaCheck size={12} /></button>
                  <button onClick={() => setIsEditing(false)} className="text-red-500"><FaTimes size={12} /></button>
                </motion.div>
              ) : (
                <motion.div
                  key="display"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 overflow-hidden"
                >
                  <h3 className="text-lg font-black italic tracking-tight text-white leading-tight uppercase truncate">{name}</h3>
                  {!isBot && (
                    <button onClick={() => setIsEditing(true)} className="text-slate-500 hover:text-white transition-colors">
                      <FaEdit size={14} />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className={`flex items-center gap-2 mt-1 ${side === 'right' ? 'justify-end' : ''}`}>
             <span className={`px-2 py-0.5 rounded-md text-[10px] font-black text-white ${
               isBot ? 'bg-purple-500' : 'bg-blue-500'
             }`}>LVL {level}</span>
          </div>
        </div>
      </div>

      {/* XP Progress */}
      <div className="mb-6">
        <div className="flex justify-between text-[8px] font-black text-slate-500 tracking-widest uppercase mb-1">
          <span>XP PROGRESS</span>
          <span>{xp % 500} / 500</span>
        </div>
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5 relative">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${xpProgress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`h-full bg-gradient-to-r relative ${
              isBot ? 'from-purple-600 to-pink-600' : 'from-blue-600 to-indigo-600'
            }`}
          >
            {/* Glow animation layer */}
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5], x: ['-100%', '100%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-white/20 blur-sm"
            />
          </motion.div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white/5 border border-white/5 rounded-2xl p-3 text-center">
          <div className="flex justify-center text-gold-500 text-xs mb-1"><FaTrophy /></div>
          <div className="text-[8px] font-black text-slate-500 tracking-widest uppercase mb-0.5">WINS</div>
          <div className="text-xl font-black italic text-white leading-none">{wins}</div>
        </div>
        <div className="bg-white/5 border border-white/5 rounded-2xl p-3 text-center">
          <div className="flex justify-center text-blue-400 text-xs mb-1"><FaChartLine /></div>
          <div className="text-[8px] font-black text-slate-500 tracking-widest uppercase mb-0.5">RATE</div>
          <div className="text-xl font-black italic text-white leading-none">{winRate}%</div>
        </div>
      </div>

      {/* Glow Overlay */}
      <div className={`absolute -inset-1 rounded-3xl opacity-10 blur-xl -z-10 transition-colors ${
        isBot ? 'bg-purple-500' : 'bg-blue-500'
      }`} />
    </motion.div>
  );
};

export default PlayerProfileCard;
