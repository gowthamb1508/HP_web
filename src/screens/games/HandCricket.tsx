import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuVolume2, LuVolumeX, LuTrophy, LuArrowLeft,
  LuTarget, LuShield,
  LuActivity, LuSignal, LuBookOpen, LuGlobe, LuUsers
} from 'react-icons/lu'
import { audioManager } from '../../services/audio'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import HandAnimation from '../../components/ui/HandAnimation'
import MatchHeader from '../../components/ui/MatchHeader'
import ResultScreen from '../../components/ui/ResultScreen'

import gsap from 'gsap'

interface HandCricketProps {
  onBack: () => void
}

type GamePhase = 'match-intro' | 'mode-select' | 'overs-select' | 'rules' | 'toss' | 'playing' | 'innings-break' | 'result'
type Role = 'batting' | 'bowling'
type TossChoice = 'heads' | 'tails'

const HandCricket = ({ onBack }: HandCricketProps) => {
  const { user, updateStats, addCoins } = useGameStore()

  // Match Configuration
  const [phase, setPhase] = useState<GamePhase>('match-intro')
  const [overs, setOvers] = useState<number>(1)
  const [userRole, setUserRole] = useState<Role>('batting')
  const [currentInnings, setCurrentInnings] = useState<1 | 2>(1)
  const [target, setTarget] = useState<number | null>(null)
   const [matchWinner, setMatchWinner] = useState<boolean | null>(null)

  // Scores
  const [userScore, setUserScore] = useState(0)
  const [cpuScore, setCpuScore] = useState(0)
  const [userWickets, setUserWickets] = useState(0)
  const [cpuWickets, setCpuWickets] = useState(0)
  const [userBalls, setUserBalls] = useState(0)
  const [cpuBalls, setCpuBalls] = useState(0)

  // Calculated Stats
  const userRR = useMemo(() => (userBalls > 0 ? ((userScore / userBalls) * 6).toFixed(2) : "0.00"), [userScore, userBalls])

  // Gameplay state
  const [isAnimating, setIsAnimating] = useState(false)
  const [userMove, setUserMove] = useState<number | null>(null)
  const [cpuMove, setCpuMove] = useState<number | null>(null)
  const [isOut, setIsOut] = useState(false)
  const [commentary, setCommentary] = useState("Stadium is packed! Welcome to the Arena.")
  const [isMuted, setIsMuted] = useState(false)

  // Toss State
  const [tossWinner, setTossWinner] = useState<'user' | 'cpu' | null>(null)
  const [isFlipping, setIsFlipping] = useState(false)
  const [tossResult, setTossResult] = useState<'heads' | 'tails' | null>(null)

  // --- Intro Sequence ---
  useEffect(() => {
    if (phase === 'match-intro') {
      gsap.fromTo(".intro-vs",
        { scale: 0.2, opacity: 0, rotate: -45 },
        { scale: 1, opacity: 1, rotate: 0, duration: 1.5, ease: "elastic.out(1, 0.3)" }
      )
      gsap.from(".intro-text", { y: 50, opacity: 0, duration: 1, delay: 0.5, stagger: 0.2 })

      const timer = setTimeout(() => setPhase('mode-select'), 2500)
      return () => clearTimeout(timer)
    }
  }, [phase])

  // --- Toss Logic ---
  const handleToss = (choice: TossChoice) => {
    setIsFlipping(true)
    setTossWinner(null)
    setTossResult(null)
    audioManager.playSfx('click')

    setTimeout(() => {
      const isHeads = Math.random() > 0.5
      const result = isHeads ? 'heads' : 'tails'
      const userWon = choice === result

      setTossResult(result)
      setIsFlipping(false)
      setTossWinner(userWon ? 'user' : 'cpu')

      if (!userWon) {
        setUserRole(Math.random() > 0.5 ? 'batting' : 'bowling')
        setTimeout(() => setPhase('playing'), 2500)
      }
    }, 2000)
  }

  // --- Gameplay Logic ---
   const handleMove = (move: number) => {
    if (isAnimating || phase !== 'playing' || isOut) return

    setIsAnimating(true)
    setUserMove(null)
    setCpuMove(null)
    audioManager.playSfx('click')

    // Lunge Reveal sequence
    setTimeout(() => {
      const cpuMove = Math.floor(Math.random() * 6) + 1
      setUserMove(move)
      setCpuMove(cpuMove)

      processDelivery(move, cpuMove)
    }, 1200)
   }

  const processDelivery = (uMove: number, cMove: number) => {
    const isUserBatting = userRole === 'batting'
    const runs = isUserBatting ? uMove : cMove
    const isWicket = uMove === cMove

    if (isWicket) {
      setIsOut(true)
      audioManager.playSfx('defeat')
      setCommentary("OUT! Massive breakthrough for the bowling side!")

      if (isUserBatting) setUserWickets(1)
      else setCpuWickets(1)

      setTimeout(() => transitionInnings(), 3000)
    } else {
      audioManager.playSfx('score')
      if (isUserBatting) {
        setUserScore(s => s + uMove)
        setUserBalls(b => b + 1)
        if (target && userScore + uMove >= target) {
          setTimeout(() => endGame(true), 1500)
          return
        }
      } else {
        setCpuScore(s => s + cMove)
        setCpuBalls(b => b + 1)
        if (target && cpuScore + cMove >= target) {
          setTimeout(() => endGame(false), 1500)
          return
        }
      }

      setCommentary(runs === 6 ? "SIX! Over the boundary!" : runs === 4 ? "FOUR! Pierces the gap!" : "Good placement.")

      const totalBalls = isUserBatting ? userBalls + 1 : cpuBalls + 1
      if (totalBalls >= overs * 6) {
            const finalUserScore = isUserBatting ? userScore + uMove : userScore
            const finalCpuScore = isUserBatting ? cpuScore : cpuScore + cMove
            setTimeout(() => {
               if (currentInnings === 2) {
                  endGame(finalUserScore > finalCpuScore)
               } else {
                  transitionInnings(isUserBatting ? finalUserScore : finalCpuScore)
               }
            }, 1500)
      } else {
        setTimeout(() => {
           setIsAnimating(false)
           setUserMove(null)
           setCpuMove(null)
        }, 1500)
      }
    }
  }

   const transitionInnings = (completedScore?: number) => {
    if (currentInnings === 1) {
         setTarget((completedScore ?? (userRole === 'batting' ? userScore : cpuScore)) + 1)
      setPhase('innings-break')
      setTimeout(() => {
        setCurrentInnings(2)
        setUserRole(prev => prev === 'batting' ? 'bowling' : 'batting')
        setIsOut(false)
        setIsAnimating(false)
        setUserMove(null)
        setCpuMove(null)
        setPhase('playing')
      }, 5000)
    } else {
      endGame()
    }
  }

  const endGame = (userWon?: boolean) => {
    const won = userWon !== undefined ? userWon : (userScore > cpuScore)
      setMatchWinner(won)
    setPhase('result')
    updateStats('cricket', won, userScore)
    if (won) addCoins(250)
  }

  const resetMatch = () => {
    setUserScore(0); setCpuScore(0); setUserWickets(0); setCpuWickets(0)
    setUserBalls(0); setCpuBalls(0); setCurrentInnings(1); setTarget(null)
      setPhase('mode-select'); setIsOut(false); setIsAnimating(false)
      setMatchWinner(null)
      setTossWinner(null); setTossResult(null); setIsFlipping(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 overflow-hidden flex flex-col bg-[#05070E] text-white font-sans"
    >
      <BackgroundManager gameId="hand-cricket" variant={isOut ? 'wicket' : 'normal'} />

      {/* --- HEADER CONTROLS --- */}
      <div className="fixed top-6 left-8 z-[110] flex gap-4">
        <button
          onClick={onBack}
          className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center border border-white/10 hover:bg-white/10 transition-all active:scale-90"
        >
          <LuArrowLeft size={20} />
        </button>
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center border border-white/10 hover:bg-white/10 transition-all active:scale-90"
        >
          {isMuted ? <LuVolumeX size={20} /> : <LuVolume2 size={20} />}
        </button>
      </div>

      {/* --- MATCH INTRODUCTION --- */}
      <AnimatePresence>
        {phase === 'match-intro' && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xl"
          >
            <div className="text-center relative">
              <div className="relative z-10">
                <h1 className="intro-vs text-[12rem] font-black italic tracking-tighter uppercase leading-none text-white drop-shadow-[0_0_80px_rgba(58,141,255,0.4)]">
                   VS
                </h1>
                <div className="flex gap-20 items-center justify-center mt-[-2rem]">
                   <span className="intro-text text-5xl font-black italic text-blue-500 uppercase tracking-tighter">YOU</span>
                   <span className="intro-text text-5xl font-black italic text-red-500 uppercase tracking-tighter">AI BOT</span>
                </div>
              </div>
              {/* Background Glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-blue-600/20 blur-[150px] rounded-full -z-10" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- SETUP OVERLAYS (Mode, Overs, Rules) --- */}
      <AnimatePresence mode="wait">
        {phase === 'mode-select' && (
           <motion.div key="mode" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="fixed inset-0 z-[90] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
              <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-3 gap-6">
                 <SetupCard
                    icon={<LuActivity />}
                    title="Play AI"
                    desc="Challenge the advanced neural bot."
                    onClick={() => setPhase('overs-select')}
                 />
                 <SetupCard
                    icon={<LuGlobe />}
                    title="Ranked"
                    desc="Climb the global arena leaderboards."
                    disabled
                 />
                 <SetupCard
                    icon={<LuUsers />}
                    title="Squad"
                    desc="Private match with your friends."
                    disabled
                 />
              </div>
           </motion.div>
        )}

        {phase === 'overs-select' && (
           <motion.div key="overs" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed inset-0 z-[90] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
              <div className="glass-card p-12 rounded-[4rem] border-2 border-white/10 shadow-2xl text-center max-w-2xl w-full">
                 <h2 className="text-4xl font-black italic uppercase tracking-tighter mb-10">Match Length</h2>
                 <div className="grid grid-cols-5 gap-4">
                    {[1, 2, 3, 5, 10].map(o => (
                       <button
                        key={o}
                        onClick={() => { setOvers(o); setPhase('rules'); }}
                        className="h-20 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center justify-center hover:bg-blue-600 transition-all group"
                       >
                          <span className="text-2xl font-black italic">{o}</span>
                          <span className="text-[8px] font-black uppercase text-slate-500 group-hover:text-white">Over</span>
                       </button>
                    ))}
                 </div>
              </div>
           </motion.div>
        )}

        {phase === 'rules' && (
           <motion.div key="rules" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.1 }} className="fixed inset-0 z-[90] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
              <div className="glass-card p-12 rounded-[4rem] border-2 border-white/10 shadow-2xl max-w-3xl w-full relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-40 h-40 bg-blue-600/10 blur-[80px] -z-10" />
                 <div className="flex items-center gap-4 mb-8">
                    <LuBookOpen className="text-blue-500" size={32} />
                    <h2 className="text-4xl font-black italic uppercase tracking-tighter">Arena Protocols</h2>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                    <RuleItem icon={<LuTarget />} label="Scoring" text="Pick numbers 1-6. If your number differs from the opponent, you score those runs." />
                    <RuleItem icon={<LuShield />} label="Out" text="If both you and the opponent pick the SAME number, it's a WICKET." />
                    <RuleItem icon={<LuTrophy />} label="Victory" text="Score more runs than the target in the allotted overs to win." />
                    <RuleItem icon={<LuActivity />} label="Ranked" text="Winning increases your Global Rank and XP progress." />
                 </div>
                 <PremiumButton label="INITIALIZE TOSS" onClick={() => setPhase('toss')} color="blue" size="xl" className="w-full h-20 !rounded-[2rem]" />
              </div>
           </motion.div>
        )}

        {phase === 'toss' && (
           <motion.div key="toss" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-xl">
              <div className="text-center">
                 {isFlipping ? (
                   <div className="flex flex-col items-center">
                      <motion.div
                        animate={{ rotateY: 360 * 5, y: [0, -100, 0] }}
                        transition={{ duration: 2, ease: "easeInOut" }}
                        className="w-48 h-48 bg-gold-500 rounded-full border-8 border-white/20 flex items-center justify-center text-8xl shadow-[0_0_100px_rgba(234,179,8,0.6)]"
                      >
                        🪙
                      </motion.div>
                      <h2 className="text-5xl font-black italic text-white mt-12 uppercase tracking-[0.4em] animate-pulse">Flipping...</h2>
                   </div>
                 ) : !tossWinner ? (
                   <>
                     <h2 className="text-6xl font-black italic uppercase tracking-tighter mb-14 text-white">Call The Toss</h2>
                     <div className="flex gap-10">
                        <TossButton label="HEADS" icon="🪙" onClick={() => handleToss('heads')} />
                        <TossButton label="TAILS" icon="🪙" onClick={() => handleToss('tails')} />
                     </div>
                   </>
                 ) : (
                    <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                       <div className="w-40 h-40 mx-auto mb-10 bg-gold-500 rounded-full border-8 border-white flex items-center justify-center text-7xl shadow-2xl text-black font-black">
                          {tossResult === 'heads' ? 'H' : 'T'}
                       </div>
                       <h3 className="text-5xl font-black italic text-gold-500 uppercase tracking-tighter mb-10">
                          {tossWinner === 'user' ? 'YOU WON THE TOSS!' : 'AI WON THE TOSS'}
                       </h3>
                       {tossWinner === 'user' ? (
                          <div className="flex gap-6 justify-center">
                             <PremiumButton label="BAT FIRST" onClick={() => { setUserRole('batting'); setPhase('playing'); }} color="blue" size="xl" className="px-12 h-20 !rounded-3xl" />
                             <PremiumButton label="BOWL FIRST" onClick={() => { setUserRole('bowling'); setPhase('playing'); }} color="purple" size="xl" className="px-12 h-20 !rounded-3xl" />
                          </div>
                       ) : (
                          <p className="text-white/40 font-bold uppercase tracking-[0.4em] animate-pulse">Match Starting Automatically...</p>
                       )}
                    </motion.div>
                 )}
              </div>
           </motion.div>
        )}
      </AnimatePresence>

      {/* --- INNINGS BREAK --- */}
      <AnimatePresence>
        {phase === 'innings-break' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 backdrop-blur-3xl">
             <div className="text-center">
                <h2 className="text-8xl font-black italic text-gold-500 uppercase tracking-tighter mb-4">Innings Break</h2>
                <p className="text-white/60 text-2xl font-bold uppercase tracking-[0.5em] mb-16">Target to Chase: <span className="text-white text-4xl">{target}</span></p>
                <div className="flex justify-center gap-12">
                   <div className="flex flex-col"><span className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Total Score</span><span className="text-6xl font-black italic">{userRole === 'batting' ? cpuScore : userScore}</span></div>
                   <div className="w-px h-20 bg-white/10" />
                   <div className="flex flex-col"><span className="text-slate-500 text-xs font-black uppercase tracking-widest mb-1">Required RR</span><span className="text-6xl font-black italic">{((target! / (overs * 6)) * 6).toFixed(2)}</span></div>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- GAMEPLAY HUD --- */}
      <AnimatePresence>
         {(phase === 'playing') && (
           <MatchHeader
              userScore={userScore}
              userWickets={userWickets}
              cpuScore={cpuScore}
              cpuWickets={cpuWickets}
              target={target}
              overs={overs}
              balls={(userRole === 'batting' ? userBalls : cpuBalls)}
              userRole={userRole}
              commentary={commentary}
           />
         )}
      </AnimatePresence>

      {/* --- GAMEPLAY ARENA --- */}
      <main className="flex-1 relative z-20 flex flex-col items-center justify-center pt-32 pb-4">
         {phase === 'playing' && (
           <div className="w-full max-w-7xl flex flex-col items-center justify-center gap-4 sm:gap-8 lg:gap-12">
              <div className="w-full flex items-center justify-between px-2 sm:px-8 lg:px-20">
                 <HandAnimation
                    isPlayer={true}
                    side="left"
                    move={userMove}
                    isRevealed={userMove !== null}
                    isOut={isOut && userRole === 'bowling'}
                    isShaking={isAnimating && userMove === null}
                 />

                 <div className="flex flex-col items-center gap-4">
                    <motion.div
                      animate={isAnimating && userMove === null ? { opacity: [0, 1, 0], scale: [1, 1.2, 1] } : { opacity: 0 }}
                      className="text-4xl font-black italic text-blue-400 uppercase tracking-widest"
                    >
                       SHAKING...
                    </motion.div>
                    <div className="text-[10rem] font-black italic text-white/5 uppercase select-none tracking-tighter">VS</div>
                 </div>

                 <HandAnimation
                    isPlayer={false}
                    side="right"
                    move={cpuMove}
                    isRevealed={userMove !== null}
                    isOut={isOut && userRole === 'batting'}
                    isShaking={isAnimating && userMove === null}
                 />
              </div>

              <div className="flex items-center justify-center rounded-full border border-purple-500 bg-black/70 px-8 py-1.5 shadow-[0_0_20px_rgba(139,92,246,0.35)]">
                 <span className="text-sm sm:text-base font-black uppercase tracking-tight">Your Turn</span>
              </div>

              {/* Feedback text */}
              <AnimatePresence>
                 {userMove !== null && (
                   <motion.div
                    initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -50, opacity: 0 }}
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[80] text-center"
                   >
                      <h3 className={`text-9xl font-black italic uppercase tracking-tighter ${isOut ? 'text-red-500' : 'text-green-500'} drop-shadow-[0_0_50px_rgba(0,0,0,0.8)]`}>
                        {isOut ? 'WICKET!' : `+${userRole === 'batting' ? userMove : cpuMove}`}
                      </h3>
                      {!isOut && <p className="text-white font-bold uppercase tracking-[0.5em] mt-4">SOLID RUNS SCORING</p>}
                   </motion.div>
                 )}
              </AnimatePresence>
           </div>
         )}
      </main>

      {/* --- ACTION DOCK (Bottom 25%) --- */}
      <AnimatePresence>
        {phase === 'playing' && (
          <motion.footer
            initial={{ y: 200 }} animate={{ y: 0 }} exit={{ y: 200 }}
            className="relative z-50 w-full h-[25vh] flex flex-col items-center justify-center px-2 sm:px-6 lg:px-10 pb-4 sm:pb-8"
          >
             <div className="w-full max-w-4xl glass-card rounded-2xl sm:rounded-[2rem] p-3 sm:p-6 border border-white/10 flex flex-col items-center bg-black/45 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                <div className="w-full flex justify-between items-center mb-3 sm:mb-5">
                   <div className="flex items-center gap-3">
                      <LuSignal className="text-green-500" />
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Arena Server: Asia-South (24ms)</span>
                   </div>
                   <div className="bg-blue-600/20 px-6 py-1 rounded-full border border-blue-500/30">
                      <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">You are {userRole}</span>
                   </div>
                   <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Spectators: 4,829</span>
                      <LuActivity className="text-gold-500" />
                   </div>
                </div>

                <div className="grid grid-cols-6 gap-1.5 sm:gap-3 w-full">
                   {[1, 2, 3, 4, 5, 6].map(num => (
                      <motion.button
                        key={num}
                        whileHover={{ y: -8, scale: 1.05 }}
                        whileTap={{ scale: 0.9 }}
                        disabled={isAnimating}
                        onClick={() => handleMove(num)}
                        className={`h-14 sm:h-20 lg:h-24 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center border-2 transition-all shadow-2xl relative overflow-hidden group
                           ${userMove === num ? 'bg-blue-600 border-blue-400' : 'bg-white/5 border-white/5 hover:border-blue-500/50 hover:bg-white/10'}
                        `}
                      >
                         <span className="text-2xl sm:text-3xl lg:text-4xl font-black italic text-white z-10">{num}</span>
                         <span className="text-[8px] font-black text-white/20 uppercase tracking-widest z-10">Select</span>
                         <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                         {userMove === num && <motion.div layoutId="pick-glow" className="absolute inset-0 bg-blue-400/20 blur-xl" />}
                      </motion.button>
                   ))}
                </div>
             </div>
          </motion.footer>
        )}
      </AnimatePresence>

      {/* --- RESULT SCREEN --- */}
      {phase === 'result' && (
        <ResultScreen
                winner={{ name: matchWinner ? user?.name! : "AI BOT", avatar: user?.avatar, isUser: matchWinner === true }}
                title={matchWinner ? "VICTORY" : "DEFEAT"}
           stats={[
              { label: 'SCORE', value: userScore },
              { label: 'WICKETS', value: userWickets },
              { label: 'BALLS', value: userBalls },
              { label: 'NET RR', value: userRR }
           ]}
           xpEarned={matchWinner ? 250 : 25}
           coinsEarned={matchWinner ? 500 : 50}
           currentXp={user?.xp || 0}
           level={user?.level || 1}
           onPlayAgain={resetMatch}
           onHome={onBack}
        />
      )}
    </motion.div>
  )
}

// --- ATOMIC UI SUB-COMPONENTS ---

const SetupCard = ({ icon, title, desc, onClick, disabled = false }: any) => (
  <motion.button
    whileHover={!disabled ? { y: -10, scale: 1.02 } : {}}
    whileTap={!disabled ? { scale: 0.98 } : {}}
    onClick={onClick}
    disabled={disabled}
    className={`glass-card p-10 rounded-[3.5rem] border-2 flex flex-col items-center text-center transition-all ${disabled ? 'opacity-40 grayscale cursor-not-allowed border-white/5' : 'border-white/10 hover:border-blue-500/50 shadow-2xl'}`}
  >
     <div className="w-20 h-20 rounded-3xl bg-blue-600/10 flex items-center justify-center text-4xl text-blue-500 mb-8 border border-blue-500/20 shadow-inner">
        {icon}
     </div>
     <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-3">{title}</h3>
     <p className="text-slate-500 text-sm font-medium leading-relaxed uppercase tracking-wider">{desc}</p>
     {!disabled && (
        <div className="mt-8 px-6 py-2 bg-blue-600 rounded-full text-[10px] font-black uppercase tracking-[0.3em] shadow-xl">Select Mode</div>
     )}
  </motion.button>
)

const RuleItem = ({ icon, label, text }: any) => (
  <div className="flex gap-4">
     <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-blue-400 border border-white/10 shrink-0 shadow-xl">
        {icon}
     </div>
     <div className="flex flex-col gap-1">
        <span className="text-[10px] font-black text-white uppercase tracking-widest">{label}</span>
        <p className="text-slate-500 text-xs font-medium leading-relaxed">{text}</p>
     </div>
  </div>
)

const TossButton = ({ label, icon, onClick }: any) => (
  <motion.button
    whileHover={{ scale: 1.1, y: -10 }}
    whileTap={{ scale: 0.9 }}
    onClick={onClick}
    className="glass-card w-48 h-56 rounded-[3rem] border-2 border-white/10 flex flex-col items-center justify-center gap-6 group hover:border-gold-500/50 transition-all shadow-2xl bg-gradient-to-b from-white/5 to-transparent"
  >
     <div className="text-7xl drop-shadow-[0_0_30px_rgba(234,179,8,0.4)] group-hover:scale-125 transition-transform">{icon}</div>
     <span className="text-2xl font-black italic uppercase tracking-tighter text-white group-hover:text-gold-500 transition-colors">{label}</span>
  </motion.button>
)

export default HandCricket
