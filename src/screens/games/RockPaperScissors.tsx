import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuTrophy, LuSettings, LuVolume2, LuVolumeX, LuArrowLeft,
  LuHistory, LuClock, LuStar, LuSkull
} from 'react-icons/lu'
import { FaCoins, FaBolt, FaGem } from 'react-icons/fa'
import confetti from 'canvas-confetti'
import { audioManager } from '../../services/audio'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import PremiumButton from '../../components/game/PremiumButton'
import HandAnimation, { HandPhase } from '../../components/ui/HandAnimation'
import VSLightning from '../../components/ui/VSLightning'

interface RPSProps {
  onBack: () => void
}

type Move = 'rock' | 'paper' | 'scissors' | 'spock'
type GamePhase = 'setup' | 'intro' | 'playing' | 'revealing' | 'round-result' | 'result'
type RoundWinner = 'user' | 'cpu' | 'draw'

const SYMBOLS: Record<Move, string> = {
  rock: '✊',
  paper: '✋',
  scissors: '✌️',
  spock: '🖖'
}

const MOVE_RULES: Record<Move, { beats: Move[]; verb: string }> = {
  rock: { beats: ['scissors'], verb: 'CRUSHES' },
  paper: { beats: ['rock', 'spock'], verb: 'COVERS' },
  scissors: { beats: ['paper'], verb: 'CUTS' },
  spock: { beats: ['rock', 'scissors'], verb: 'VAPORIZES' }
}

const RockPaperScissors = ({ onBack }: RPSProps) => {
  const { user, updateStats, addCoins } = useGameStore()

  // Match Configuration
  const [bestOf, setBestOf] = useState<number>(3)
  const [phase, setPhase] = useState<GamePhase>('setup')

  // Scoring
  const [userScore, setUserScore] = useState(0)
  const [cpuScore, setCpuScore] = useState(0)
  const [roundsPlayed, setRoundsPlayed] = useState(0)
  const [draws, setDraws] = useState(0)

  // Round State
  const [userMove, setUserMove] = useState<Move | null>(null)
  const [cpuMove, setCpuMove] = useState<Move | null>(null)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [roundWinner, setRoundWinner] = useState<RoundWinner | null>(null)
  const [handPhase, setHandPhase] = useState<HandPhase>('hidden')

  // UI FX
  const [cameraShake, setCameraShake] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [flash, setFlash] = useState(false)

  const winThreshold = Math.ceil(bestOf / 2)
  const isFinalRound = userScore === winThreshold - 1 || cpuScore === winThreshold - 1

  // --- Logic ---
  const getRoundWinner = (u: Move, c: Move): RoundWinner => {
    if (u === c) return 'draw'
    return MOVE_RULES[u].beats.includes(c) ? 'user' : 'cpu'
  }

  const startMatch = () => {
    setPhase('intro')
    audioManager.playSfx('click')
    setTimeout(() => {
       setPhase('playing')
       setHandPhase('ready')
    }, 3000)
  }

  const startRound = async (move: Move) => {
    if (phase !== 'playing') return
    setUserMove(move)
    setPhase('revealing')
    setHandPhase('ready')
    audioManager.playSfx('click')

    // Dramatic Countdown sequence
    for (let i = 3; i > 0; i--) {
      setCountdown(i)
      audioManager.playSfx('click')

      // On 1, start shaking fists
      if (i === 1) setHandPhase('shaking')

      await new Promise(r => setTimeout(r, 800))
    }

    // Impact Moment
    setCountdown(null)
    setFlash(true)
    setCameraShake(true)
    audioManager.playSfx('score')

    const moves: Move[] = ['rock', 'paper', 'scissors', 'spock']
    const cMove = moves[Math.floor(Math.random() * moves.length)]
    setCpuMove(cMove)
    setHandPhase('reveal')

    const winner = getRoundWinner(move, cMove)
    setRoundWinner(winner)

    if (winner === 'user') setUserScore(s => s + 1)
    else if (winner === 'cpu') setCpuScore(s => s + 1)
    else setDraws(d => d + 1)

    setRoundsPlayed(r => r + 1)

    // Cleanup effects
    setTimeout(() => {
      setFlash(false)
      setCameraShake(false)
    }, 400)

    // Show result banner after pause
    setTimeout(() => {
      setPhase('round-result')
    }, 1800)
  }

  const handleContinue = () => {
    if (userScore >= winThreshold || cpuScore >= winThreshold) {
      endMatch()
    } else {
      setPhase('playing')
      setHandPhase('ready')
      setUserMove(null)
      setCpuMove(null)
      setRoundWinner(null)
    }
  }

  const triggerWinCelebration = () => {
    const duration = 5 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 300 }
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now()
      if (timeLeft <= 0) return clearInterval(interval)
      const particleCount = 50 * (timeLeft / duration)
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } })
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } })
    }, 250)
  }

  const endMatch = () => {
    setPhase('result')
    const userWon = userScore > cpuScore
    updateStats('rps', userWon)
    if (userWon) {
      addCoins(100)
      triggerWinCelebration()
    }
  }

  const handleReset = () => {
    setUserScore(0); setCpuScore(0); setRoundsPlayed(0); setDraws(0);
    setPhase('setup'); setHandPhase('hidden');
    setUserMove(null); setCpuMove(null);
  }

  const userWonMatch = userScore > cpuScore
  const bgVariant = phase === 'result' ? (userWonMatch ? 'win' : 'lose') : 'normal'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{
        opacity: 1,
        x: cameraShake ? [-10, 10, -10, 10, 0] : 0,
        y: cameraShake ? [-5, 5, -5, 5, 0] : 0,
        scale: flash ? 1.05 : 1
      }}
      className="fixed inset-0 z-50 overflow-hidden flex flex-col bg-[#010409] font-sans"
    >
      <BackgroundManager gameId="rps" variant={bgVariant as any} />

      {/* Cinematic Flash Overlay */}
      <AnimatePresence>
         {flash && (
            <motion.div
               initial={{ opacity: 0 }}
               animate={{ opacity: 0.4 }}
               exit={{ opacity: 0 }}
               className="fixed inset-0 z-[100] bg-white pointer-events-none"
            />
         )}
      </AnimatePresence>

      {/* VS Lightning Pulse Overlay */}
      {(phase === 'revealing' || isFinalRound) && <VSLightning />}

      {/* --- DESKTOP NAVIGATION --- */}
      <nav className="relative z-[60] w-full flex justify-between items-center px-12 py-8 pointer-events-auto">
        <div className="flex gap-6">
          <button onClick={onBack} className="w-14 h-14 rounded-full glass-card border border-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-all">
            <LuArrowLeft size={28} />
          </button>
          <button onClick={() => setIsMuted(!isMuted)} className="w-14 h-14 rounded-full glass-card border border-white/10 flex items-center justify-center text-white">
            {isMuted ? <LuVolumeX size={28} /> : <LuVolume2 size={28} />}
          </button>
        </div>

        <div className="flex items-center gap-6">
           <div className="bg-black/60 px-6 py-2.5 rounded-full border border-white/10 flex items-center gap-3 shadow-2xl">
              <FaCoins className="text-yellow-400" />
              <span className="text-lg font-black text-white">{user?.stats.coins.toLocaleString()}</span>
           </div>
           <div className="bg-black/60 px-6 py-2.5 rounded-full border border-white/10 flex items-center gap-3 shadow-2xl">
              <FaGem className="text-cyan-400" />
              <span className="text-lg font-black text-white">1,250</span>
           </div>
        </div>

        <div className="flex gap-6">
          <PremiumButton label="ARENA RANK" icon={<LuTrophy />} size="sm" color="gold" className="!rounded-full px-8" onClick={() => {}} />
          <button className="w-14 h-14 rounded-2xl glass-card border border-white/10 flex items-center justify-center text-white shadow-xl">
            <LuSettings size={28} />
          </button>
        </div>
      </nav>

      {/* --- MATCH SETUP MODAL --- */}
      <AnimatePresence>
        {phase === 'setup' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md"
          >
            <div className="w-full max-w-4xl glass-card p-16 rounded-[4rem] border-2 border-white/10 flex flex-col items-center gap-12 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
               <div className="text-center">
                  <h2 className="text-7xl font-black italic text-white uppercase tracking-tighter mb-4 drop-shadow-2xl">Rock Paper Scissors</h2>
                  <p className="text-blue-400 font-bold uppercase tracking-[0.5em]">Choose Match Format</p>
               </div>

               <div className="grid grid-cols-4 gap-6 w-full">
                  {[3, 5, 7, 11].map(b => (
                    <motion.button
                      key={b}
                      whileHover={{ scale: 1.05, y: -5 }}
                      onClick={() => setBestOf(b)}
                      className={`glass-card p-10 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-4 ${bestOf === b ? 'border-blue-500 bg-blue-600/20 shadow-[0_0_50px_rgba(59,130,246,0.3)]' : 'border-white/5 opacity-50'}`}
                    >
                       <span className="text-5xl font-black text-white">{b}</span>
                       <span className="text-xs font-black text-slate-400 uppercase tracking-widest leading-none">ROUNDS</span>
                       <div className="flex items-center gap-2 text-[10px] text-blue-400/60 font-bold">
                          <LuClock size={12} />
                          <span>~{b * 10}s</span>
                       </div>
                    </motion.button>
                  ))}
               </div>

               {/* RULES PANEL */}
               <div className="w-full grid grid-cols-2 gap-8 px-12 py-8 rounded-[3rem] bg-white/5 border border-white/10 text-left">
                  <div className="flex flex-col gap-4">
                     <RuleRow icon="✊" text="Rock beats Scissors" />
                     <RuleRow icon="✌️" text="Scissors beats Paper" />
                     <RuleRow icon="✋" text="Paper beats Rock & Spock" />
                  </div>
                  <div className="flex flex-col gap-4 border-l border-white/5 pl-8">
                     <RuleRow icon="🖖" text="Spock beats Rock & Scissors" />
                     <RuleRow icon="🔄" text="Draw rounds are replayed" />
                     <RuleRow icon="🏆" text={`First to ${winThreshold} wins match`} />
                  </div>
               </div>

               <PremiumButton label="START MATCH" onClick={startMatch} color="blue" size="xl" className="px-24 h-24 !rounded-[2.5rem] shadow-[0_20px_60px_rgba(59,130,246,0.4)]" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MATCH INTRO --- */}
      <AnimatePresence>
        {phase === 'intro' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95">
             <div className="flex items-center gap-32">
                <IntroProfile name={user?.name} avatar={user?.avatar} side="left" color="blue" />
                <div className="flex flex-col items-center gap-8">
                   <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity }} className="text-9xl font-black italic text-gold-500 drop-shadow-[0_0_50px_rgba(234,179,8,0.5)] tracking-tighter">VS</motion.div>
                   <motion.h2 initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-4xl font-black text-white italic tracking-[0.5em] uppercase">FIGHT!</motion.h2>
                </div>
                <IntroProfile name="AI CHAMP" side="right" color="red" />
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- MAIN GAMEPLAY HUD --- */}
      <AnimatePresence>
        {(phase === 'playing' || phase === 'revealing' || phase === 'round-result') && (
          <motion.header initial={{ y: -100 }} animate={{ y: 0 }} className="relative z-50 w-full flex flex-col items-center px-12">
             <div className="w-full max-w-6xl glass-card rounded-full border-2 border-white/10 p-2 flex items-center justify-between shadow-2xl bg-gradient-to-r from-blue-900/20 via-black/40 to-red-900/20">
                <PlayerStat side="left" name={user?.name} score={userScore} threshold={winThreshold} color="blue" />
                <div className="flex flex-col items-center px-12 border-x border-white/5">
                   <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1">ROUND</span>
                   <span className="text-4xl font-black italic text-white leading-none">{roundsPlayed + 1} <span className="text-sm opacity-30 not-italic ml-1">/ {bestOf}</span></span>
                </div>
                <PlayerStat side="right" name="AI CHAMP" score={cpuScore} threshold={winThreshold} color="red" />
             </div>

             <div className="mt-4 flex gap-20">
                <StarProgress score={userScore} total={winThreshold} color="blue" />
                <StarProgress score={cpuScore} total={winThreshold} color="red" side="right" />
             </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* --- CENTRAL BATTLE ARENA --- */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-end h-full">
        <AnimatePresence mode="wait">
          {(phase === 'playing' || phase === 'revealing' || phase === 'round-result') && (
            <motion.div key="arena" className="w-full h-full relative flex items-end justify-center pb-0">

               {/* --- CINEMATIC ROUND RESULT BANNER --- */}
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[120]">
                 <AnimatePresence>
                  {phase === 'round-result' && roundWinner && (
                    <motion.div
                      initial={{ scale: 0.8, opacity: 0, y: 100 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 1.2, opacity: 0 }}
                      className="flex flex-col items-center min-w-[1000px]"
                    >
                       <motion.div
                          initial={{ width: 0, opacity: 0 }}
                          animate={{ width: '120%', opacity: 0.5 }}
                          className={`h-64 absolute top-1/2 -translate-y-1/2 blur-[150px] -z-10 ${roundWinner === 'user' ? 'bg-green-500' : roundWinner === 'cpu' ? 'bg-red-500' : 'bg-blue-400'}`}
                       />

                       <div className="glass-card w-full p-12 rounded-[4rem] border-4 border-white/10 backdrop-blur-3xl shadow-[0_40px_120px_rgba(0,0,0,0.8)] flex flex-col items-center gap-10 bg-gradient-to-b from-white/10 to-transparent">

                          <div className="flex items-center justify-between w-full px-20">
                             <div className="flex flex-col items-center gap-4">
                                <span className="text-[10px] font-black text-blue-400 uppercase tracking-[0.5em] opacity-60">PLAYER</span>
                                <span className="text-2xl font-black text-white uppercase tracking-widest">{user?.name || 'GUEST'}</span>
                                <span className="text-[12rem] drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)]">{SYMBOLS[userMove!]}</span>
                                <span className="text-4xl font-black italic text-white uppercase tracking-tighter">{userMove?.toUpperCase()}</span>
                             </div>

                             <div className="flex flex-col items-center">
                                <div className="text-[6rem] font-black italic text-white/10 tracking-tighter leading-none mb-4">VS</div>
                                <div className="w-[4px] h-32 bg-gradient-to-b from-transparent via-white/20 to-transparent rounded-full shadow-[0_0_20px_white]" />
                             </div>

                             <div className="flex flex-col items-center gap-4">
                                <span className="text-[10px] font-black text-red-400 uppercase tracking-[0.5em] opacity-60">OPPONENT</span>
                                <span className="text-2xl font-black text-white uppercase tracking-widest">AI CHAMP</span>
                                <span className="text-[12rem] drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)]">{SYMBOLS[cpuMove!]}</span>
                                <span className="text-4xl font-black italic text-white uppercase tracking-tighter">{cpuMove?.toUpperCase()}</span>
                             </div>
                          </div>

                          <div className="w-full h-[2px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                          <div className="flex flex-col items-center gap-6">
                             {roundWinner !== 'draw' ? (
                                <>
                                   <div className={`flex items-center gap-4 px-12 py-3 rounded-full border ${roundWinner === 'user' ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                                      <div className={`w-3 h-3 rounded-full animate-pulse ${roundWinner === 'user' ? 'bg-green-500' : 'bg-red-500'}`} />
                                      <span className={`text-3xl font-black uppercase tracking-[0.4em] ${roundWinner === 'user' ? 'text-green-400' : 'text-red-400'}`}>
                                         {roundWinner === 'user'
                                            ? `${SYMBOLS[userMove!]} ${MOVE_RULES[userMove!].verb} ${SYMBOLS[cpuMove!]}`
                                            : `${SYMBOLS[cpuMove!]} ${MOVE_RULES[cpuMove!].verb} ${SYMBOLS[userMove!]}`
                                         }
                                      </span>
                                   </div>
                                   <h2 className={`text-[10rem] font-black italic tracking-tighter uppercase leading-none drop-shadow-[0_0_80px_rgba(0,0,0,1)] ${roundWinner === 'user' ? 'text-green-500' : 'text-red-500'}`}>
                                      {roundWinner === 'user' ? '🏆 YOU WIN' : '💀 YOU LOSE'}
                                   </h2>
                                </>
                             ) : (
                                <h2 className="text-[10rem] font-black italic tracking-tighter uppercase leading-none text-blue-400 drop-shadow-[0_0_80px_rgba(59,130,246,0.5)]">
                                   ⚖️ MATCH DRAW
                                </h2>
                             )}
                          </div>
                       </div>
                    </motion.div>
                  )}
                 </AnimatePresence>
               </div>

               {/* Cinematic Countdown */}
               <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[90]">
                 <AnimatePresence>
                  {countdown !== null && (
                    <motion.div
                      key={countdown}
                      initial={{ scale: 0.2, opacity: 0 }}
                      animate={{ scale: 2.5, opacity: 1 }}
                      exit={{ scale: 6, opacity: 0 }}
                      className="text-[30rem] font-black italic text-white drop-shadow-[0_0_150px_rgba(255,255,255,0.4)] leading-none select-none"
                    >
                      {countdown}
                    </motion.div>
                  )}
                 </AnimatePresence>
               </div>

               {/* Hands Battle (Smooth sliding and breathing) */}
               <div className="w-full flex items-end justify-between px-10 relative max-w-[120rem] h-full pointer-events-none overflow-hidden">
                  <div className="h-full flex items-end">
                    <HandAnimation
                      phase={handPhase}
                      symbol={userMove ? SYMBOLS[userMove] : '✊'}
                      side="left"
                      isWinner={roundWinner === 'user'}
                      isLoser={roundWinner === 'cpu'}
                    />
                  </div>

                  <div className="relative h-full flex items-center justify-center">
                    <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.03, 0.1, 0.03] }} transition={{ duration: 2, repeat: Infinity }} className="text-[35rem] font-black italic text-white select-none tracking-tighter uppercase leading-none opacity-5">VS</motion.div>
                  </div>

                  <div className="h-full flex items-end">
                    <HandAnimation
                      phase={handPhase}
                      symbol={cpuMove ? SYMBOLS[cpuMove] : '✊'}
                      side="right"
                      isWinner={roundWinner === 'cpu'}
                      isLoser={roundWinner === 'user'}
                    />
                  </div>
               </div>

               {/* POST-REVEAL SELECTION NAMES (Corner badges) */}
               <AnimatePresence>
                  {(phase === 'revealing' || phase === 'round-result') && userMove && cpuMove && !countdown && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute bottom-20 w-full flex justify-between px-32 pointer-events-none z-[100]">
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none">PLAYER REVEAL</span>
                          <span className="text-4xl font-black italic text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">{userMove.toUpperCase()}</span>
                       </div>
                       <div className="flex flex-col items-center gap-2">
                          <span className="text-[10px] font-black text-red-400 uppercase tracking-widest leading-none">OPPONENT REVEAL</span>
                          <span className="text-4xl font-black italic text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]">{cpuMove.toUpperCase()}</span>
                       </div>
                    </motion.div>
                  )}
               </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* --- INTERACTION GRID --- */}
      <AnimatePresence>
        {(phase === 'playing' || phase === 'round-result') && (
          <motion.section initial={{ y: 100 }} animate={{ y: 0 }} className="relative z-[110] w-full px-12 pb-12 flex flex-col items-center mt-[-100px]">
            {phase === 'playing' ? (
              <div className="flex gap-10 items-end">
                {(['rock', 'paper', 'scissors', 'spock'] as Move[]).map(move => (
                  <motion.button
                    key={move}
                    whileHover={{ scale: 1.15, y: -20, rotate: move === 'scissors' ? 3 : -3 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => startRound(move)}
                    className={`relative w-44 h-44 rounded-[3rem] glass-card border-2 flex flex-col items-center justify-center transition-all group shadow-2xl overflow-hidden ${
                       move === 'rock' ? 'border-slate-500/50 hover:border-slate-400' :
                       move === 'paper' ? 'border-blue-500/50 hover:border-blue-400' :
                       move === 'scissors' ? 'border-red-500/50 hover:border-red-400' :
                       'border-gold-500/50 hover:border-gold-400'
                    }`}
                  >
                     <span className="text-[6rem] mb-3 drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]">{SYMBOLS[move]}</span>
                     <span className="text-[10px] font-black italic text-white/30 uppercase tracking-widest group-hover:text-white transition-colors">{move}</span>
                     <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                  </motion.button>
                ))}
              </div>
            ) : (
              <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="flex flex-col items-center gap-6">
                 <PremiumButton label="CONTINUE" onClick={handleContinue} color="gold" size="xl" className="px-40 h-24 !rounded-[2.5rem] shadow-[0_20px_100px_rgba(234,179,8,0.3)] border-2 border-white/20" />
                 <p className="text-[10px] font-black text-slate-500 tracking-[0.5em] uppercase">TAP TO NEXT ROUND</p>
              </motion.div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* --- MATCH SUMMARY --- */}
      <AnimatePresence>
        {phase === 'result' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/98 backdrop-blur-[50px] p-20 overflow-hidden">
             <div className="grid grid-cols-12 gap-16 w-full max-w-7xl items-center relative">

                <div className="col-span-5 flex flex-col items-center text-center">
                   <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className={`w-64 h-64 rounded-full mb-12 flex items-center justify-center shadow-[0_0_100px_currentColor] ${userWonMatch ? 'bg-gold-500 text-black' : 'bg-red-600 text-white'}`}>
                     {userWonMatch ? <LuTrophy size={100} /> : <LuSkull size={100} />}
                   </motion.div>
                   <h2 className={`text-[12rem] font-black italic tracking-tighter uppercase leading-none mb-4 ${userWonMatch ? 'text-gold-500 drop-shadow-[0_0_100px_rgba(234,179,8,0.5)]' : 'text-red-500 drop-shadow-[0_0_100px_rgba(239,68,68,0.5)]'}`}>
                     {userWonMatch ? 'VICTORY' : 'DEFEAT'}
                   </h2>
                   <p className="text-white/60 text-3xl font-bold uppercase tracking-[0.4em] mb-16">{userWonMatch ? 'The Master of HandPicks!' : 'AI has cracked your patterns'}</p>

                   <div className="flex gap-8 w-full max-w-xl">
                      <PremiumButton label="REMATCH" onClick={handleReset} color="blue" size="xl" className="flex-1 h-24 !rounded-3xl shadow-2xl" />
                      <PremiumButton label="ARENA" onClick={onBack} color="purple" size="xl" className="flex-1 h-24 !rounded-3xl shadow-2xl" />
                   </div>
                </div>

                <div className="col-span-7 glass-card p-20 rounded-[5rem] border-2 border-white/10 flex flex-col gap-12 bg-white/[0.03] shadow-[0_0_100px_rgba(0,0,0,0.5)]">
                   <div className="flex items-center gap-6 mb-4 border-b border-white/10 pb-10">
                      <LuHistory className="text-blue-400" size={48} />
                      <h3 className="text-5xl font-black italic text-white uppercase tracking-tighter">Pro Battle Summary</h3>
                   </div>

                   <div className="grid grid-cols-2 gap-y-16 gap-x-24">
                      <StatRow label="ROUNDS WON" value={userScore} sub="Winner" />
                      <StatRow label="ROUNDS LOST" value={cpuScore} sub="Opponent" />
                      <StatRow label="STALEMATES" value={draws} sub="Tie Rounds" />
                      <StatRow label="SUCCESS RATE" value={`${Math.round((userScore / (roundsPlayed || 1)) * 100)}%`} sub="Accuracy" />
                      <StatRow label="AVG REACTION" value="0.42s" sub="Pro Speed" />
                      <StatRow label="WIN STREAK" value="4" sub="Dominant" />
                   </div>

                   <div className="mt-12 grid grid-cols-2 gap-10">
                      <RewardItem icon={<FaCoins className="text-yellow-400" />} label="COINS" value={userWonMatch ? "+500" : "+50"} />
                      <RewardItem icon={<FaBolt className="text-blue-400" />} label="XP" value={userWonMatch ? "+250" : "+25"} />
                   </div>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

// --- Internal Helper Components ---

const RuleRow = ({ icon, text }: any) => (
  <div className="flex items-center gap-8 group">
     <span className="text-6xl group-hover:scale-125 transition-transform drop-shadow-xl">{icon}</span>
     <span className="text-xl font-bold text-slate-300 group-hover:text-white transition-colors">{text}</span>
  </div>
)

const IntroProfile = ({ name, side, color }: any) => (
  <motion.div initial={{ x: side === 'left' ? -200 : 200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="flex flex-col items-center gap-12">
     <div className={`w-[28rem] h-[28rem] rounded-[5rem] border-[1rem] ${color === 'blue' ? 'border-blue-500 shadow-[0_0_150px_rgba(59,130,246,0.4)]' : 'border-red-500 shadow-[0_0_150px_rgba(239,68,68,0.4)]'} overflow-hidden bg-black/40 flex items-center justify-center`}>
        <div className="text-[12rem]">{side === 'left' ? '👤' : '🤖'}</div>
     </div>
     <h3 className="text-7xl font-black italic text-white uppercase tracking-tighter drop-shadow-2xl">{name}</h3>
  </motion.div>
)

const PlayerStat = ({ side, name, score, color }: any) => (
  <div className={`flex items-center gap-8 ${side === 'right' ? 'flex-row-reverse text-right' : 'text-left'} w-1/3`}>
     <div className={`w-24 h-24 rounded-full border-4 ${color === 'blue' ? 'border-blue-500' : 'border-red-500'} bg-black shadow-2xl overflow-hidden flex items-center justify-center`}>
        <div className="text-5xl">{side === 'left' ? '👤' : '🤖'}</div>
     </div>
     <div className="flex flex-col">
        <span className="text-xs font-black text-white/40 uppercase tracking-[0.3em] mb-1">{name}</span>
        <span className={`text-8xl font-black italic leading-none ${color === 'blue' ? 'text-blue-400' : 'text-red-500'} drop-shadow-[0_0_40px_rgba(0,0,0,0.5)]`}>{score}</span>
     </div>
  </div>
)

const StarProgress = ({ score, total, color, side = 'left' }: any) => (
  <div className={`flex gap-4 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
     {Array.from({ length: total }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center transition-all duration-500 ${i < score ? (color === 'blue' ? 'bg-blue-500 border-blue-400 shadow-[0_0_30px_#3b82f6]' : 'bg-red-500 border-red-400 shadow-[0_0_30px_#ef4444]') : 'bg-white/5 border-white/10'}`}
        >
           <LuStar size={24} className={i < score ? 'text-white fill-white' : 'text-white/10'} />
        </motion.div>
     ))}
  </div>
)

const StatRow = ({ label, value, sub }: any) => (
  <div className="flex flex-col group">
     <span className="text-sm font-black text-slate-500 uppercase tracking-widest mb-3 group-hover:text-blue-400 transition-colors">{label}</span>
     <div className="flex items-baseline gap-4">
        <span className="text-8xl font-black italic text-white leading-none tracking-tighter">{value}</span>
        <span className="text-xl font-bold text-slate-600 uppercase tracking-widest">{sub}</span>
     </div>
  </div>
)

const RewardItem = ({ icon, label, value }: any) => (
  <div className="bg-white/5 border-2 border-white/10 p-10 rounded-[3rem] flex items-center justify-between shadow-2xl transition-transform hover:scale-105">
     <div className="flex items-center gap-6">
        <div className="text-6xl drop-shadow-2xl">{icon}</div>
        <span className="text-2xl font-black text-white uppercase tracking-[0.3em]">{label}</span>
     </div>
     <span className="text-6xl font-black text-white italic drop-shadow-lg">{value}</span>
  </div>
)

export default RockPaperScissors
