import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuVolume2, LuVolumeX, LuTrophy, LuMessageSquare, LuArrowLeft,
  LuTarget, LuSwords, LuStar, LuSkull, LuHistory
} from 'react-icons/lu'
import { FaCoins, FaBolt } from 'react-icons/fa'
import confetti from 'canvas-confetti'
import Lottie from 'lottie-react'
import { audioManager } from '../../services/audio'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import ArmAnimation, { ArmPhase } from '../../components/ui/ArmAnimation'

interface HandCricketProps {
  onBack: () => void
}

type GamePhase = 'intro' | 'setup' | 'toss' | 'toss-reveal' | 'toss-result' | 'playing' | 'innings-break' | 'result'
type Role = 'batting' | 'bowling'
type TossChoice = 'odd' | 'even'

const SYMBOLS = ['✊', '☝️', '✌️', '🤟', '🖖', '✋', '👍']

interface BallResult {
  runs: number | 'W'
  over: number
  ball: number
  role: Role
}

const HandCricket = ({ onBack }: HandCricketProps) => {
  const { user, updateStats, addCoins } = useGameStore()

  // Match State
  const [phase, setPhase] = useState<GamePhase>('intro')
  const [overs, setOvers] = useState<number>(3)
  const [userRole, setUserRole] = useState<Role>('batting')
  const [currentInnings, setCurrentInnings] = useState<1 | 2>(1)
  const [target, setTarget] = useState<number | null>(null)
  const [matchHistory, setMatchHistory] = useState<BallResult[]>([])

  // Scores
  const [userScore, setUserScore] = useState(0)
  const [userWickets, setUserWickets] = useState(0)
  const [cpuScore, setCpuScore] = useState(0)
  const [cpuWickets, setCpuWickets] = useState(0)
  const [userBalls, setUserBalls] = useState(0)
  const [cpuBalls, setCpuBalls] = useState(0)
  const [isOut, setIsOut] = useState(false)

  // Toss State
  const [userTossChoice, setUserTossChoice] = useState<TossChoice | null>(null)
  const [userTossNum, setUserTossNum] = useState<number>(1)
  const [tossWinner, setTossWinner] = useState<'user' | 'cpu' | null>(null)
  const [tossCountdown, setTossCountdown] = useState(3)
  const [finalTossSymbol, setFinalTossResult] = useState<'H' | 'T'>('H')

  // Animation State
  const [isAnimating, setIsAnimating] = useState(false)
  const [armPhase, setArmPhase] = useState<ArmPhase>('ready')
  const [displayUserMove, setDisplayUserMove] = useState<number | null>(null)
  const [displayCpuMove, setDisplayCpuMove] = useState<number | null>(null)
  const [cameraShake, setCameraShake] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [isMuted, setIsMuted] = useState(false)
  const [commentary, setCommentary] = useState("Stadium is packed! Match starting...")

  // Assets
  const [wicketAnim, setWicketAnim] = useState<any>(null);

  useEffect(() => {
    fetch('https://assets5.lottiefiles.com/packages/lf20_q77pbgm1.json')
      .then(res => res.json())
      .then(data => setWicketAnim(data))
      .catch(err => console.error("Lottie load error", err))

    const timer = setTimeout(() => setPhase('setup'), 3000)
    return () => clearTimeout(timer)
  }, [])

  // --- Logic Helpers ---
  const currentOverBalls = useMemo(() => {
    const results = matchHistory.filter(h => h.over === Math.floor((userBalls + cpuBalls) / 6))
    return Array.from({ length: 6 }).map((_, i) => {
      const res = results.find(r => r.ball === i + 1)
      return res ? res.runs : null
    })
  }, [matchHistory, userBalls, cpuBalls])

  const runRate = (score: number, b: number) => (b > 0 ? ((score / b) * 6).toFixed(2) : "0.00")
  const userRR = useMemo(() => runRate(userScore, userBalls), [userScore, userBalls])
  const cpuRR = useMemo(() => runRate(cpuScore, cpuBalls), [cpuScore, cpuBalls])

  const bgVariant = useMemo(() => {
    if (phase === 'result') return userScore >= (target || 0) ? 'win' : 'lose'
    if (isOut) return 'wicket'
    return 'normal'
  }, [phase, isOut, userScore, target])

  // --- Toss Logic ---
  const startToss = (choice: TossChoice, num: number) => {
    setUserTossChoice(choice)
    setUserTossNum(num)
    setPhase('toss-reveal')
    setTossCountdown(3)
    setFinalTossResult(Math.random() > 0.5 ? 'H' : 'T')
    audioManager.playSfx('click')
  }

  useEffect(() => {
    if (phase === 'toss-reveal') {
      if (tossCountdown > 0) {
        const timer = setTimeout(() => {
          setTossCountdown(prev => prev - 1)
          audioManager.playSfx('click')
        }, 1000)
        return () => clearTimeout(timer)
      } else {
        const cpuNum = Math.floor(Math.random() * 6) + 1
        const sum = userTossNum + cpuNum
        const isSumEven = sum % 2 === 0
        const userWon = (userTossChoice === 'even' && isSumEven) || (userTossChoice === 'odd' && !isSumEven)

        setTossWinner(userWon ? 'user' : 'cpu')

        // Show flip result for 2 seconds before results screen
        setTimeout(() => {
          if (!userWon) {
            setUserRole(Math.random() > 0.5 ? 'batting' : 'bowling')
            setTimeout(() => setPhase('playing'), 2000)
          }
          setPhase('toss-result')
          audioManager.playSfx('score')
        }, 1500)
      }
    }
  }, [phase, tossCountdown, userTossChoice, userTossNum])

  // --- Gameplay Logic ---
  const handleMove = async (move: number) => {
    if (isAnimating || phase !== 'playing' || isOut) return
    setIsAnimating(true)
    setArmPhase('swing')
    setDisplayUserMove(null)
    setDisplayCpuMove(null)
    audioManager.playSfx('click')

    for (let i = 3; i > 0; i--) {
      setCountdown(i)
      audioManager.playSfx('click')
      await new Promise(r => setTimeout(r, 600))
    }
    setCountdown(null)

    const cpuMove = Math.floor(Math.random() * 6) + 1
    setDisplayUserMove(move)
    setDisplayCpuMove(cpuMove)
    setArmPhase('reveal')
    setCameraShake(true)
    setTimeout(() => setCameraShake(false), 400)

    processDelivery(move, cpuMove)
  }

  const transitionInnings = () => {
    if (currentInnings === 1) {
      setTarget((userRole === 'batting' ? userScore : cpuScore) + 1)
      setPhase('innings-break')
      setTimeout(() => {
        setCurrentInnings(2)
        setUserRole(prev => prev === 'batting' ? 'bowling' : 'batting')
        setIsOut(false)
        setIsAnimating(false)
        setArmPhase('ready')
        setDisplayUserMove(null)
        setDisplayCpuMove(null)
        setPhase('playing')
      }, 5000)
    } else {
      endGame()
    }
  }

  const triggerWinCelebration = () => {
    const duration = 5 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 300 }

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)
      // since particles fall down, start a bit higher than random
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } })
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } })
    }, 250)
  }

  const endGame = () => {
    const userWon = target ? (userRole === 'batting' ? userScore >= target : cpuScore < target - 1) : userScore > cpuScore
    setPhase('result')
    updateStats('cricket', userWon, userScore)
    if (userWon) {
      addCoins(150)
      triggerWinCelebration()
      audioManager.playSfx('score') // Or a victory sfx if available
    }
  }

  const processDelivery = (uMove: number, cMove: number) => {
    const isUserBatting = userRole === 'batting'
    const runs = isUserBatting ? uMove : cMove
    const isWicket = uMove === cMove

    if (isWicket) {
      setIsOut(true)
      audioManager.playSfx('defeat')
      triggerWicketConfetti()
      setCommentary("OUT! A massive blow to the team!")

      if (isUserBatting) {
        setUserWickets(w => w + 1)
        setUserBalls(b => b + 1)
      } else {
        setCpuWickets(w => w + 1)
        setCpuBalls(b => b + 1)
      }

      setMatchHistory(prev => [...prev, { runs: 'W', over: Math.floor((userBalls + cpuBalls) / 6), ball: (matchHistory.length % 6) + 1, role: userRole }])

      setTimeout(() => transitionInnings(), 3000)
    } else {
      audioManager.playSfx('score')
      if (isUserBatting) {
        setUserScore(s => s + runs)
        setUserBalls(b => b + 1)
      } else {
        setCpuScore(s => s + runs)
        setCpuBalls(b => b + 1)
      }

      setMatchHistory(prev => [...prev, { runs, over: Math.floor((userBalls + cpuBalls) / 6), ball: (matchHistory.length % 6) + 1, role: userRole }])
      setCommentary(runs === 6 ? "SIX! Out of the park!" : runs === 4 ? "FOUR! Pierces the gap!" : "Solid runs.")

      if ((isUserBatting ? userBalls + 1 : cpuBalls + 1) >= overs * 6) {
        setTimeout(() => transitionInnings(), 1500)
      } else if (currentInnings === 2 && target && (userRole === 'batting' ? userScore + runs >= target : cpuScore + runs >= target)) {
        setTimeout(() => endGame(), 1500)
      } else {
        setTimeout(() => { setIsAnimating(false); setArmPhase('ready'); }, 1500)
      }
    }
  }

  const triggerWicketConfetti = () => confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ['#ff0000', '#000000'] })

  const handleReset = () => {
    setUserScore(0); setUserWickets(0); setCpuScore(0); setCpuWickets(0);
    setUserBalls(0); setCpuBalls(0); setCurrentInnings(1); setTarget(null);
    setMatchHistory([]); setIsOut(false); setIsAnimating(false); setPhase('intro');
  }

  const userWonMatch = target ? (userRole === 'batting' ? userScore >= target : cpuScore < target - 1) : false

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, x: cameraShake ? [-5, 5, -5, 5, 0] : 0, y: cameraShake ? [-2, 2, -2, 2, 0] : 0 }}
      className="fixed inset-0 z-50 overflow-hidden flex flex-col bg-[#010409] font-sans"
    >
      <BackgroundManager gameId="cricket" variant={bgVariant as any} />

      {/* --- AUDIO CONTROLS --- */}
      <div className="fixed top-4 left-6 z-[100] flex gap-3">
        <button onClick={onBack} className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white"><LuArrowLeft /></button>
        <button onClick={() => setIsMuted(!isMuted)} className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white">
          {isMuted ? <LuVolumeX /> : <LuVolume2 />}
        </button>
      </div>

      {/* --- MATCH INTRO --- */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md">
            <div className="text-center">
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity }} className="text-gold-500 mb-4 flex justify-center"><LuStar size={64} /></motion.div>
              <h2 className="text-5xl font-black italic text-white uppercase tracking-tighter">Match Starting...</h2>
              <p className="text-blue-400 font-bold uppercase tracking-[0.4em] mt-4">Welcome to the Arena</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- TOP HUD --- */}
      <AnimatePresence>
        {(phase === 'playing' || phase === 'innings-break') && (
          <motion.header initial={{ y: -100 }} animate={{ y: 0 }} className="relative z-50 w-full px-6 pt-16 flex flex-col items-center">
            <div className="w-full max-w-5xl glass-card rounded-[2.5rem] border-2 border-white/10 p-2 flex flex-col items-center shadow-2xl bg-gradient-to-b from-white/10 to-transparent">
              <div className="bg-black/60 px-8 py-1 rounded-full border border-gold-500/30 mb-2 mt-[-15px] shadow-xl">
                 <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">TARGET: <span className="text-gold-500">{target || '--'}</span></span>
              </div>
              <div className="w-full flex items-center justify-between px-6 py-2">
                <div className="flex items-center gap-4 w-[35%]">
                  <img src={user?.avatar} className="w-16 h-16 rounded-full border-2 border-blue-500 shadow-2xl object-cover" alt="User" />
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-white uppercase">{user?.name}</span>
                    <div className="flex items-baseline gap-1 font-black italic text-white text-3xl">{userScore}<span className="text-sm font-bold text-slate-500">/{userWickets}</span></div>
                  </div>
                </div>
                <div className="flex flex-col items-center w-[30%] border-x border-white/5 px-4">
                  <div className="flex justify-between w-full mb-2">
                    <div className="flex flex-col items-center"><span className="text-[8px] text-slate-500 font-black">OVER</span><span className="text-lg font-black text-white italic">{Math.floor((userRole === 'batting' ? userBalls : cpuBalls)/6)}.{ (userRole === 'batting' ? userBalls : cpuBalls) % 6}</span></div>
                    <div className="flex flex-col items-center"><span className="text-[8px] text-slate-500 font-black">RR</span><span className="text-lg font-black text-blue-400 italic">{userRole === 'batting' ? userRR : cpuRR}</span></div>
                  </div>
                  <div className="flex gap-1">{currentOverBalls.map((r, i) => <div key={i} className={`w-5 h-5 rounded-full border flex items-center justify-center text-[8px] font-black ${r === 'W' ? 'bg-red-500 border-red-400 text-white' : r !== null ? 'bg-white text-black' : 'bg-white/5 border-white/10'}`}>{r || ''}</div>)}</div>
                </div>
                <div className="flex items-center gap-4 flex-row-reverse text-right w-[35%]">
                  <div className="w-16 h-16 rounded-full border-2 border-red-500 bg-[#1a1c2e] flex items-center justify-center text-3xl">🤖</div>
                  <div className="flex flex-col">
                    <span className="text-xs font-black text-white uppercase tracking-tight">AI CHAMP</span>
                    <div className="flex items-baseline gap-1 flex-row-reverse font-black italic text-red-500 text-3xl">{cpuScore}<span className="text-sm font-bold text-slate-500">/{cpuWickets}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pt-10">
        <AnimatePresence mode="wait">
          {/* MATCH SETUP */}
          {phase === 'setup' && (
            <motion.div key="setup" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center gap-8 w-full max-w-4xl">
               <div className="text-center">
                  <h2 className="text-5xl font-black italic text-white uppercase tracking-tighter mb-2">Match Setup</h2>
                  <p className="text-blue-400 font-bold uppercase tracking-[0.4em]">Select Match Length</p>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full px-10">
                  {[1, 2, 3, 5].map(o => (
                    <motion.button
                      key={o}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setOvers(o)}
                      className={`glass-card p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-2 ${overs === o ? 'border-blue-500 bg-blue-600/20 shadow-[0_0_40px_rgba(59,130,246,0.3)]' : 'border-white/5'}`}
                    >
                       <span className="text-4xl font-black italic text-white">{o}</span>
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">OVERS</span>
                    </motion.button>
                  ))}
               </div>

               {/* RULES PANEL */}
               <div className="glass-card p-6 rounded-[2rem] border border-white/10 w-full max-w-2xl bg-black/40">
                  <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-3">
                     <LuStar className="text-blue-400" />
                     <span className="text-xs font-black text-white uppercase tracking-widest">Tournament Rules</span>
                  </div>
                  <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                     <div className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> Same number = OUT</div>
                     <div className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> Highest score wins</div>
                     <div className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> 1 Over = 6 Balls</div>
                     <div className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> Different = Score runs</div>
                     <div className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> Toss winner picks side</div>
                     <div className="flex items-center gap-2"><div className="w-1 h-1 bg-blue-500 rounded-full" /> Equal score = Match Tie</div>
                  </div>
               </div>

               <PremiumButton label="START MATCH" onClick={() => setPhase('toss')} color="blue" size="xl" className="px-20 h-20 !rounded-[2rem]" />
            </motion.div>
          )}

          {/* TOSS PHASE */}
          {phase === 'toss' && (
            <motion.div key="toss" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-12 rounded-[5rem] w-full max-w-md text-center border-white/10 shadow-2xl">
              <h3 className="text-4xl font-black mb-8 italic text-white uppercase">Choose Odd or Even</h3>
              <div className="flex gap-4">
                <PremiumButton label="ODD" onClick={() => startToss('odd', 1)} color="blue" className="flex-1 !rounded-3xl h-20" size="xl" />
                <PremiumButton label="EVEN" onClick={() => startToss('even', 2)} color="purple" className="flex-1 !rounded-3xl h-20" size="xl" />
              </div>
            </motion.div>
          )}

          {phase === 'toss-reveal' && (
            <motion.div key="toss-reveal" className="flex flex-col items-center mt-32">
              <motion.div animate={{ rotateY: 360 * 10, y: [0, -150, 0] }} transition={{ duration: 2.5, ease: "easeInOut" }} className="w-56 h-56 bg-gold-500 rounded-full border-8 border-white/40 flex items-center justify-center text-[8rem] font-black shadow-[0_0_150px_rgba(234,179,8,0.6)] text-black">
                {tossCountdown > 0 ? '🪙' : finalTossSymbol}
              </motion.div>
              <h2 className="text-5xl font-black italic text-white mt-16 uppercase tracking-[0.3em] animate-pulse">Flipping...</h2>
            </motion.div>
          )}

          {phase === 'toss-result' && (
            <motion.div key="toss-res" initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-center">
              <h2 className="text-6xl font-black text-white italic mb-10 uppercase tracking-tighter drop-shadow-2xl">
                {tossWinner === 'user' ? 'YOU WON THE TOSS!' : 'AI WON THE TOSS'}
              </h2>
              {tossWinner === 'user' ? (
                <div className="flex gap-6">
                  <PremiumButton label="BAT" onClick={() => { setUserRole('batting'); setPhase('playing'); }} color="blue" size="xl" className="px-16 h-24 !rounded-[2.5rem]" icon={<LuTarget size={32} />} />
                  <PremiumButton label="BOWL" onClick={() => { setUserRole('bowling'); setPhase('playing'); }} color="purple" size="xl" className="px-16 h-24 !rounded-[2.5rem]" icon={<LuSwords size={32} />} />
                </div>
              ) : (
                <p className="text-blue-400 font-bold uppercase tracking-[0.5em] animate-bounce">Match starting automatically...</p>
              )}
            </motion.div>
          )}

          {phase === 'innings-break' && (
            <motion.div key="break" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 backdrop-blur-2xl">
               <div className="text-center w-full max-w-4xl px-10">
                  <h2 className="text-7xl font-black italic text-gold-500 tracking-tighter uppercase mb-2">Innings Break</h2>
                  <div className="h-1 w-32 bg-gold-500/50 mx-auto mb-12" />
                  <div className="grid grid-cols-4 gap-6">
                    <BreakStat label="SCORE" value={currentInnings === 1 ? (userRole === 'batting' ? userScore : cpuScore) : (userRole === 'bowling' ? userScore : cpuScore)} />
                    <BreakStat label="OVERS" value={overs} />
                    <BreakStat label="RR" value={currentInnings === 1 ? (userRole === 'batting' ? userRR : cpuRR) : (userRole === 'bowling' ? userRR : cpuRR)} />
                    <BreakStat label="TARGET" value={target!} />
                  </div>
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} className="mt-20 text-3xl font-black text-white uppercase tracking-[0.4em]">Target to Chase: <span className="text-gold-500">{target}</span></motion.p>
               </div>
            </motion.div>
          )}

          {/* PLAYING PHASE */}
          {phase === 'playing' && (
            <motion.div key="playing" className="w-full flex-1 flex flex-col items-center justify-center relative">
               <AnimatePresence>
                {displayUserMove !== null && (
                  <motion.div
                    initial={{ scale: 0, opacity: 0, rotate: -30 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 2, opacity: 0 }}
                    className={`absolute z-[60] px-16 py-10 rounded-[4rem] border-4 backdrop-blur-3xl flex flex-col items-center min-w-[500px] shadow-[0_0_150px_rgba(0,0,0,0.9)] ${
                      isOut ? 'bg-red-600/40 border-red-500/60' : 'bg-green-600/40 border-green-500/60'
                    }`}
                  >
                     <motion.h2 initial={{ y: -20 }} animate={{ y: 0 }} className={`text-4xl font-black uppercase tracking-[0.6em] mb-8 drop-shadow-2xl ${isOut ? 'text-red-400' : 'text-green-400'}`}>
                        {isOut ? 'WICKET!' : 'CLASH REVEAL'}
                     </motion.h2>

                     <div className="flex items-center gap-20 py-4">
                        <div className="flex flex-col items-center gap-6">
                           <span className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-none">YOU REVEAL</span>
                           <span className="text-[12rem] drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)] leading-none">{SYMBOLS[displayUserMove]}</span>
                           <span className="text-6xl font-black italic text-blue-400 drop-shadow-lg">{displayUserMove}</span>
                        </div>

                        <div className="flex flex-col items-center opacity-20">
                           <div className="text-5xl font-black italic text-white tracking-widest mb-4">VS</div>
                           <div className="w-[4px] h-32 bg-gradient-to-b from-white via-white/40 to-transparent rounded-full shadow-[0_0_20px_white]" />
                        </div>

                        <div className="flex flex-col items-center gap-6">
                           <span className="text-[10px] font-black text-white/40 uppercase tracking-widest leading-none">OPPONENT REVEAL</span>
                           <span className="text-[12rem] drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)] leading-none">{SYMBOLS[displayCpuMove!]}</span>
                           <span className="text-6xl font-black italic text-red-500 drop-shadow-lg">{displayCpuMove}</span>
                        </div>
                     </div>

                     {!isOut && (
                        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="mt-10 bg-white/10 px-16 py-4 rounded-3xl border border-white/20 shadow-2xl">
                           <p className="text-6xl font-black italic text-white tracking-tighter uppercase">
                              +{displayUserMove} <span className="text-3xl text-blue-400 not-italic ml-2 tracking-widest">RUNS</span>
                           </p>
                        </motion.div>
                     )}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {countdown !== null && (
                  <motion.div key={countdown} initial={{ scale: 0.2 }} animate={{ scale: 1.2 }} exit={{ scale: 3, opacity: 0 }} className="absolute z-40 text-[18rem] font-black italic text-white drop-shadow-[0_0_100px_rgba(255,255,255,0.4)] leading-none">{countdown}</motion.div>
                )}
              </AnimatePresence>

              <div className="w-full flex items-center justify-between px-10 relative max-w-6xl">
                 <ArmAnimation phase={armPhase} position="bottom-left" symbol={displayCpuMove !== null ? SYMBOLS[displayCpuMove] : '✊'} isOut={isOut && userRole === 'batting'} />
                 <div className="text-[15rem] font-black italic text-white/5 select-none tracking-tighter opacity-10 uppercase leading-none">VS</div>
                 <ArmAnimation phase={armPhase} position="bottom-right" symbol={displayUserMove !== null ? SYMBOLS[displayUserMove] : '✊'} isOut={isOut && userRole === 'bowling'} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* --- INTERACTION PANEL --- */}
      <AnimatePresence>
        {phase === 'playing' && (
          <motion.section initial={{ y: 100 }} animate={{ y: 0 }} className="relative z-40 w-full px-10 pb-10 flex flex-col items-center">
            <div className="flex items-center justify-between w-full mb-6 px-2">
               <div className="flex items-center gap-2"><LuHistory className="text-blue-400" /> <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Ball History</span></div>
               <div className="bg-black/80 px-10 py-1.5 rounded-xl border border-white/10 shadow-2xl">
                  <span className="text-sm font-black text-purple-400 uppercase tracking-[0.5em]">{commentary}</span>
               </div>
               <div className="flex items-center gap-2 text-right"><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Live View</span> <LuMessageSquare className="text-gold-500" /></div>
            </div>
            <div className="grid grid-cols-6 gap-3 w-full max-w-5xl">
               {[1, 2, 3, 4, 5, 6].map(num => (
                 <motion.button key={num} whileHover={{ scale: 1.1, y: -10 }} whileTap={{ scale: 0.9 }} disabled={isAnimating} onClick={() => handleMove(num)} className={`relative h-24 rounded-3xl flex flex-col items-center justify-center transition-all border-2 shadow-2xl group overflow-hidden ${displayUserMove === num ? 'bg-purple-600 border-purple-400 shadow-purple-500/60' : 'bg-[#1a1c2e] border-white/10 hover:border-purple-500/50'}`}>
                    <span className="text-4xl font-black italic text-white z-10">{num}</span>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                 </motion.button>
               ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* --- RESULT SCREEN --- */}
      <AnimatePresence>
        {phase === 'result' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/95 backdrop-blur-3xl p-10 overflow-hidden">
            <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="relative z-10 text-center">
                <div className={`w-32 h-32 rounded-full mx-auto mb-8 flex items-center justify-center shadow-2xl ${userWonMatch ? 'bg-gold-500 shadow-gold-500/40 text-black' : 'bg-red-600 shadow-red-600/40 text-white'}`}>
                  {userWonMatch ? <LuTrophy size={64} /> : <LuSkull size={64} />}
                </div>
                <h2 className={`text-8xl font-black italic tracking-tighter uppercase mb-2 ${userWonMatch ? 'text-gold-500 drop-shadow-[0_0_80px_rgba(234,179,8,0.6)]' : 'text-red-500 drop-shadow-[0_0_80px_rgba(239,68,68,0.6)]'}`}>
                  {userWonMatch ? 'Victory!' : 'Defeat'}
                </h2>
                <p className="text-white/60 text-xl font-bold uppercase tracking-[0.4em] mb-12">{userWonMatch ? 'You are the champion!' : 'Better luck next time'}</p>

                <div className="grid grid-cols-2 gap-8 mb-16 max-w-xl mx-auto">
                  <RewardCard icon={<FaCoins className="text-yellow-400" />} label="COINS" value={userWonMatch ? "+500" : "+50"} />
                  <RewardCard icon={<FaBolt className="text-blue-400" />} label="XP" value={userWonMatch ? "+250" : "+25"} />
                </div>

                <div className="flex gap-4 justify-center">
                  <PremiumButton label="RETRY" onClick={handleReset} color="blue" size="xl" className="px-16" />
                  <PremiumButton label="ARENA" onClick={onBack} color="purple" size="xl" className="px-16" />
                </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* WICKET LAYER */}
      <AnimatePresence>
        {isOut && wicketAnim && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none bg-red-950/40 backdrop-blur-sm">
             <div className="w-full max-w-sm scale-150"><Lottie animationData={wicketAnim} loop={false} /><h2 className="text-center text-7xl font-black italic text-white drop-shadow-[0_0_80px_#ef4444] tracking-tighter uppercase mt-[-60px]">WICKET!</h2></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

const BreakStat = ({ label, value }: any) => (
  <div className="glass-card p-6 rounded-3xl border-2 border-white/5 flex flex-col items-center">
     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{label}</span>
     <span className="text-4xl font-black italic text-white">{value}</span>
  </div>
)

const RewardCard = ({ icon, label, value }: any) => (
  <div className="bg-white/5 border border-white/10 p-5 rounded-3xl flex flex-col items-center gap-1">
     <div className="text-2xl">{icon}</div>
     <span className="text-[8px] font-black text-white/40 uppercase tracking-widest">{label}</span>
     <span className="text-3xl font-black text-white italic">{value}</span>
  </div>
)

export default HandCricket
