import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LuZap, LuShield, LuTarget, LuSwords } from 'react-icons/lu'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import GameHUD from '../../components/game/GameHUD'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'

interface ThumbWarProps {
  onBack: () => void
}

const ThumbWar = ({ onBack }: ThumbWarProps) => {
  const { user, updateStats, addCoins } = useGameStore()
  const [phase, setPhase] = useState<'setup' | 'playing' | 'result'>('setup')
  const [playerHp, setPlayerHp] = useState(100)
  const [cpuHp, setCpuHp] = useState(100)
  const [specialPower, setSpecialPower] = useState(0)
  const [isDefending, setIsDefending] = useState(false)
  const [round] = useState(1)
  const [shake, setShake] = useState(false)
  const [combo, setCombo] = useState(0)
  const [impact, setImpact] = useState<{ x: number, y: number, text: string } | null>(null)

  const handleAttack = () => {
    if (phase !== 'playing') return

    setShake(true)
    setTimeout(() => setShake(false), 200)
    audioManager.playSfx('score')

    const damage = Math.floor(Math.random() * 8) + 5
    setCpuHp(prev => Math.max(0, prev - damage))
    setSpecialPower(prev => Math.min(100, prev + 8))
    setCombo(prev => prev + 1)

    // Impact Marker
    setImpact({
      x: Math.random() * 40 + 30,
      y: Math.random() * 40 + 30,
      text: damage > 10 ? 'BOOM!' : 'HIT!'
    })
    setTimeout(() => setImpact(null), 400)
  }

  const handleSpecial = () => {
    if (phase !== 'playing' || specialPower < 100) return

    setShake(true)
    setTimeout(() => setShake(false), 500)
    audioManager.playSfx('score') // Should be a special SFX later

    setCpuHp(prev => Math.max(0, prev - 35))
    setSpecialPower(0)
    setCombo(prev => prev + 5)
  }

  useEffect(() => {
    let interval: any
    if (phase === 'playing') {
      interval = setInterval(() => {
        if (!isDefending) {
           const cpuDamage = Math.floor(Math.random() * 7) + 3
           setPlayerHp(prev => Math.max(0, prev - cpuDamage))
        }
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [phase, isDefending])

  useEffect(() => {
    if (phase === 'playing' && (playerHp <= 0 || cpuHp <= 0)) {
      setPhase('result')
      const win = cpuHp <= 0
      updateStats('duel', win, cpuHp <= 0 ? 100 : 0)
      if (win) addCoins(80)
    }
  }, [playerHp, cpuHp, phase, updateStats, addCoins])

  const bgVariant = useMemo(() => {
    if (phase === 'result') return cpuHp <= 0 ? 'win' : 'lose'
    return 'normal'
  }, [phase, cpuHp])

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col items-center justify-center bg-[#050816]">
      <BackgroundManager gameId="duel" variant={bgVariant} />

      <GameHUD
        player1={{ name: user?.name || "Player", avatar: user?.avatar, score: Math.round(playerHp), xp: user?.xp || 0 }}
        player2={{ name: "HP BOT", score: Math.round(cpuHp), isBot: true }}
        coins={user?.stats.coins || 0}
        xp={user?.xp || 0}
        label="MATCH"
        onBack={onBack}
      />

      {/* Round & Match Stats at Top */}
      <div className="absolute top-28 z-20 flex flex-col items-center">
         <div className="bg-black/60 backdrop-blur-md px-6 py-1 rounded-full border border-white/10 text-[10px] font-black tracking-[0.3em] text-gold-500 uppercase">
           ROUND {round} • BEST OF 3
         </div>
      </div>

      <main className="relative z-10 w-full max-w-4xl flex flex-col items-center justify-center h-full pt-24">
        <AnimatePresence mode="wait">
          {phase === 'setup' && (
            <motion.div key="setup" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center glass-card p-12 rounded-[4rem] border-white/10 shadow-2xl">
              <div className="w-32 h-32 bg-red-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border border-red-500/20 shadow-xl">
                <LuSwords className="text-7xl text-red-500 animate-pulse" />
              </div>
              <h3 className="text-5xl font-black mb-4 italic uppercase tracking-tighter text-white">Thumb War</h3>
              <p className="text-slate-400 font-bold tracking-[0.2em] uppercase mb-12">Survival of the fastest</p>
              <PremiumButton label="START MATCH" onClick={() => setPhase('playing')} color="red" size="xl" icon={<LuTarget />} />
            </motion.div>
          )}

          {phase === 'playing' && (
            <motion.div
              key="playing"
              animate={shake ? { x: [-15, 15, -15, 15, 0] } : {}}
              className="w-full flex flex-col items-center justify-center h-full relative"
            >
              {/* Energy Bars at Top */}
              <div className="absolute top-8 w-full max-w-3xl flex gap-12 px-6">
                 <div className="flex-1">
                    <div className="flex justify-between items-end mb-3">
                       <div className="flex flex-col">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Player</span>
                          <span className="text-2xl font-black italic text-blue-500 tracking-tighter leading-none">{Math.round(playerHp)}</span>
                       </div>
                       <div className="text-[8px] font-bold text-slate-600 uppercase tracking-[0.3em]">HEALTH</div>
                    </div>
                    <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border-2 border-white/10 p-0.5 shadow-inner shadow-black">
                       <motion.div
                          className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full shadow-[0_0_15px_rgba(59,130,246,0.5)]"
                          animate={{ width: `${playerHp}%` }}
                       />
                    </div>
                 </div>

                 <div className="flex-1">
                    <div className="flex justify-between items-end mb-3 flex-row-reverse">
                       <div className="flex flex-col text-right">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">Opponent</span>
                          <span className="text-2xl font-black italic text-red-500 tracking-tighter leading-none">{Math.round(cpuHp)}</span>
                       </div>
                       <div className="text-[8px] font-bold text-slate-600 uppercase tracking-[0.3em]">HEALTH</div>
                    </div>
                    <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border-2 border-white/10 p-0.5 shadow-inner shadow-black">
                       <motion.div
                          className="h-full bg-gradient-to-l from-red-600 to-red-400 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)]"
                          animate={{ width: `${cpuHp}%` }}
                       />
                    </div>
                 </div>
              </div>

              {/* Center Visuals */}
              <div className="relative w-full h-[45vh] flex items-center justify-center gap-20">
                 {/* Impact Markers */}
                 <AnimatePresence>
                    {impact && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0, rotate: -20 }}
                        animate={{ scale: 1.5, opacity: 1, rotate: 20 }}
                        exit={{ scale: 2, opacity: 0 }}
                        className="absolute z-50 pointer-events-none font-black italic text-6xl text-gold-500 drop-shadow-[0_0_30px_rgba(234,179,8,0.5)]"
                        style={{ left: `${impact.x}%`, top: `${impact.y}%` }}
                      >
                        {impact.text}
                      </motion.div>
                    )}
                 </AnimatePresence>

                 {/* CPU Thumb */}
                 <div className="relative flex flex-col items-center">
                    <div className="text-[18rem] filter drop-shadow-2xl grayscale brightness-50 opacity-40">👍</div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[12rem] animate-bounce">👎</div>
                 </div>

                 {/* VS Decor */}
                 <div className="flex flex-col items-center z-0">
                    <div className="text-5xl font-black italic text-white/5 select-none tracking-tighter">VERSUS</div>
                    <motion.div
                       animate={{ height: [0, 100, 0], opacity: [0, 1, 0] }}
                       transition={{ duration: 1.5, repeat: Infinity }}
                       className="w-1 bg-gradient-to-b from-blue-500 via-purple-500 to-red-500 mt-4 rounded-full"
                    />
                 </div>

                 {/* Player Thumb */}
                 <div className="relative flex flex-col items-center">
                    <div className="text-[18rem] filter drop-shadow-2xl scale-x-[-1] animate-pulse">👍</div>
                    {isDefending && (
                      <motion.div
                        initial={{ scale: 0 }} animate={{ scale: 1.5 }}
                        className="absolute inset-0 bg-blue-500/20 blur-[80px] rounded-full"
                      />
                    )}
                 </div>
              </div>

              {/* Combo Counter */}
              {combo > 0 && (
                <motion.div key={combo} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute top-48 left-1/2 -translate-x-1/2 text-6xl font-black italic text-gold-500 tracking-tighter drop-shadow-2xl">
                  {combo}X COMBO
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="mt-12 flex gap-6 items-end">
                 <motion.button
                   onMouseDown={() => setIsDefending(true)}
                   onMouseUp={() => setIsDefending(false)}
                   onTouchStart={() => setIsDefending(true)}
                   onTouchEnd={() => setIsDefending(false)}
                   whileTap={{ scale: 0.9 }}
                   className={`w-28 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-1 transition-all ${isDefending ? 'bg-blue-600 border-white text-white scale-95 shadow-[0_0_40px_rgba(255,255,255,0.4)]' : 'bg-white/5 border-white/10 text-slate-400'}`}
                 >
                    <LuShield className="text-3xl" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Defend</span>
                 </motion.button>

                 <motion.button
                   whileTap={{ scale: 0.85 }}
                   onClick={handleAttack}
                   className="w-48 h-48 rounded-full bg-gradient-to-br from-red-600 via-rose-700 to-pink-900 flex items-center justify-center shadow-[0_0_100px_rgba(225,29,72,0.5)] border-[14px] border-white/10 group relative"
                 >
                    <div className="absolute inset-0 bg-white/10 blur-3xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="flex flex-col items-center drop-shadow-2xl">
                       <LuSwords className="text-4xl text-white mb-1" />
                       <span className="text-3xl font-black italic text-white tracking-tighter uppercase">Attack</span>
                    </div>
                 </motion.button>

                 <motion.button
                   onClick={handleSpecial}
                   disabled={specialPower < 100}
                   whileTap={{ scale: 0.9 }}
                   className={`w-28 h-28 rounded-3xl border-2 flex flex-col items-center justify-center gap-1 transition-all relative overflow-hidden ${specialPower >= 100 ? 'bg-gold-500 border-white text-black shadow-[0_0_50px_rgba(234,179,8,0.5)]' : 'bg-white/5 border-white/10 text-slate-600 opacity-50 grayscale'}`}
                 >
                    <LuZap className="text-3xl" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Special</span>
                    <div className="absolute bottom-0 left-0 h-1 bg-white transition-all" style={{ width: `${specialPower}%` }} />
                 </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {phase === 'result' && (
        <ResultScreen
          winner={cpuHp <= 0 ? { name: user?.name || "You", avatar: user?.avatar, isUser: true } : { name: "HP BOT", isUser: false }}
          title={cpuHp <= 0 ? "VICTORY" : "DEFEAT"}
          stats={[
            { label: 'HEALTH LEFT', value: `${Math.round(playerHp)}%` },
            { label: 'MAX COMBO', value: `${combo}X` },
            { label: 'ROUND', value: round },
            { label: 'MATCH RANK', value: playerHp > 80 ? 'S-TIER' : 'A-TIER' }
          ]}
          xpEarned={50}
          coinsEarned={80}
          currentXp={user?.xp || 0}
          level={user?.level || 1}
          onPlayAgain={() => { setPhase('playing'); setPlayerHp(100); setCpuHp(100); setCombo(0); setSpecialPower(0); }}
          onHome={onBack}
        />
      )}
    </div>
  )
}

export default ThumbWar
