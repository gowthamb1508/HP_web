import { motion } from 'framer-motion'
import { FaArrowLeft, FaChartLine, FaFire, FaCoins, FaStar } from 'react-icons/fa'
import { useGameStore } from '../services/store'

interface StatsScreenProps {
  onBack: () => void
}

const GAME_NAMES: Record<string, string> = {
  cricket: 'Hand Cricket',
  rps: 'Rock Paper Scissors',
  duel: 'Finger Duel',
  tictactoe: 'Tic Tac Toe',
  tap: 'Tap Challenge',
  football: 'Football Tap',
  toss: 'Paper Toss',
  basketball: 'Basketball Shoot',
  fruit: 'Fruit Slice',
  balloon: 'Balloon Pop'
};

const StatsScreen = ({ onBack }: StatsScreenProps) => {
  const { user } = useGameStore()

  if (!user) return null

  const statsList = [
    { label: 'Games Played', value: user?.stats?.gamesPlayed || 0, icon: <FaChartLine />, color: 'text-blue-500' },
    { label: 'Total Wins', value: user?.stats?.wins || 0, icon: <FaStar />, color: 'text-gold-500' },
    { label: 'Coins Earned', value: user?.stats?.coins || 0, icon: <FaCoins />, color: 'text-yellow-500' },
    { label: 'Win Rate', value: `${(user?.stats?.gamesPlayed || 0) > 0 ? Math.round(((user?.stats?.wins || 0) / (user?.stats?.gamesPlayed || 1)) * 100) : 0}%`, icon: <FaFire />, color: 'text-red-500' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, x: -100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="fixed inset-0 z-50 bg-premium-dark overflow-y-auto p-6"
    >
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <button onClick={onBack} className="w-12 h-12 flex items-center justify-center glass-morphism rounded-xl">
            <FaArrowLeft />
          </button>
          <h2 className="text-3xl font-black italic tracking-tighter">STATISTICS</h2>
          <div className="w-12 h-12" />
        </header>

        {/* Level Card */}
        <div className="glass-morphism rounded-3xl p-8 mb-8 flex flex-col md:flex-row items-center gap-8 border border-white/10">
           <div className="w-32 h-32 rounded-full border-4 border-blue-500 flex items-center justify-center relative">
              <span className="text-4xl font-black italic">{user.level}</span>
              <div className="absolute -bottom-2 bg-blue-500 px-3 py-1 rounded-full text-xs font-bold">LEVEL</div>
           </div>
           <div className="flex-1 w-full">
              <div className="flex justify-between mb-2">
                 <span className="font-bold">XP PROGRESS</span>
                 <span className="text-slate-400">{user.xp % 500} / 500</span>
              </div>
              <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border border-white/10">
                 <motion.div
                   initial={{ width: 0 }}
                   animate={{ width: `${(user.xp % 500) / 5}%` }}
                   className="h-full bg-gradient-to-r from-blue-600 to-purple-600"
                 />
              </div>
           </div>
        </div>

        {/* Grid Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
           {statsList.map((stat, i) => (
             <div key={i} className="glass-card p-6 rounded-2xl text-center">
                <div className={`text-2xl mb-2 flex justify-center ${stat.color}`}>{stat.icon}</div>
                <div className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</div>
                <div className="text-2xl font-black">{stat.value}</div>
             </div>
           ))}
        </div>

        {/* High Scores */}
        <h3 className="text-2xl font-black italic mb-6">PERSONAL BESTS</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           {Object.entries(user?.stats?.highScores || {}).map(([gameId, score], i) => (
             <div key={i} className="glass-card p-4 rounded-xl flex items-center justify-between">
                <span className="font-bold uppercase tracking-widest text-slate-400">
                  {GAME_NAMES[gameId] || gameId.replace(/([A-Z])/g, ' $1')}
                </span>
                <span className="text-xl font-black text-blue-500">{score}</span>
             </div>
           ))}
        </div>
      </div>
    </motion.div>
  )
}

export default StatsScreen
