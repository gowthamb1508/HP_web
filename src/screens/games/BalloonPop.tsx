import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuDices } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface BalloonPopProps {
  onBack: () => void
}

interface Balloon {
  id: number
  x: number
  color: string
  size: number
  speed: number
}

const COLORS = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899']

const BalloonPop = ({ onBack }: BalloonPopProps) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [score, setScore] = useState(0)
  const [balloons, setBalloons] = useState<Balloon[]>([])
  const [timeLeft, setTimeLeft] = useState(30)
  const [combo, setCombo] = useState(0)
  const { user, updateStats, addCoins } = useGameStore()

  const spawnBalloon = useCallback(() => {
    const newBalloon: Balloon = {
      id: Date.now() + Math.random(),
      x: Math.random() * 80 + 10,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 50 + 80,
      speed: Math.random() * 3 + 4
    }
    setBalloons(prev => [...prev, newBalloon])
  }, [])

  useEffect(() => {
    let interval: any
    let timer: any

    if (phase === 'playing') {
      interval = setInterval(spawnBalloon, 450)
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000)
    }

    return () => {
      clearInterval(interval)
      clearInterval(timer)
    }
  }, [phase, spawnBalloon])

  useEffect(() => {
    if (timeLeft <= 0 && phase === 'playing') {
      setPhase('result')
      updateStats('balloon', true, score)
      addCoins(Math.floor(score / 5))
    }
  }, [timeLeft, phase, score, updateStats, addCoins])

  const popBalloon = (id: number) => {
    setScore(s => s + 10 + (combo * 2))
    setCombo(c => c + 1)
    setBalloons(prev => prev.filter(b => b.id !== id))
    audioManager.playSfx('score')

    // Auto-reset combo after 1s if no pop
    clearTimeout((window as any).comboTimer)
    ;(window as any).comboTimer = setTimeout(() => setCombo(0), 1000)
  }

  const bgVariant = useMemo(() => {
    if (phase === 'result') return score > 150 ? 'win' : 'lose'
    return 'normal'
  }, [phase, score])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col bg-[#050816]">
      <BackgroundManager gameId="balloon" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: score, xp: user?.xp || 0 }}
        player2={{ name: "FESTIVAL", score: timeLeft, isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="SCORE"
      />

      <main className="relative z-10 w-full h-full flex flex-col">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/40 backdrop-blur-md z-50">
               <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[4rem] border-white/10 shadow-2xl max-w-sm w-full">
                 <div className="w-24 h-24 bg-pink-500/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-pink-500/20 shadow-xl">
                   <LuDices className="text-6xl text-pink-500 animate-spin-slow" />
                 </div>
                 <h3 className="text-4xl font-black mb-4 italic uppercase tracking-tighter text-white">Party Burst</h3>
                 <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Chain pops for bonuses</p>
                 <PremiumButton label="START PARTY" onClick={() => setPhase('playing')} color="purple" size="xl" />
               </motion.div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="flex-1 relative">
              <div className="absolute top-40 left-1/2 -translate-x-1/2 flex flex-col items-center select-none z-0">
                 <span className="text-[12rem] font-black italic text-white/[0.03] tracking-tighter leading-none">{score}</span>
                 {combo > 1 && (
                   <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="bg-gradient-to-r from-pink-500 to-rose-500 px-8 py-1 rounded-full font-black italic text-white tracking-widest shadow-2xl border-2 border-white/20">
                     {combo}X COMBO!
                   </motion.div>
                 )}
              </div>

              {balloons.map(balloon => (
                <motion.div
                  key={balloon.id}
                  initial={{ y: '110vh' }}
                  animate={{ y: '-20vh' }}
                  transition={{ duration: balloon.speed, ease: "linear" }}
                  onAnimationComplete={() => setBalloons(prev => prev.filter(b => b.id !== balloon.id))}
                  onClick={() => popBalloon(balloon.id)}
                  className="absolute cursor-pointer group active:scale-75 transition-transform"
                  style={{
                    left: `${balloon.x}%`,
                    width: balloon.size,
                    height: balloon.size * 1.3,
                    backgroundColor: balloon.color,
                    borderRadius: '50% 50% 50% 50% / 40% 40% 60% 60%',
                    boxShadow: `inset -15px -15px 30px rgba(0,0,0,0.2), 0 20px 40px rgba(0,0,0,0.3), 0 0 20px ${balloon.color}44`,
                  }}
                >
                  <div className="absolute inset-0 bg-white/10 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-[15%] left-[20%] w-[25%] h-[20%] bg-white/40 rounded-full blur-[3px]" />
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-0.5 h-16 bg-white/20" />
                </motion.div>
              ))}
            </div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={{ name: user?.name || "You", avatar: user?.avatar, isUser: true }}
          title="FESTIVAL OVER"
          stats={[
            { label: 'TOTAL SCORE', value: score },
            { label: 'MAX COMBO', value: combo },
            { label: 'POPS / SEC', value: (score / 300).toFixed(1) },
            { label: 'REWARD', value: `${Math.floor(score/5)} Coins` }
          ]}
          xpEarned={Math.floor(score / 5)}
          coinsEarned={Math.floor(score / 5)}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={() => { setPhase('playing'); setScore(0); setTimeLeft(30); setBalloons([]); setCombo(0); }}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default BalloonPop
