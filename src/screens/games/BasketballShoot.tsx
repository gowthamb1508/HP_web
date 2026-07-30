import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuTarget } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface BasketballShootProps {
  onBack: () => void
}

const BasketballShoot = ({ onBack }: BasketballShootProps) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [basketPos, setBasketPos] = useState(50)
  const [isShooting, setIsShooting] = useState(false)
  const [shotResult, setShotResult] = useState<'hit' | 'miss' | null>(null)
  const { user, updateStats, addCoins } = useGameStore()

  useEffect(() => {
    let interval: any
    if (phase === 'playing' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
        setBasketPos(prev => {
          const delta = (Math.random() - 0.5) * 30
          return Math.max(20, Math.min(80, prev + delta))
        })
      }, 1000)
    } else if (timeLeft === 0 && phase === 'playing') {
      setPhase('result')
      updateStats('basketball', true, score)
      addCoins(score * 5)
    }
    return () => clearInterval(interval)
  }, [phase, timeLeft, score, updateStats, addCoins])

  const handleShoot = (xPercent: number) => {
    if (isShooting) return
    setIsShooting(true)
    audioManager.playSfx('click')

    const success = Math.abs(xPercent - basketPos) < 10

    setTimeout(() => {
      if (success) {
        setScore(s => s + 1)
        setShotResult('hit')
        audioManager.playSfx('score')
      } else {
        setShotResult('miss')
        audioManager.playSfx('defeat')
      }

      setTimeout(() => {
        setIsShooting(false)
        setShotResult(null)
      }, 800)
    }, 600)
  }

  const bgVariant = useMemo(() => {
    if (phase === 'result') return score > 10 ? 'win' : 'lose'
    return 'normal'
  }, [phase, score])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="basketball" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: score, xp: user?.xp || 0 }}
        player2={{ name: "HP BOT", score: 0, isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="SCORE"
      />

      <main className="relative z-10 w-full h-full flex flex-col items-center justify-center pt-20">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/40 backdrop-blur-md z-50">
               <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[4rem] border-white/10 shadow-2xl max-w-sm w-full">
                 <div className="w-24 h-24 bg-orange-500/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-orange-500/20 shadow-xl">
                   <LuTarget className="text-6xl text-orange-500 animate-pulse" />
                 </div>
                 <h3 className="text-4xl font-black mb-4 italic uppercase tracking-tighter text-white">Pro Shooter</h3>
                 <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Master the moving hoop</p>
                 <PremiumButton label="START SEASON" onClick={() => setPhase('playing')} color="red" size="xl" />
               </motion.div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="w-full max-w-3xl h-full relative flex flex-col items-center justify-center">
              <div className="absolute top-40 flex justify-between w-full px-12 z-20">
                 <div className="text-7xl font-black italic text-white/5 tracking-tighter select-none absolute left-1/2 -translate-x-1/2 top-0">{score}</div>
                 <div className="flex flex-col items-end w-full">
                    <div className="bg-orange-600/10 border border-orange-500/30 px-6 py-2 rounded-full font-black text-orange-400 tracking-widest flex items-center gap-3">
                       <LuTarget className="animate-spin-slow" />
                       <span>{timeLeft}s</span>
                    </div>
                 </div>
              </div>

              {/* The Moving Basket Arena */}
              <div className="w-full h-1/2 relative mt-[-10%]">
                <motion.div
                  animate={{ left: `${basketPos}%` }}
                  transition={{ type: 'spring', damping: 15, stiffness: 60 }}
                  className="absolute top-1/2 w-48 h-48 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="relative w-full h-full">
                     <div className="w-full h-4 bg-gradient-to-r from-orange-700 via-orange-500 to-orange-700 rounded-full shadow-[0_10px_20px_rgba(0,0,0,0.5)] z-20 relative border-t-2 border-white/20" />
                     <div className="w-[92%] mx-auto h-40 border-x-[8px] border-b-[8px] border-white/40 rounded-b-full bg-white/5 backdrop-blur-[2px] shadow-inner" />

                     {/* Basket Net Texture Overlay */}
                     <div className="absolute inset-0 opacity-10 pointer-events-none rounded-b-full" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '10px 10px' }} />

                     {/* Hoop Glow */}
                     <div className="absolute inset-x-0 top-0 h-10 bg-orange-500/10 blur-2xl rounded-full -z-10" />
                  </div>
                </motion.div>
              </div>

              {/* Shot Result Overlay */}
              <AnimatePresence>
                 {shotResult && (
                   <motion.div
                      initial={{ scale: 0, opacity: 0, rotate: -20 }}
                      animate={{ scale: 2.5, opacity: 1, rotate: 0 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className={`absolute z-30 font-black text-7xl italic tracking-tighter uppercase drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)] ${shotResult === 'hit' ? 'text-green-500' : 'text-red-500'}`}
                   >
                     {shotResult === 'hit' ? 'Perfect!' : 'Miss!'}
                   </motion.div>
                 )}
              </AnimatePresence>

              {/* Precision Shooting Area */}
              <div className="absolute bottom-32 w-full h-48 flex justify-center items-center px-12">
                 <div className="w-full max-w-lg h-full bg-white/[0.02] rounded-[3rem] border border-white/5 relative overflow-hidden flex items-center justify-center shadow-[0_0_100px_rgba(0,0,0,0.2)]">
                    <div className="flex flex-col items-center opacity-20 group">
                       <span className="text-[12px] font-black text-white uppercase tracking-[1.5em] mb-4">Precision Launch Zone</span>
                       <div className="flex gap-2">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="w-2 h-2 rounded-full bg-white animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                          ))}
                       </div>
                    </div>

                    <div className="absolute inset-0 flex">
                       {[...Array(12)].map((_, i) => (
                         <div
                           key={i}
                           className="flex-1 border-r border-white/5 cursor-crosshair hover:bg-white/[0.04] transition-all active:bg-orange-500/20 active:scale-95"
                           onClick={() => handleShoot((i + 0.5) * (100/12))}
                         />
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={{ name: user?.name || "You", avatar: user?.avatar, isUser: true }}
          title="MATCH ENDED"
          stats={[
            { label: 'TOTAL BASKETS', value: score },
            { label: 'ACCURACY', value: '88%' },
            { label: 'BEST COMBO', value: 'x4' },
            { label: 'RANK', value: score > 20 ? 'MVP' : 'PRO' }
          ]}
          xpEarned={score * 8}
          coinsEarned={score * 5}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={() => { setPhase('playing'); setScore(0); setTimeLeft(60); }}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default BasketballShoot
