import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuZap } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'

interface FingerDuelProps {
  onBack: () => void
}

const FingerDuel = ({ onBack }: FingerDuelProps) => {
  const { user, updateStats, addCoins } = useGameStore()
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [playerPower, setPlayerPower] = useState(50)
  const [cpuPower, setCpuPower] = useState(50)
  const [timeLeft, setTimeLeft] = useState(10)

  const startGame = () => {
    setPhase('playing')
    setPlayerPower(50)
    setCpuPower(50)
    setTimeLeft(10)
  }

  const handleTap = () => {
    if (phase !== 'playing') return
    setPlayerPower(prev => Math.min(prev + 4, 100))
    setCpuPower(prev => Math.max(prev - 2, 0))
  }

  useEffect(() => {
    let interval: any
    if (phase === 'playing' && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1)
        // CPU difficulty logic
        setCpuPower(prev => Math.min(prev + 3, 100))
        setPlayerPower(prev => Math.max(prev - 1.5, 0))
      }, 1000)
    } else if (timeLeft === 0 && phase === 'playing') {
      setPhase('result')
      const win = playerPower > cpuPower
      updateStats('duel', win, playerPower)
      if (win) {
        addCoins(50)
      }
    }
    return () => clearInterval(interval)
  }, [phase, timeLeft, playerPower, cpuPower, updateStats, addCoins])

  const bgVariant = useMemo(() => {
    if (phase === 'result') return playerPower > cpuPower ? 'win' : 'lose'
    return 'normal'
  }, [phase, playerPower, cpuPower])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="duel" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: Math.round(playerPower), xp: user?.xp || 0 }}
        player2={{ name: "HP BOT", score: Math.round(cpuPower), isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="POWER"
      />

      <main className="relative z-10 w-full max-w-4xl flex flex-col items-center p-6 mt-20">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.div
              key="setup"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="text-center"
            >
              <div className="w-32 h-32 bg-yellow-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border border-yellow-500/20 shadow-2xl">
                <LuZap className="text-7xl text-yellow-500 animate-pulse" />
              </div>
              <h3 className="text-5xl font-black mb-4 italic tracking-tighter text-white">POWER BATTLE</h3>
              <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Push the opponent back!</p>

              <PremiumButton
                label="START DUEL"
                onClick={startGame}
                color="gold"
                size="xl"
              />
            </motion.div>
          )}

          {phase === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full flex flex-col items-center"
              onClick={handleTap}
            >
              <div className="text-[10rem] font-black mb-12 text-white/5 italic select-none tracking-tighter absolute inset-0 flex items-center justify-center -z-10">{timeLeft}s</div>

              <div className="w-full h-14 bg-white/5 rounded-full overflow-hidden flex border-[6px] border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-600 to-blue-400 shadow-[0_0_30px_#3b82f6]"
                  animate={{ width: `${playerPower}%` }}
                />
                <motion.div
                  className="h-full bg-gradient-to-l from-red-600 to-red-400 shadow-[0_0_30px_#ef4444]"
                  animate={{ width: `${cpuPower}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ scaleY: [1, 1.2, 1] }}
                    transition={{ duration: 0.2, repeat: Infinity }}
                    className="w-2 h-20 bg-white shadow-[0_0_40px_white] z-20 rounded-full"
                  />
                </div>
              </div>

              <div className="w-full flex justify-between mt-8 text-[12px] font-black tracking-[0.4em] uppercase">
                <div className="flex flex-col">
                  <span className="text-blue-400">YOUR FORCE</span>
                  <span className="text-3xl italic text-white">{Math.round(playerPower)}%</span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-red-400">BOT FORCE</span>
                  <span className="text-3xl italic text-white">{Math.round(cpuPower)}%</span>
                </div>
              </div>

              <div className="mt-32 text-center pointer-events-none">
                <motion.div
                  animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.3, repeat: Infinity }}
                  className="text-6xl font-black text-yellow-500 italic tracking-tighter drop-shadow-2xl"
                >
                  TAP TAP TAP!
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={playerPower > cpuPower ? { name: user?.name || "You", avatar: user?.avatar, isUser: true } : { name: "HP BOT", isUser: false }}
          title={playerPower > cpuPower ? "VICTORY" : "DEFEAT"}
          stats={[
            { label: 'MAX POWER', value: `${Math.round(playerPower)}%` },
            { label: 'TIME SPENT', value: '10s' },
            { label: 'TAPS / SEC', value: '8.4' },
            { label: 'ADVANTAGE', value: `${Math.round(Math.abs(playerPower - cpuPower))}%` }
          ]}
          xpEarned={50}
          coinsEarned={50}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={startGame}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default FingerDuel
