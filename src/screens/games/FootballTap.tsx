import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaFutbol } from 'react-icons/fa'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'
import ParticleSystem from '../../components/backgrounds/elements/ParticleSystem'

interface FootballTapProps {
  onBack: () => void
}

const FootballTap = ({ onBack }: FootballTapProps) => {
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [ballPos, setBallPos] = useState({ x: 50, y: 50 })
  const [ballVelocity, setBallVelocity] = useState({ x: 0, y: 0 })
  const [score, setScore] = useState(0)
  const [showKickParticles, setShowKickParticles] = useState(false)
  const { user, updateStats, addCoins } = useGameStore()

  const gravity = 0.5
  const friction = 0.98

  const updatePhysics = useCallback(() => {
    if (phase !== 'playing') return

    setBallPos(prev => {
      let newY = prev.y + ballVelocity.y
      let newX = prev.x + ballVelocity.x

      // Ground collision
      if (newY >= 85) {
        setPhase('result')
        updateStats('football', true, score)
        addCoins(score * 2)
        return prev
      }

      // Wall bounce
      if (newX <= 5 || newX >= 95) {
        setBallVelocity(v => ({ ...v, x: -v.x }))
      }

      return { x: newX, y: newY }
    })

    setBallVelocity(v => ({
      x: v.x * friction,
      y: v.y + gravity
    }))
  }, [phase, ballVelocity, score, updateStats, addCoins])

  useEffect(() => {
    let frame: any
    if (phase === 'playing') {
      frame = requestAnimationFrame(updatePhysics)
    }
    return () => cancelAnimationFrame(frame)
  }, [updatePhysics, phase])

  const handleBallTap = (e: React.MouseEvent) => {
    if (phase !== 'playing') return
    e.stopPropagation()

    setScore(s => s + 1)
    setShowKickParticles(true)
    setTimeout(() => setShowKickParticles(false), 200)
    audioManager.playSfx('score')

    setBallVelocity({
      x: (Math.random() - 0.5) * 12,
      y: -18
    })
  }

  const startGame = () => {
    setPhase('playing')
    setBallPos({ x: 50, y: 20 })
    setBallVelocity({ x: 0, y: 0 })
    setScore(0)
    audioManager.playSfx('click')
  }

  const bgVariant = useMemo(() => {
    if (phase === 'result') return score > 5 ? 'win' : 'lose'
    return 'normal'
  }, [phase, score])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="football" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: score, xp: user?.xp || 0 }}
        player2={{ name: "TRAINING", score: 0, isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="STREAK"
      />

      <main className="relative z-10 w-full h-full">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <div className="absolute inset-0 flex items-center justify-center p-6 bg-black/20 backdrop-blur-sm z-50">
               <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[4rem] max-w-md w-full border-white/10 shadow-2xl">
                 <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-10 border border-white/10 shadow-xl">
                   <FaFutbol className="text-6xl text-white animate-bounce" />
                 </div>
                 <h3 className="text-4xl font-black mb-4 italic tracking-tighter text-white uppercase">Tap Master</h3>
                 <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Keep the ball alive!</p>
                 <PremiumButton label="START TRAINING" onClick={startGame} color="blue" size="xl" />
               </motion.div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="w-full h-full relative" onClick={() => setPhase('result')}>
              <div className="absolute top-40 left-1/2 -translate-x-1/2 text-[14rem] font-black text-white/[0.03] italic tracking-tighter select-none">
                {score}
              </div>

              {/* Ball Shadow */}
              <motion.div
                style={{ left: `${ballPos.x}%` }}
                className="absolute bottom-16 w-24 h-4 bg-black/40 blur-lg rounded-full -translate-x-1/2 z-0"
                animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.2, 0.4] }}
              />

              {/* Particles on Kick */}
              {showKickParticles && (
                <div className="absolute inset-0 z-40 pointer-events-none">
                  <ParticleSystem type="dust" count={20} maxSize={5} colors={['#ffffff', '#3b82f6']} speed={3} />
                </div>
              )}

              {/* The Ball */}
              <motion.div
                style={{ left: `${ballPos.x}%`, top: `${ballPos.y}%` }}
                className="absolute w-28 h-28 -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group"
                onMouseDown={handleBallTap}
              >
                <div className="relative w-full h-full">
                   <FaFutbol className="w-full h-full text-white drop-shadow-[0_10px_25px_rgba(0,0,0,0.5)] group-active:scale-95 transition-transform" />
                   <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity -z-10" />
                   {/* Ball Trail Effect */}
                   <motion.div
                     animate={{ opacity: [0, 0.3, 0], scale: [1, 1.5, 1.2] }}
                     transition={{ duration: 0.5, repeat: Infinity }}
                     className="absolute inset-0 bg-white/20 rounded-full blur-xl"
                   />
                </div>
              </motion.div>

              <div className="absolute bottom-0 w-full h-1 bg-gradient-to-r from-transparent via-red-500/40 to-transparent blur-[2px]" />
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
            { label: 'MATCH TIME', value: '0:42' },
            { label: 'PRECISION', value: '94%' },
            { label: 'REWARD', value: `${score * 2} Coins` }
          ]}
          xpEarned={score * 5}
          coinsEarned={score * 2}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={startGame}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default FootballTap
