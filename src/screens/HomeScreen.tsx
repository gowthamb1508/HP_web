import { motion } from 'framer-motion'
import { FaGem, FaCoins, FaBolt, FaHome, FaUser, FaTrophy, FaMedal, FaShoppingBag } from 'react-icons/fa'
import { useGameStore } from '../services/store'

interface HomeScreenProps {
  onStartGame: () => void
  onShowStats: () => void
  onShowAchievements: () => void
  onShowSettings: () => void
}

const HomeScreen = ({ onStartGame, onShowStats, onShowAchievements, onShowSettings }: HomeScreenProps) => {
  const { user, setCurrentGame } = useGameStore()

  const games = [
    { id: 'cricket', name: 'Hand Cricket', emoji: '🏏', color: 'from-blue-600 to-indigo-800' },
    { id: 'rps', name: 'Rock Paper Scissors', emoji: '✊', color: 'from-purple-600 to-pink-800' },
    { id: 'duel', name: 'Thumb War', emoji: '👍', color: 'from-red-600 to-rose-800' },
    { id: 'tictactoe', name: 'Tic Tac Toe', emoji: '❌', color: 'from-emerald-600 to-teal-800' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full h-full relative flex flex-col bg-[#020617]"
    >
      {/* Stadium Background Overlay */}
      <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#020617] via-[#020617]/40 to-[#020617]" />

      {/* Header Profile Section (image_7) */}
      <header className="relative z-10 p-4 md:p-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
             <div className="w-16 h-16 rounded-2xl border-4 border-white/20 overflow-hidden shadow-2xl">
                <img src={user?.avatar} alt="Profile" className="w-full h-full object-cover" />
             </div>
             <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gold-500 rounded-lg flex items-center justify-center text-[10px] font-black text-black border-2 border-[#020617] shadow-xl">
                28
             </div>
          </div>
          <div className="flex flex-col">
             <h2 className="text-xl font-black italic tracking-tighter text-white leading-none mb-1">{user?.name || 'Player'}</h2>
             <div className="flex items-center gap-2">
                <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                   <div className="w-3/4 h-full bg-blue-500" />
                </div>
                <span className="text-[10px] font-black text-blue-400">XP 840/1000</span>
             </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
           <ResourcePill icon={<FaCoins className="text-yellow-500" />} value={user?.stats.coins || 0} color="yellow" />
           <ResourcePill icon={<FaGem className="text-cyan-400" />} value={250} color="cyan" />
           <button onClick={onShowSettings} className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-white border border-white/10 ml-2">
             <FaBolt className="text-blue-500" />
           </button>
        </div>
      </header>

      {/* Main Game Grid (image_7) */}
      <main className="relative z-10 flex-1 flex flex-col items-center px-6 pt-10 overflow-y-auto">
        <div className="w-full max-w-6xl">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-3xl font-black italic tracking-tighter text-white uppercase">World Series</h3>
              <button onClick={onStartGame} className="text-[10px] font-black text-blue-400 tracking-widest uppercase hover:text-white transition-colors">See All Games</button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {games.map((game, i) => (
                <motion.div
                  key={game.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  onClick={() => setCurrentGame(game.id)}
                  className="group relative h-80 cursor-pointer"
                >
                   <div className={`absolute inset-0 bg-gradient-to-br ${game.color} rounded-[3rem] opacity-20 border-2 border-white/10 group-hover:opacity-40 transition-opacity shadow-2xl`} />
                   <div className="absolute inset-0 glass-card rounded-[3rem] border border-white/5 flex flex-col items-center justify-center p-8 text-center">
                      <div className="text-9xl mb-6 drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)] group-hover:scale-110 transition-transform">{game.emoji}</div>
                      <h4 className="text-2xl font-black italic tracking-tighter text-white uppercase">{game.name}</h4>
                      <div className="mt-4 px-6 py-2 bg-white/5 rounded-full text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase border border-white/5 group-hover:bg-blue-600 group-hover:text-white transition-all">Play Now</div>
                   </div>
                </motion.div>
              ))}
           </div>
        </div>

        {/* Promotional Banner */}
        <div className="w-full max-w-6xl mt-12 mb-20">
           <div className="glass-card p-8 rounded-[3rem] border border-white/5 relative overflow-hidden flex items-center gap-8 bg-gradient-to-r from-blue-600/10 to-transparent">
              <div className="absolute top-0 right-0 w-64 h-full bg-blue-500/5 blur-[100px] -z-10" />
              <div className="w-20 h-20 bg-blue-500/20 rounded-3xl flex items-center justify-center text-4xl border border-blue-500/30">🎁</div>
              <div className="flex-1">
                 <h4 className="text-2xl font-black italic text-white uppercase tracking-tighter mb-1">Weekly Battle Pass</h4>
                 <p className="text-slate-400 font-medium">Unlock 50+ premium rewards and legendary skins.</p>
              </div>
              <PremiumButton label="Explore" onClick={() => {}} color="blue" />
           </div>
        </div>
      </main>

      {/* Bottom Navigation Bar (image_7) */}
      <footer className="relative z-10 p-6 flex justify-center">
        <div className="glass-card rounded-[2.5rem] p-3 flex gap-4 border border-white/10 shadow-[0_-20px_50px_rgba(0,0,0,0.3)]">
           <NavItem icon={<FaHome />} active />
           <NavItem icon={<FaTrophy />} onClick={onShowAchievements} />
           <NavItem icon={<FaMedal />} onClick={onShowStats} />
           <NavItem icon={<FaShoppingBag />} />
           <NavItem icon={<FaUser />} />
        </div>
      </footer>
    </motion.div>
  )
}

const ResourcePill = ({ icon, value, color }: any) => (
  <div className="bg-black/40 backdrop-blur-xl border border-white/5 px-4 py-2 rounded-full flex items-center gap-3 shadow-xl pointer-events-auto">
    <span className="text-sm">{icon}</span>
    <span className={`text-xs font-black italic ${color === 'yellow' ? 'text-yellow-500' : color === 'cyan' ? 'text-cyan-400' : 'text-blue-500'}`}>{value}</span>
  </div>
);

const NavItem = ({ icon, active = false, onClick }: any) => (
  <motion.div
    onClick={onClick}
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.9 }}
    className={`w-14 h-14 flex items-center justify-center rounded-2xl cursor-pointer transition-all ${
      active ? 'bg-blue-600 text-white shadow-2xl shadow-blue-500/50' : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <div className="text-xl">{icon}</div>
  </motion.div>
)

const PremiumButton = ({ label, onClick, color }: any) => (
  <button
    onClick={onClick}
    className={`px-8 py-3 rounded-2xl font-black tracking-widest uppercase italic text-xs transition-all active:scale-95 ${
      color === 'blue' ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30' : 'bg-white text-black'
    }`}
  >
    {label}
  </button>
)

export default HomeScreen
