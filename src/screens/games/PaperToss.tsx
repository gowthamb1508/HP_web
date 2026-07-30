import { useState, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuWind } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface PaperTossProps {
  onBack: () => void
}

const PaperToss = ({ onBack }: PaperTossProps) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [score, setScore] = useState(0)
  const [wind, setWind] = useState(0)
  const [isTossing, setIsTossing] = useState(false)
  const [result, setResult] = useState<'hit' | 'miss' | null>(null)
  const { user, updateStats, addCoins } = useGameStore()

  const generateWind = () => {
    setWind((Math.random() - 0.5) * 6)
  }

  const handleToss = (power: number) => {
    if (isTossing) return
    setIsTossing(true)
    audioManager.playSfx('click')

    // AAA Logic: Needs precision and wind compensation
    const success = power > 75 && power < 88 && Math.abs(wind) < 2.0

    setTimeout(() => {
      if (success) {
        setScore(s => s + 1)
        setResult('hit')
        addCoins(10)
        audioManager.playSfx('score')
      } else {
        setResult('miss')
        audioManager.playSfx('defeat')
      }

      setTimeout(() => {
        setIsTossing(false)
        setResult(null)
        generateWind()
        if (!success) {
          setPhase('result')
          updateStats('toss', true, score)
        }
      }, 1200)
    }, 800)
  }

  const bgVariant = useMemo(() => {
    if (phase === 'result') return score > 5 ? 'win' : 'lose'
    return 'normal'
  }, [phase, score])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="toss" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: score, xp: user?.xp || 0 }}
        player2={{ name: "CHALLENGE", score: 0, isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="STREAK"
      />

      <main className="relative z-10 flex flex-col items-center justify-center w-full h-full p-6 pt-20">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[4rem] border-white/5 max-w-sm w-full shadow-2xl">
              <div className="w-24 h-24 bg-sky-500/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-sky-500/20 shadow-xl">
                <LuWind className="text-6xl text-sky-400 animate-pulse" />
              </div>
              <h3 className="text-3xl font-black mb-4 italic uppercase tracking-tighter text-white">Wind Master</h3>
              <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Precision is key</p>
              <PremiumButton label="START MISSION" onClick={() => { setPhase('playing'); generateWind(); }} color="blue" size="xl" />
            </motion.div>
          )}

          {phase === 'playing' && (
            <div className="w-full max-w-xl h-full flex flex-col items-center justify-center relative">
              <div className="absolute top-40 text-center">
                 <div className="text-[12rem] font-black italic text-white/[0.03] absolute inset-0 flex items-center justify-center pointer-events-none tracking-tighter -z-10">{score}</div>
                 <div className="flex items-center gap-4 bg-white/5 px-8 py-3 rounded-full border border-white/10 text-sky-400 font-black tracking-widest uppercase shadow-2xl">
                    <LuWind className={wind !== 0 ? 'animate-bounce' : ''} />
                    <span className="text-sm">WIND FORCE: {wind > 0 ? '→' : '←'} {Math.abs(wind).toFixed(1)}</span>
                 </div>
              </div>

              {/* The Bin */}
              <div className="relative mb-40 group">
                <div className="w-44 h-56 border-[6px] border-white/10 rounded-b-[3rem] relative bg-white/[0.02] shadow-[0_30px_70px_rgba(0,0,0,0.5)] flex flex-col items-center justify-end p-4">
                  <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-white/5 to-transparent rounded-b-[2.5rem]" />
                  <div className="w-full h-1 bg-white/10 rounded-full blur-[2px]" />
                </div>
                <AnimatePresence>
                  {result === 'hit' && (
                    <motion.div
                      initial={{ scale: 0, y: 0, opacity: 0 }}
                      animate={{ scale: 2, y: -150, opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute top-0 left-1/2 -translate-x-1/2 text-gold-500 font-black text-6xl italic tracking-tighter drop-shadow-2xl z-20"
                    >
                      BOOM!
                    </motion.div>
                  )}
                  {result === 'miss' && (
                    <motion.div
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: [20, -20, 20, 0], opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute top-0 left-1/2 -translate-x-1/2 text-red-500 font-black text-4xl italic tracking-tighter z-20"
                    >
                      MISS!
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="absolute bottom-[-30px] left-1/2 -translate-x-1/2 w-64 h-10 bg-black/50 blur-2xl rounded-full -z-10" />
              </div>

              {/* Toss Button with Glossy Power Meter */}
              <div className="mt-12 w-full max-w-xs">
                <TossPowerButton onToss={handleToss} disabled={isTossing} />
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={{ name: user?.name || "You", avatar: user?.avatar, isUser: true }}
          title="SESSION OVER"
          stats={[
            { label: 'BEST STREAK', value: score },
            { label: 'WIND HANDLING', value: 'ADVANCED' },
            { label: 'SCORE MULTIPLIER', value: 'x1.5' },
            { label: 'XP GAINED', value: score * 10 }
          ]}
          xpEarned={score * 10}
          coinsEarned={score * 10}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={() => { setPhase('playing'); setScore(0); generateWind(); }}
          onHome={onBack}
        />
      )}
    </div>
  )
}

const TossPowerButton = ({ onToss, disabled }: any) => {
  const [power, setPower] = useState(0)
  const [isPressing, setIsPressing] = useState(false)
  const timer = useRef<any>(null)

  const startPress = () => {
    if (disabled) return
    setIsPressing(true)
    setPower(0)
    timer.current = setInterval(() => {
      setPower(p => (p >= 100 ? 0 : p + 4))
    }, 30)
  }

  const endPress = () => {
    if (!isPressing) return
    clearInterval(timer.current)
    onToss(power)
    setIsPressing(false)
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border-2 border-white/10 shadow-inner relative p-0.5">
        <motion.div
          className={`h-full rounded-full transition-colors duration-300 ${
            power > 75 && power < 90 ? 'bg-gradient-to-r from-green-400 to-emerald-600 shadow-[0_0_15px_#10b981]' : 'bg-gradient-to-r from-sky-400 to-blue-600 shadow-[0_0_10px_#3b82f6]'
          }`}
          animate={{ width: `${power}%` }}
        />
        <div className="absolute inset-0 flex justify-center items-center">
           <div className="w-[15%] h-full bg-white/10 border-x border-white/20" />
        </div>
      </div>
      <motion.button
        onMouseDown={startPress}
        onMouseUp={endPress}
        onTouchStart={startPress}
        onTouchEnd={endPress}
        whileTap={{ scale: 0.92 }}
        className={`w-36 h-36 rounded-full bg-white text-black font-black flex items-center justify-center shadow-[0_20px_60px_rgba(255,255,255,0.1)] border-[10px] border-black/5 transition-all text-3xl italic tracking-tighter uppercase relative group ${isPressing ? 'scale-90 bg-sky-400 text-white' : 'scale-100'} ${disabled ? 'opacity-20 grayscale cursor-not-allowed' : ''}`}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent h-1/2 rounded-full pointer-events-none" />
        {isPressing ? power : 'Launch'}
      </motion.button>
    </div>
  )
}

export default PaperToss
