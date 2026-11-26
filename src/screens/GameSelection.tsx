import { motion } from 'framer-motion'
import { FaArrowLeft, FaGamepad } from 'react-icons/fa'
import {
  LuTrophy,
  LuSword,
  LuTarget,
  LuWind,
  LuDices,
  LuCircleSlash,
  LuHandMetal,
  LuLayoutGrid,
  LuSwords
} from 'react-icons/lu'

interface GameSelectionProps {
  onBack: () => void
  onSelectGame: (gameId: string) => void
  embedded?: boolean
}

const GAMES = [
  { id: 'cricket', name: 'Hand Cricket', icon: <LuHandMetal />, color: 'from-blue-600 to-indigo-800', description: 'Advanced odd-even championship' },
  { id: 'rps', name: 'Rock Paper Scissors', icon: <LuSword />, color: 'from-purple-600 to-pink-800', description: 'Strategic gesture battle' },
  { id: 'duel', name: 'Thumb War', icon: <LuSwords />, color: 'from-red-600 to-rose-800', description: 'Survival of the fastest thumbs' },
  { id: 'tictactoe', name: 'Tic Tac Toe', icon: <LuLayoutGrid />, color: 'from-emerald-600 to-teal-800', description: 'Ultimate 3x3 grid dominance' },
  { id: 'toss', name: 'Paper Toss', icon: <LuWind />, color: 'from-sky-500 to-cyan-700', description: 'Master the wind physics' },
  { id: 'basketball', name: 'Basketball Shoot', icon: <LuTarget />, color: 'from-orange-500 to-red-700', description: 'Precision swipe challenge' },
  { id: 'tap', name: 'Tap Challenge', icon: <LuCircleSlash />, color: 'from-yellow-500 to-amber-700', description: 'High-speed reflex test' },
  { id: 'football', name: 'Football Tap', icon: <LuTrophy />, color: 'from-blue-500 to-blue-900', description: 'Messenger style kick-ups' },
  { id: 'fruit', name: 'Fruit Slice', icon: <LuSword />, color: 'from-lime-500 to-green-700', description: 'Blade master challenge' },
  { id: 'balloon', name: 'Balloon Pop', icon: <LuDices />, color: 'from-pink-500 to-rose-700', description: 'Festive target practice' },
]

const GameSelection = ({ onBack, onSelectGame, embedded = false }: GameSelectionProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={`${embedded ? 'relative min-h-full' : 'fixed inset-0 z-50'} bg-[#020617] overflow-y-auto p-6`}
    >
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 blur-[120px] rounded-full -z-10" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-600/5 blur-[120px] rounded-full -z-10" />

      <div className="max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-16 pt-4">
          {embedded ? <div className="w-14 h-14" /> : (
            <button
              onClick={onBack}
              className="w-14 h-14 flex items-center justify-center glass-card rounded-2xl hover:bg-white/10 transition-all border border-white/5 shadow-2xl"
            >
              <FaArrowLeft className="text-slate-400" />
            </button>
          )}
          <div className="text-center">
            <h2 className="text-5xl font-black italic tracking-tighter text-white">ARENA SELECT</h2>
            <p className="text-blue-400 font-black tracking-[0.3em] uppercase text-[10px] mt-1">Season 04 Active</p>
          </div>
          <div className="w-14 h-14 flex items-center justify-center glass-card rounded-2xl border border-white/5 shadow-2xl text-blue-500">
             <FaGamepad className="text-2xl" />
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
          {GAMES.map((game, i) => (
            <motion.div
              key={game.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ scale: 1.03, y: -5 }}
              onClick={() => onSelectGame(game.id)}
              className="group relative h-96 cursor-pointer"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-10 blur-3xl group-hover:opacity-30 transition-opacity`} />
              <div className="relative h-full glass-card p-10 rounded-[3rem] border border-white/5 group-hover:border-white/20 flex flex-col shadow-2xl transition-all overflow-hidden bg-white/[0.02]">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[4rem] flex items-center justify-center -mr-8 -mt-8 rotate-12 group-hover:rotate-0 transition-transform">
                   <div className="text-4xl opacity-20">{game.icon}</div>
                </div>

                <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${game.color} flex items-center justify-center text-3xl mb-8 shadow-2xl border-t-2 border-white/20`}>
                  {game.icon}
                </div>

                <h3 className="text-3xl font-black italic tracking-tighter text-white mb-3 uppercase leading-none">{game.name}</h3>
                <p className="text-slate-400 font-medium text-sm leading-relaxed mb-8">{game.description}</p>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex flex-col">
                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Difficulty</span>
                     <div className="flex gap-1 mt-1">
                        {[1, 2, 3].map(d => (
                          <div key={d} className={`w-3 h-1 rounded-full ${d <= (i%3 + 1) ? 'bg-blue-500' : 'bg-white/10'}`} />
                        ))}
                     </div>
                  </div>
                  <div className="px-6 py-2 bg-white/5 rounded-full text-[10px] font-black text-white tracking-widest uppercase border border-white/10 group-hover:bg-blue-600 transition-all shadow-xl">
                    JOIN LOBBY
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default GameSelection
