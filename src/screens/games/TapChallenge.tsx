import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuTimer, LuZap } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface TapChallengeProps {
  onBack: () => void
}

const TapChallenge = ({ onBack }: TapChallengeProps) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [duration, setDuration] = useState(10)
  const [timeLeft, setTimeLeft] = useState(10)
  const [taps, setTaps] = useState(0)
  const { user, updateStats, addCoins } = useGameStore()

  const startGame = (d: number) => {
    setDuration(d)
    setTimeLeft(d)
    setTaps(0)
    setPhase('playing')
    audioManager.playSfx('click')
  }

  const handleTap = () => {
    if (phase === 'playing') {
      setTaps(prev => prev + 1)
      audioManager.playSfx('click')
    }
  }

  useEffect(() => {
    let interval: any
    if (phase === 'playing' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
      }, 1000)
    } else if (timeLeft === 0 && phase === 'playing') {
      setPhase('result')
      updateStats('tap', true, taps)
      addCoins(Math.floor(taps / 2))
    }
    return () => clearInterval(interval)
  }, [phase, timeLeft, taps, updateStats, addCoins])

  const bgVariant = useMemo(() => {
    if (phase === 'result') return taps > (duration * 5) ? 'win' : 'lose'
    return 'normal'
  }, [phase, taps, duration])

  const cps = (taps / (duration - timeLeft || 0.1)).toFixed(1)

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="tap" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: taps, xp: user?.xp || 0 }}
        player2={{ name: "CHALLENGE", score: duration, isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="TAPS"
      />

      <main className="relative z-10 w-full h-full flex flex-col items-center justify-center p-6 mt-20">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[3rem] border-white/5 max-w-md w-full">
              <div className="w-24 h-24 bg-blue-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-blue-500/20">
                <LuZap className="text-5xl text-blue-500 animate-pulse" />
              </div>
              <h3 className="text-3xl font-black mb-8 italic tracking-tighter text-white uppercase">Select Intensity</h3>
              <div className="flex flex-col gap-4">
                {[10, 30].map(d => (
                  <PremiumButton
                    key={d}
                    label={`${d} SECONDS`}
                    onClick={() => startGame(d)}
                    color={d === 10 ? 'blue' : 'purple'}
                    size="lg"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'playing' && (
            <motion.div
              key="playing"
              className="w-full h-full flex flex-col items-center justify-center cursor-pointer select-none"
              onClick={handleTap}
            >
              {/* Massive Speed Meter */}
              <div className="flex flex-col items-center mb-12">
                 <div className="text-[12rem] font-black italic text-white/[0.05] absolute inset-0 flex items-center justify-center pointer-events-none tracking-tighter leading-none">
                   {taps}
                 </div>

                 <div className="relative z-10 flex flex-col items-center">
                    <div className="flex items-center gap-3 mb-16 bg-blue-600/10 border border-blue-500/30 px-8 py-3 rounded-full font-black text-blue-400 tracking-widest shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                       <LuTimer className="text-2xl animate-spin-slow" />
                       <span className="text-xl">{timeLeft}s</span>
                    </div>

                    <motion.div
                      whileTap={{ scale: 0.92 }}
                      className="w-80 h-80 rounded-full bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-900 flex items-center justify-center shadow-[0_0_100px_rgba(37,99,235,0.4)] border-[14px] border-white/10 relative group"
                    >
                      <div className="absolute inset-0 bg-white/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="flex flex-col items-center drop-shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
                         <span className="text-6xl font-black italic text-white tracking-widest uppercase">Tap!</span>
                         <span className="text-sm font-black text-blue-300 tracking-[0.5em] mt-2">{cps} CPS</span>
                      </div>
                    </motion.div>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={{ name: user?.name || "You", avatar: user?.avatar, isUser: true }}
          title="CHALLENGE COMPLETE"
          stats={[
            { label: 'TOTAL TAPS', value: taps },
            { label: 'SPEED', value: `${cps} CPS` },
            { label: 'DURATION', value: `${duration}s` },
            { label: 'RANK', value: taps > 100 ? 'LEGEND' : 'ELITE' }
          ]}
          xpEarned={Math.min(50, taps)}
          coinsEarned={Math.floor(taps / 2)}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={() => setPhase('setup')}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default TapChallenge
