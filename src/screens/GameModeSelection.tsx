import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuArrowLeft, LuBot, LuUsers, LuGlobe,
  LuUserPlus, LuTrophy, LuZap, LuGamepad2, LuTimer,
  LuActivity, LuSignal, LuBookOpen, LuInfo, LuSwords,
  LuShieldAlert, LuCrown, LuFlame
} from 'react-icons/lu'
import { FaCoins } from 'react-icons/fa'
import { useGameStore } from '../services/store'
import { audioManager } from '../services/audio'
import BackgroundManager from '../components/backgrounds/BackgroundManager'
import PremiumButton from '../components/game/PremiumButton'

interface GameModeSelectionProps {
  gameId: string
  onBack: () => void
  onStart: (modeId: string) => void
}

const GAME_METADATA: Record<string, any> = {
  cricket: { name: 'Hand Cricket', emoji: '🏏', desc: 'Classic finger cricket with realistic match simulation and adaptive AI.', color: 'blue' },
  rps: { name: 'Rock Paper Scissors', emoji: '✊', desc: 'Strategic gesture battle with cinematic reveals and global ranking.', color: 'purple' },
  duel: { name: 'Thumb War', emoji: '👍', desc: 'High-speed reflex test. Survival of the fastest thumbs in the arena.', color: 'red' },
  basketball: { name: 'Basketball', emoji: '🏀', desc: 'Precision swipe challenge. Sink buckets and dominate the court.', color: 'orange' },
  toss: { name: 'Paper Toss', emoji: '🗑️', desc: 'Master the wind physics and become the office cubicle legend.', color: 'slate' },
  tictactoe: { name: 'Tic Tac Toe', emoji: '❌', desc: 'The ultimate 3x3 grid dominance. Outsmart your opponent.', color: 'emerald' },
  fruit: { name: 'Fruit Slice', emoji: '🍎', desc: 'Blade master challenge. Slice through the bounty with precision.', color: 'green' },
  balloon: { name: 'Balloon Pop', emoji: '🎈', desc: 'Festive target practice. Pop them all before the timer runs out.', color: 'pink' },
}

const MODES = [
  { id: 'practice', title: 'Practice Mode', subtitle: 'Perfect for learning.', icon: <LuBookOpen />, time: 'Unlimited', difficulty: 'Easy', reward: 'Small XP', color: 'blue', details: 'Perfect for learning basics without any pressure. Practice makes the master.' },
  { id: 'ai', title: 'Play With AI', subtitle: 'Offline bots.', icon: <LuBot />, time: '2-5 Mins', difficulty: 'Adaptive', reward: 'XP + Coins', color: 'indigo', details: 'Face off against our advanced neural AI that adapts to your playstyle in real-time.' },
  { id: 'local', title: 'Local Multi', subtitle: 'Same device.', icon: <LuUsers />, time: '5-10 Mins', difficulty: 'Manual', reward: 'Fun Match', color: 'emerald', details: 'Challenge your friends in the same room. No internet connection required.' },
  { id: 'online', title: 'Online Multi', subtitle: 'Global matches.', icon: <LuGlobe />, time: '3-8 Mins', difficulty: 'Skill-Based', reward: 'Big Rewards', color: 'purple', details: 'Match against elite players from across the globe in low-latency arena servers.' },
  { id: 'friend', title: 'Play With Friend', subtitle: 'Private rooms.', icon: <LuUserPlus />, time: 'Custom', difficulty: 'Varies', reward: 'Bragging Rights', color: 'pink', details: 'Create a private lobby and challenge your squad members via secure neural link.' },
  { id: 'ranked', title: 'Ranked Match', subtitle: 'Season points.', icon: <LuTrophy />, time: '5-12 Mins', difficulty: 'Expert', reward: 'Trophies', color: 'gold', details: 'The true test of skill. Compete for league points and climb the global leaderboards.' },
  { id: 'quick', title: 'Quick Match', subtitle: 'Instant play.', icon: <LuZap />, time: '1-3 Mins', difficulty: 'Varies', reward: 'Fast XP', color: 'orange', details: 'Jump directly into the action with instant matchmaking and standardized arena rules.' },
  { id: 'tournament', title: 'Tournament', subtitle: 'Weekend Cup.', icon: <LuSwords />, time: '30+ Mins', difficulty: 'Legendary', reward: 'Epic Badges', color: 'red', details: 'Participate in high-stakes championships and win exclusive legendary badges.' },
]

const GameModeSelection = ({ gameId, onBack, onStart }: GameModeSelectionProps) => {
  const { user } = useGameStore()
  const [selectedMode, setSelectedMode] = useState(MODES[1].id)

  const gameInfo = GAME_METADATA[gameId] || GAME_METADATA['cricket']
  const modeInfo = useMemo(() => MODES.find(m => m.id === selectedMode) || MODES[0], [selectedMode])

  const handleModeSelect = (id: string) => {
    audioManager.playSfx('click')
    setSelectedMode(id)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col bg-[#05070E] text-white font-sans overflow-hidden"
    >
      <BackgroundManager gameId="cricket" variant="normal" />

      {/* Cinematic Lighting */}
      <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-1/2 left-1/4 w-px h-full bg-blue-500/20 blur-3xl rotate-[30deg] animate-pulse" />
        <div className="absolute -top-1/2 right-1/4 w-px h-full bg-indigo-500/20 blur-3xl -rotate-[30deg] animate-pulse" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05070E]/80 via-transparent to-[#05070E]/90" />
      </div>

      <div className="relative z-20 flex-1 flex flex-col px-16 py-12 max-w-[170rem] mx-auto w-full">

        {/* --- PAGE HEADER --- */}
        <header className="flex items-center justify-between mb-14">
          <div className="flex items-center gap-12">
            <motion.button
              whileHover={{ scale: 1.1, x: -5 }}
              whileTap={{ scale: 0.9 }}
              onClick={onBack}
              className="w-16 h-16 rounded-2xl glass-card border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-all shadow-2xl"
            >
              <LuArrowLeft size={32} />
            </motion.button>
            <div className="flex items-center gap-10">
              <motion.div
                layoutId={`game-icon-${gameId}`}
                className="w-28 h-28 rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-900 flex items-center justify-center text-7xl shadow-[0_0_50px_rgba(37,99,235,0.3)] border-t-2 border-white/20"
              >
                {gameInfo.emoji}
              </motion.div>
              <div className="flex flex-col gap-2">
                <motion.h1
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  className="text-7xl font-black italic tracking-tighter uppercase leading-none"
                >
                  {gameInfo.name}
                </motion.h1>
                <motion.p
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-slate-400 font-bold uppercase tracking-[0.4em] text-sm opacity-60"
                >
                  {gameInfo.desc}
                </motion.p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-10 glass-card px-12 py-6 rounded-[3rem] border border-white/10 shadow-2xl bg-black/40 backdrop-blur-3xl">
             <StatMiniPill label="High Score" value={user?.stats?.highScores[gameId] || 0} icon={<LuCrown className="text-gold-500" />} />
             <div className="w-px h-12 bg-white/10" />
             <StatMiniPill label="Arena Matches" value={user?.stats?.gamesPlayed || 0} icon={<LuGamepad2 className="text-blue-500" />} />
             <div className="w-px h-12 bg-white/10" />
             <StatMiniPill label="Current Rank" value={`#${user?.rank || 999}`} color="text-blue-400" icon={<LuTrophy />} />
          </div>
        </header>

        <div className="flex-1 flex gap-16 overflow-hidden">

          {/* --- SELECT GAME MODE --- */}
          <div className="flex-1 overflow-y-auto custom-scrollbar pr-6 pb-24">
            <div className="flex items-center gap-5 mb-10 pl-2">
               <LuFlame className="text-orange-500 animate-bounce" size={28} />
               <h2 className="text-3xl font-black italic tracking-[0.2em] uppercase text-white/90">Choose Discipline</h2>
               <div className="flex-1 h-px bg-gradient-to-r from-white/20 to-transparent ml-6" />
            </div>

            <div className="grid grid-cols-1 2xl:grid-cols-2 gap-8">
               {MODES.map((mode, i) => (
                 <ModeCard
                   key={mode.id}
                   mode={mode}
                   index={i}
                   selected={selectedMode === mode.id}
                   onClick={() => handleModeSelect(mode.id)}
                 />
               ))}
            </div>
          </div>

          {/* --- RIGHT PANEL (AAA Lobby Preview) --- */}
          <aside className="w-[50rem] flex flex-col">
             <motion.div
               layout
               className="glass-card rounded-[4.5rem] border-2 border-white/10 overflow-hidden flex flex-col bg-black/40 shadow-[0_50px_100px_rgba(0,0,0,0.5)] flex-1 relative"
             >
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] -z-10" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 blur-[100px] -z-10" />

                {/* Preview Banner */}
                <div className="h-2/5 w-full relative overflow-hidden flex items-center justify-center border-b border-white/5">
                   <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2071&auto=format&fit=crop')] bg-cover bg-center opacity-20 scale-110" />
                   <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />

                   <AnimatePresence mode="wait">
                     <motion.div
                       key={selectedMode}
                       initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                       animate={{ scale: 1, opacity: 1, rotate: 0 }}
                       exit={{ scale: 1.5, opacity: 0 }}
                       transition={{ type: 'spring', damping: 15 }}
                       className="relative z-10 flex flex-col items-center gap-6"
                     >
                        <div className={`text-[12rem] drop-shadow-[0_0_60px_rgba(255,255,255,0.15)] filter brightness-125 ${selectedMode === 'ranked' ? 'text-gold-500' : 'text-white'}`}>
                          {modeInfo.icon}
                        </div>
                        <div className="flex gap-4">
                           <span className="bg-blue-600/20 text-blue-400 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.5em] border border-blue-500/30">Lobby 04-X</span>
                           {selectedMode === 'ranked' && <span className="bg-yellow-500/20 text-yellow-500 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.5em] border border-yellow-500/30">Tier Elite</span>}
                        </div>
                     </motion.div>
                   </AnimatePresence>
                </div>

                <div className="flex-1 p-14 flex flex-col gap-12">
                   <div className="flex flex-col gap-4">
                      <div className="flex items-center gap-3">
                         <LuShieldAlert className="text-blue-500" size={20} />
                         <span className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-500">Arena Protocols</span>
                      </div>
                      <h3 className="text-5xl font-black italic uppercase tracking-tighter text-white">{modeInfo.title}</h3>
                      <p className="text-slate-400 text-xl leading-relaxed font-medium opacity-80">{modeInfo.details}</p>
                   </div>

                   <div className="grid grid-cols-2 gap-12">
                      <DetailRow icon={<LuTimer />} label="Time Estimate" value={modeInfo.time} />
                      <DetailRow icon={<LuActivity />} label="Arena Load" value={modeInfo.difficulty} />
                      <DetailRow icon={<LuZap />} label="XP Multiplier" value="2.5x Standard" color="text-yellow-500" />
                      <DetailRow icon={<FaCoins />} label="Potential Spoils" value="500 - 10k" color="text-yellow-500" />
                      <DetailRow icon={<LuGlobe />} label="Server Hub" value="Asia-South" />
                      <DetailRow icon={<LuSignal />} label="Neural Latency" value="14ms" color="text-green-400" />
                   </div>

                   <div className="mt-auto p-10 rounded-[2.5rem] bg-gradient-to-r from-blue-600/10 to-transparent border border-white/5 flex items-center justify-between group">
                      <div className="flex items-center gap-6">
                         <div className="w-16 h-16 rounded-2xl bg-green-500/20 flex items-center justify-center text-green-400 border border-green-500/30 group-hover:scale-110 transition-transform">
                            <LuUsers size={32} />
                         </div>
                         <div className="flex flex-col">
                            <span className="text-xs font-black uppercase text-slate-500 tracking-widest">Active Agents</span>
                            <span className="text-2xl font-black italic text-green-400">4,829 ONLINE</span>
                         </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                         <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_#22c55e]" />
                         <span className="text-[10px] font-black text-green-500/60 uppercase">Stable</span>
                      </div>
                   </div>
                </div>
             </motion.div>
          </aside>
        </div>

        {/* --- BOTTOM BUTTONS --- */}
        <footer className="mt-14 flex items-center justify-between border-t border-white/5 pt-12 pb-4">
           <div className="flex gap-8">
              <FooterOption icon={<LuBookOpen />} label="Arena Codex" />
              <FooterOption icon={<LuShieldAlert />} label="Combat Rules" />
              <FooterOption icon={<LuInfo />} label="Match Mechanics" />
           </div>

           <div className="flex gap-10">
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: 'rgba(255,255,255,0.08)' }}
                whileTap={{ scale: 0.95 }}
                onClick={onBack}
                className="px-16 h-20 rounded-[2rem] bg-white/5 border border-white/10 font-black italic uppercase tracking-[0.2em] text-slate-400 hover:text-white transition-all shadow-xl"
              >
                Abort Mission
              </motion.button>
              <PremiumButton
                label="INITIALIZE ARENA"
                onClick={() => onStart(selectedMode)}
                color={modeInfo.color as any}
                size="lg"
                className="px-24 h-20 shadow-[0_20px_60px_rgba(37,99,235,0.3)] !rounded-[2rem]"
                icon={<LuZap size={28} className="animate-pulse" />}
              />
           </div>
        </footer>
      </div>
    </motion.div>
  )
}

// --- ATOMIC UI ---

const StatMiniPill = ({ label, value, icon, color = "text-white" }: any) => (
  <div className="flex items-center gap-5 group cursor-default">
     <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-2xl text-slate-500 group-hover:bg-white/10 group-hover:text-blue-400 transition-all border border-white/5 shadow-inner">
        {icon}
     </div>
     <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em]">{label}</span>
        <span className={`text-2xl font-black italic tracking-tighter ${color} leading-none mt-1`}>{value}</span>
     </div>
  </div>
)

const ModeCard = ({ mode, selected, onClick, index }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.05 }}
    whileHover={{ scale: 1.03, y: -8 }}
    whileTap={{ scale: 0.97 }}
    onClick={onClick}
    className={`
      relative p-10 rounded-[3.5rem] cursor-pointer transition-all duration-700 group overflow-hidden
      ${selected
        ? 'bg-blue-600 border-2 border-blue-400 shadow-[0_30px_70px_rgba(37,99,235,0.5)]'
        : 'glass-card bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/20 shadow-2xl'
      }
    `}
  >
    <div className="relative z-10 flex items-center gap-10">
       <div className={`
         w-24 h-24 rounded-3xl flex items-center justify-center text-5xl shadow-[0_15px_30px_rgba(0,0,0,0.3)] transition-all duration-700
         ${selected ? 'bg-white text-blue-600 scale-110 -rotate-3' : 'bg-white/5 text-blue-500 group-hover:bg-blue-600 group-hover:text-white'}
       `}>
          {mode.icon}
       </div>
       <div className="flex flex-col gap-2 flex-1">
          <h4 className={`text-3xl font-black italic uppercase tracking-tighter ${selected ? 'text-white' : 'text-white/90 group-hover:text-white'}`}>{mode.title}</h4>
          <p className={`text-base font-bold uppercase tracking-widest opacity-60 ${selected ? 'text-blue-100' : 'text-slate-500'}`}>{mode.subtitle}</p>
       </div>
       <div className="flex flex-col items-end gap-3">
          <div className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] ${selected ? 'bg-white/20 text-white' : 'bg-white/5 text-slate-400 border border-white/10'}`}>
            {mode.difficulty}
          </div>
          <div className="flex items-center gap-2">
             <LuZap size={18} className={selected ? 'text-white' : 'text-blue-500'} />
             <span className={`text-sm font-black italic tracking-widest uppercase ${selected ? 'text-white' : 'text-slate-400'}`}>{mode.reward}</span>
          </div>
       </div>
    </div>

    {/* Dynamic Background Element */}
    {selected && (
      <motion.div
        layoutId="mode-highlight"
        className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"
      />
    )}
  </motion.div>
)

const DetailRow = ({ icon, label, value, color = "text-white" }: any) => (
  <div className="flex flex-col gap-3 group">
     <div className="flex items-center gap-3 text-slate-500 group-hover:text-blue-400 transition-colors">
        <span className="text-2xl">{icon}</span>
        <span className="text-[11px] font-black uppercase tracking-[0.4em]">{label}</span>
     </div>
     <span className={`text-2xl font-black italic uppercase tracking-tighter ${color} drop-shadow-md`}>{value}</span>
  </div>
)

const FooterOption = ({ icon, label }: any) => (
  <button className="flex items-center gap-4 text-slate-500 hover:text-white transition-all group px-6 py-3 rounded-2xl hover:bg-white/5">
     <span className="text-2xl group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">{icon}</span>
     <span className="text-[11px] font-black uppercase tracking-[0.3em]">{label}</span>
  </button>
)

export default GameModeSelection
