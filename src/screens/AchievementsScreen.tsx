import { motion } from 'framer-motion'
import { FaArrowLeft, FaLock } from 'react-icons/fa'
import { useGameStore } from '../services/store'

interface AchievementsScreenProps {
  onBack: () => void
}

const AchievementsScreen = ({ onBack }: AchievementsScreenProps) => {
  const { user } = useGameStore()

  if (!user) return null

  const categories = ['Beginner', 'Pro', 'Legendary']

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="fixed inset-0 z-50 bg-premium-dark overflow-y-auto p-6"
    >
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-12">
          <button onClick={onBack} className="w-12 h-12 flex items-center justify-center glass-morphism rounded-xl">
            <FaArrowLeft />
          </button>
          <div className="text-center">
             <h2 className="text-3xl font-black italic tracking-tighter">ACHIEVEMENTS</h2>
             <p className="text-slate-400 font-medium">{user?.achievements?.filter(a => a.unlocked).length || 0} / {user?.achievements?.length || 0} UNLOCKED</p>
          </div>
          <div className="w-12 h-12" />
        </header>

        {categories.map(cat => (
          <div key={cat} className="mb-12">
            <h3 className={`text-xl font-black italic mb-6 tracking-widest uppercase ${
              cat === 'Beginner' ? 'text-blue-400' : cat === 'Pro' ? 'text-purple-400' : 'text-gold-500'
            }`}>
              {cat} Badges
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {(user?.achievements || []).filter(a => a.category === cat).map((ach) => (
                <div
                  key={ach.id}
                  className={`relative p-6 rounded-3xl text-center border transition-all ${
                    ach.unlocked
                      ? 'glass-card border-white/20'
                      : 'bg-black/40 border-white/5 opacity-50 grayscale'
                  }`}
                >
                  <div className="text-4xl mb-3">{ach.unlocked ? ach.icon : <FaLock className="mx-auto text-slate-600 text-2xl" />}</div>
                  <h4 className="text-xs font-black uppercase tracking-tighter mb-1">{ach.title}</h4>
                  <p className="text-[10px] text-slate-500 leading-tight">{ach.description}</p>

                  {ach.unlocked && (
                    <motion.div
                      layoutId={`glow-${ach.id}`}
                      className="absolute inset-0 bg-blue-500/10 blur-xl rounded-full -z-10"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export default AchievementsScreen
