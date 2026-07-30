import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuSword } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface FruitSliceProps {
  onBack: () => void
}

interface Item {
  id: number
  type: 'fruit' | 'bomb'
  icon: string
  x: number
  y: number
  vx: number
  vy: number
  sliced: boolean
}

const FRUITS = ['🍎', '🍉', '🍍', '🥝', '🍓', '🍊']

const FruitSlice = ({ onBack }: FruitSliceProps) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [score, setScore] = useState(0)
  const [items, setItems] = useState<Item[]>([])
  const [lives, setLives] = useState(3)
  const [combo, setCombo] = useState(0)
  const { user, updateStats, addCoins } = useGameStore()
  const containerRef = useRef<HTMLDivElement>(null)

  const spawnItem = useCallback(() => {
    const isBomb = Math.random() < 0.18
    const newItem: Item = {
      id: Date.now() + Math.random(),
      type: isBomb ? 'bomb' : 'fruit',
      icon: isBomb ? '💣' : FRUITS[Math.floor(Math.random() * FRUITS.length)],
      x: Math.random() * 70 + 15,
      y: 110,
      vx: (Math.random() - 0.5) * 5,
      vy: -18 - Math.random() * 6,
      sliced: false
    }
    setItems(prev => [...prev, newItem])
  }, [])

  useEffect(() => {
    let interval: any
    let physicsInterval: any

    if (phase === 'playing') {
      interval = setInterval(spawnItem, 900)
      physicsInterval = setInterval(() => {
        setItems(prev => prev.map(item => ({
          ...item,
          x: item.x + item.vx,
          y: item.y + item.vy,
          vy: item.vy + 0.35
        })).filter(item => item.y < 120))
      }, 25)
    }

    return () => {
      clearInterval(interval)
      clearInterval(physicsInterval)
    }
  }, [phase, spawnItem])

  useEffect(() => {
    if (lives <= 0 && phase === 'playing') {
      setPhase('result')
      updateStats('fruit', true, score)
      addCoins(score * 2)
    }
  }, [lives, phase, score, updateStats, addCoins])

  const handleSlice = (item: Item) => {
    if (item.sliced || phase !== 'playing') return

    setItems(prev => prev.map(i => i.id === item.id ? { ...i, sliced: true } : i))

    if (item.type === 'bomb') {
      setLives(l => l - 1)
      setCombo(0)
      audioManager.playSfx('defeat')
    } else {
      setScore(s => s + (10 * (Math.floor(combo/3) + 1)))
      setCombo(c => c + 1)
      audioManager.playSfx('score')
    }
  }

  const bgVariant = useMemo(() => {
    if (phase === 'result') return score > 100 ? 'win' : 'lose'
    return 'normal'
  }, [phase, score])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#050816]" ref={containerRef}>
      <BackgroundManager gameId="fruit" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: score, xp: user?.xp || 0 }}
        player2={{ name: "NINJA BOT", score: lives, isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="SCORE"
      />

      <header className="absolute top-24 left-0 right-0 p-6 flex justify-center z-20 pointer-events-none">
        <div className="flex flex-col items-center">
           <div className="flex gap-3 mb-2">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={false}
                  animate={{ scale: i < lives ? 1 : 0.8, opacity: i < lives ? 1 : 0.2 }}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${i < lives ? 'bg-red-500 border-red-400 shadow-[0_0_15px_#ef4444]' : 'bg-white/5 border-white/10'}`}
                />
              ))}
           </div>
           {combo >= 3 && (
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1.2 }} className="bg-gold-500 text-black px-4 py-0.5 rounded-full font-black italic text-xs tracking-tighter shadow-xl">
               COMBO x{Math.floor(combo/3) + 1}
             </motion.div>
           )}
        </div>
      </header>

      <main className="relative z-10 w-full h-full flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/40 backdrop-blur-md z-50">
               <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[4rem] border-white/10 shadow-2xl max-w-sm w-full">
                 <div className="w-24 h-24 bg-lime-500/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-lime-500/20 shadow-xl">
                   <LuSword className="text-6xl text-lime-400 animate-bounce" />
                 </div>
                 <h3 className="text-4xl font-black mb-4 italic uppercase tracking-tighter text-white">Ninja Strike</h3>
                 <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Slice fast, dodge bombs</p>
                 <PremiumButton label="ENTER DOJO" onClick={() => setPhase('playing')} color="green" size="xl" />
               </motion.div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="w-full h-full relative">
              {items.map(item => (
                <motion.div
                  key={item.id}
                  style={{ left: `${item.x}%`, top: `${item.y}%` }}
                  className={`absolute w-24 h-24 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center text-7xl cursor-crosshair select-none transition-all ${item.sliced ? 'opacity-0 scale-150' : 'opacity-100'}`}
                  onMouseEnter={() => handleSlice(item)}
                >
                  <span className="drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)] group-active:scale-90">{item.icon}</span>
                  {item.sliced && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <motion.div
                        initial={{ width: 0, opacity: 1 }}
                        animate={{ width: '200%', opacity: 0 }}
                        transition={{ duration: 0.4 }}
                        className="h-2 bg-white shadow-[0_0_30px_white] rotate-45 rounded-full"
                      />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={{ name: user?.name || "You", avatar: user?.avatar, isUser: true }}
          title="SESSION OVER"
          stats={[
            { label: 'TOTAL SLICES', value: score / 10 },
            { label: 'BEST COMBO', value: `x${Math.floor(combo/3) + 1}` },
            { label: 'SCORE', value: score },
            { label: 'RANK', value: score > 300 ? 'SHOGUN' : 'NINJA' }
          ]}
          xpEarned={Math.floor(score / 5)}
          coinsEarned={score * 2}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={() => { setPhase('playing'); setScore(0); setLives(3); setItems([]); setCombo(0); }}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default FruitSlice
