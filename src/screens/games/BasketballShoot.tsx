import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuSettings2, LuActivity,
  LuPause, LuShield, LuTrophy, LuRotateCcw,
  LuFlame, LuTarget, LuTimer, LuPlus
} from 'react-icons/lu'
import { FaCoins, FaGem, FaAward, FaFire, FaChartLine, FaHome } from 'react-icons/fa'
import { useGameStore } from '../../services/store'
import BackgroundManager from '../../components/backgrounds/BackgroundManager'
import ResultScreen from '../../components/ui/ResultScreen'
import { audioManager } from '../../services/audio'
import confetti from 'canvas-confetti'
import Matter from 'matter-js'
import * as PIXI from 'pixi.js'

interface BasketballShootProps {
  onBack: () => void
}

type PlayState = 'idle' | 'aiming' | 'flight' | 'result'
type BallSkin = 'classic' | 'neon' | 'galaxy' | 'fire' | 'ice' | 'golden'

const BALLS: Record<BallSkin, { name: string, trail: string, glow: string, sound: string, primary: number, accent: number }> = {
  classic: { name: 'Classic Ball', trail: '#f97316', glow: 'shadow-orange-500', sound: 'bounce', primary: 0xe65100, accent: 0x000000 },
  neon: { name: 'Neon Ball', trail: '#06b6d4', glow: 'shadow-cyan-400', sound: 'click', primary: 0x00e5ff, accent: 0xffffff },
  galaxy: { name: 'Galaxy Ball', trail: '#8b5cf6', glow: 'shadow-purple-500', sound: 'score', primary: 0x4a148c, accent: 0xea80fc },
  fire: { name: 'Fire Ball', trail: '#ef4444', glow: 'shadow-red-500', sound: 'impact', primary: 0xff3d00, accent: 0xffea00 },
  ice: { name: 'Ice Ball', trail: '#3b82f6', glow: 'shadow-blue-400', sound: 'click', primary: 0x00b0ff, accent: 0xe1f5fe },
  golden: { name: 'Golden Ball', trail: '#eab308', glow: 'shadow-yellow-400', sound: 'score', primary: 0xffd600, accent: 0xffffff },
}

const CANVAS_WIDTH = 1920
const CANVAS_HEIGHT = 1080
const BALL_RADIUS = 35
const HOOP_WIDTH = 140
const RIM_RADIUS = 5

const BasketballShoot = ({ onBack }: BasketballShootProps) => {
  const { user, updateStats, addCoins } = useGameStore()

  // --- CORE GAME STATE ---
  const [playState, setPlayState] = useState<PlayState>('idle')
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [maxCombo, setMaxCombo] = useState(0)
  const [perfectSwishes, setPerfectSwishes] = useState(0)
  const [timeLeft, setTimeLeft] = useState(60)
  const [activeBall] = useState<BallSkin>('classic')
  const [feedback, setFeedback] = useState<{ text: string, color: string } | null>(null)

  // --- REFS ---
  const pixiContainerRef = useRef<HTMLDivElement>(null)
  const appRef = useRef<PIXI.Application | null>(null)
  const engineRef = useRef<Matter.Engine | null>(null)
  const ballBodyRef = useRef<Matter.Body | null>(null)
  const worldRef = useRef<PIXI.Container | null>(null)
  const ballSpriteRef = useRef<PIXI.Graphics | null>(null)
  const trajectoryRef = useRef<PIXI.Graphics | null>(null)

  const hoopsRef = useRef<{
    sensor: Matter.Body,
    leftRim: Matter.Body,
    rightRim: Matter.Body,
    board: Matter.Body,
    container: PIXI.Container,
    scored: boolean,
    type: string,
    startX: number,
    phase: number
  }[]>([])

  const currentHoopIndex = useRef(0)
  const cameraY = useRef(0)
  const dragStartRef = useRef<{ x: number, y: number } | null>(null)
  const dragCurrentRef = useRef<{ x: number, y: number } | null>(null)
  const didHitRimRef = useRef(false)

  const isFocusMode = playState === 'aiming' || playState === 'flight'

  // --- SPAWNING LOGIC ---
  const spawnBall = (x: number, y: number) => {
    if (!engineRef.current || !worldRef.current) return

    if (ballBodyRef.current) Matter.World.remove(engineRef.current.world, ballBodyRef.current)
    if (ballSpriteRef.current) ballSpriteRef.current.destroy()

    const ball = Matter.Bodies.circle(x, y, BALL_RADIUS, {
      restitution: 0.85, friction: 0.002, density: 0.001, label: 'ball', isStatic: true
    })
    Matter.World.add(engineRef.current.world, ball)
    ballBodyRef.current = ball

    const skin = BALLS[activeBall]
    const sprite = new PIXI.Graphics()
    sprite.circle(0, 0, BALL_RADIUS).fill({ color: skin.primary })
    sprite.circle(-10, -10, BALL_RADIUS / 2).fill({ color: 0xffffff, alpha: 0.2 })
    sprite.beginPath().moveTo(-BALL_RADIUS, 0).lineTo(BALL_RADIUS, 0).stroke({ color: 0, width: 2 })
    sprite.arc(0, 0, BALL_RADIUS, -0.5, 0.5).stroke({ color: 0, width: 2 })
    sprite.arc(0, 0, BALL_RADIUS, Math.PI - 0.5, Math.PI + 0.5).stroke({ color: 0, width: 2 })

    worldRef.current.addChild(sprite)
    ballSpriteRef.current = sprite
  }

  const spawnHoop = (x: number, y: number, type: string = 'static') => {
    if (!engineRef.current || !worldRef.current) return

    const hoopGroup = new PIXI.Container()
    hoopGroup.position.set(x, y)

    const backboard = new PIXI.Graphics()
    backboard.rect(-150, -200, 300, 200).stroke({ color: 0xffffff, alpha: 0.2, width: 10 }).fill({ color: 0xffffff, alpha: 0.05 })
    backboard.rect(-50, -100, 100, 70).stroke({ color: 0xffffff, alpha: 0.1, width: 4 })
    hoopGroup.addChild(backboard)

    const rim = new PIXI.Graphics()
    rim.ellipse(0, -20, HOOP_WIDTH / 2, 10).stroke({ color: 0xf4511e, width: 8 })
    hoopGroup.addChild(rim)

    const sensor = Matter.Bodies.rectangle(x, y + 10, HOOP_WIDTH - 20, 10, { isStatic: true, isSensor: true, label: 'goal' })
    const leftRim = Matter.Bodies.circle(x - HOOP_WIDTH/2, y - 20, RIM_RADIUS, { isStatic: true, label: 'rim' })
    const rightRim = Matter.Bodies.circle(x + HOOP_WIDTH/2, y - 20, RIM_RADIUS, { isStatic: true, label: 'rim' })
    const board = Matter.Bodies.rectangle(x, y - 100, 300, 200, { isStatic: true, label: 'board' })

    Matter.World.add(engineRef.current.world, [sensor, leftRim, rightRim, board])
    worldRef.current.addChild(hoopGroup)
    hoopsRef.current.push({ sensor, leftRim, rightRim, board, container: hoopGroup, scored: false, type, startX: x, phase: Math.random() * 10 })
  }

  const drawTrajectory = () => {
    if (!dragStartRef.current || !dragCurrentRef.current || !trajectoryRef.current || !ballBodyRef.current) return
    const g = trajectoryRef.current
    g.clear()

    const dx = (dragStartRef.current.x - dragCurrentRef.current.x) * 0.16
    const dy = (dragStartRef.current.y - dragCurrentRef.current.y) * 0.16

    let tx = ballBodyRef.current.position.x
    let ty = ballBodyRef.current.position.y
    let vx = dx, vy = dy
    const grav = 1.3

    for(let i=0; i<35; i++) {
        g.circle(tx, ty - cameraY.current, 6 * (1 - i/35)).fill({ color: 0x3a8dff, alpha: 0.6 })
        tx += vx; ty += vy; vy += grav
    }
  }

  const triggerFeedback = (text: string, color: string) => {
    setFeedback({ text, color })
    setTimeout(() => setFeedback(null), 1500)
  }

  const handleScore = (hoop: any) => {
    hoop.scored = true
    currentHoopIndex.current++

    const isPerfect = !didHitRimRef.current
    const bonus = isPerfect ? 200 : 100
    const mult = Math.min(5, combo + 1)

    setScore(s => s + bonus * mult)
    setCombo(c => {
        const next = c + 1
        if(next > maxCombo) setMaxCombo(next)
        return next
    })

    audioManager.playSfx('score')
    if (isPerfect) {
      setPerfectSwishes(p => p + 1)
      triggerFeedback('PERFECT SWISH! 💎', 'text-yellow-400')
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.4 } })
    } else {
      triggerFeedback('NICE SHOT!', 'text-blue-400')
    }

    const nextType = currentHoopIndex.current > 3 ? 'horizontal' : 'static'
    const nextX = 400 + Math.random() * (CANVAS_WIDTH - 800)
    const nextY = hoop.container.y - 600 - Math.random() * 200
    spawnHoop(nextX, nextY, nextType)

    setPlayState('idle')
    if (ballBodyRef.current) {
        Matter.Body.setStatic(ballBodyRef.current, true)
        Matter.Body.setPosition(ballBodyRef.current, { x: hoop.container.x, y: hoop.container.y + 10 })
        Matter.Body.setVelocity(ballBodyRef.current, { x: 0, y: 0 })
        Matter.Body.setAngle(ballBodyRef.current, 0)
    }
    didHitRimRef.current = false
  }

  const update = (dt: number) => {
    if (!ballBodyRef.current || !ballSpriteRef.current || !engineRef.current) return

    const ball = ballBodyRef.current
    ballSpriteRef.current.position.set(ball.position.x, ball.position.y)
    ballSpriteRef.current.rotation = ball.angle

    if (playState === 'aiming') drawTrajectory()
    else trajectoryRef.current?.clear()

    hoopsRef.current.forEach((hoop) => {
        if(hoop.type === 'horizontal') {
            hoop.phase += dt * 0.002
            const newX = hoop.startX + Math.sin(hoop.phase) * 300
            hoop.container.x = newX
            Matter.Body.setPosition(hoop.sensor, { x: newX, y: hoop.container.y + 10 })
            Matter.Body.setPosition(hoop.leftRim, { x: newX - HOOP_WIDTH/2, y: hoop.container.y - 20 })
            Matter.Body.setPosition(hoop.rightRim, { x: newX + HOOP_WIDTH/2, y: hoop.container.y - 20 })
            Matter.Body.setPosition(hoop.board, { x: newX, y: hoop.container.y - 100 })
        }
    })

    const targetHoop = hoopsRef.current[currentHoopIndex.current + 1]
    if (targetHoop && !targetHoop.scored && playState === 'flight') {
        const dist = Matter.Vector.magnitude(Matter.Vector.sub(ball.position, targetHoop.sensor.position))
        if (dist < 45 && ball.velocity.y > 0) {
            handleScore(targetHoop)
        }
    }

    if (ball.position.y > cameraY.current + CANVAS_HEIGHT + 200 && playState === 'flight') {
        setPlayState('result')
    }

    let goalY = 0
    if (playState === 'flight') goalY = ball.position.y - CANVAS_HEIGHT * 0.6
    else goalY = hoopsRef.current[currentHoopIndex.current].container.y - CANVAS_HEIGHT * 0.75

    cameraY.current += (goalY - cameraY.current) * 0.08
    if (worldRef.current) worldRef.current.y = -cameraY.current
  }

  // --- INITIALIZATION ---
  useEffect(() => {
    const init = async () => {
      const app = new PIXI.Application()
      await app.init({
        width: CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
        backgroundAlpha: 0,
        antialias: true,
        resolution: window.devicePixelRatio || 1
      })
      appRef.current = app
      pixiContainerRef.current?.appendChild(app.canvas)

      const engine = Matter.Engine.create()
      engine.gravity.y = 1.3
      engineRef.current = engine

      const world = new PIXI.Container()
      worldRef.current = world
      app.stage.addChild(world)

      const trajectory = new PIXI.Graphics()
      trajectoryRef.current = trajectory
      app.stage.addChild(trajectory)

      spawnHoop(CANVAS_WIDTH / 2, CANVAS_HEIGHT - 300, 'static')
      spawnHoop(CANVAS_WIDTH / 2 + 300, CANVAS_HEIGHT / 2, 'static')
      spawnHoop(CANVAS_WIDTH / 2 - 200, CANVAS_HEIGHT / 2 - 600, 'static')

      const firstHoop = hoopsRef.current[0]
      spawnBall(firstHoop.sensor.position.x, firstHoop.sensor.position.y)
      firstHoop.scored = true

      Matter.Events.on(engine, 'collisionStart', (event) => {
        event.pairs.forEach(pair => {
            if(pair.bodyA.label === 'rim' || pair.bodyB.label === 'rim' || pair.bodyA.label === 'board' || pair.bodyB.label === 'board') {
                didHitRimRef.current = true
                audioManager.playSfx('click')
            }
        })
      })

      app.ticker.add((ticker) => {
        Matter.Engine.update(engine, ticker.deltaMS)
        update(ticker.deltaMS)
      })
    }

    init()
    return () => {
      appRef.current?.destroy(true, { children: true })
      if (engineRef.current) Matter.Engine.clear(engineRef.current)
    }
  }, [])

  // --- INTERACTION ---
  const handleInteraction = (e: any) => {
    if (playState !== 'idle') return
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX
    const y = 'touches' in e ? e.touches[0].clientY : e.clientY
    dragStartRef.current = { x, y }
    dragCurrentRef.current = { x, y }
    setPlayState('aiming')
  }

  const handleMove = (e: any) => {
    if (playState !== 'aiming') return
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX
    const y = 'touches' in e ? e.touches[0].clientY : e.clientY
    dragCurrentRef.current = { x, y }
  }

  const handleRelease = () => {
    if (playState !== 'aiming' || !dragStartRef.current || !dragCurrentRef.current || !ballBodyRef.current) return
    const dx = (dragStartRef.current.x - dragCurrentRef.current.x) * 0.16
    const dy = (dragStartRef.current.y - dragCurrentRef.current.y) * 0.16

    Matter.Body.setStatic(ballBodyRef.current, false)
    Matter.Body.setVelocity(ballBodyRef.current, { x: dx, y: dy })
    Matter.Body.setAngularVelocity(ballBodyRef.current, dx * 0.01)

    setPlayState('flight')
    didHitRimRef.current = false
    audioManager.playSfx('click')
  }

  // --- TIMER ---
  useEffect(() => {
    if (timeLeft > 0 && playState !== 'result') {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000)
      return () => clearInterval(timer)
    } else if (timeLeft === 0) {
      setPlayState('result')
      updateStats('basketball', true, score)
      addCoins(Math.floor(score / 10))
    }
  }, [timeLeft, playState, score, updateStats, addCoins])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070E] overflow-hidden select-none">
      <BackgroundManager gameId="basketball" variant={playState === 'result' ? 'win' : 'normal'} />
      <div ref={pixiContainerRef} className="absolute inset-0 z-20" onMouseDown={handleInteraction} onMouseMove={handleMove} onMouseUp={handleRelease} onTouchStart={handleInteraction} onTouchMove={handleMove} onTouchEnd={handleRelease} />

      {/* --- AAA HUD --- */}
      <div className="absolute top-0 left-0 right-0 z-50 flex justify-between items-start px-12 py-10 pointer-events-none">
         <motion.div animate={{ opacity: isFocusMode ? 0.2 : 1, x: isFocusMode ? -20 : 0 }} className="glass-card p-6 rounded-[2.5rem] border-2 border-white/10 flex items-center gap-6 pointer-events-auto shadow-2xl">
            <div className="relative w-16 h-16 rounded-2xl border-2 border-blue-500 p-0.5 shadow-lg overflow-hidden">
               <img src={user?.avatar} className="w-full h-full object-cover" alt="avatar" />
               <div className="absolute -bottom-2 -right-2 bg-blue-600 px-3 py-1 rounded-lg text-[10px] font-black italic border-2 border-[#05070E]">LV. {user?.level || 42}</div>
            </div>
            <div className="flex flex-col gap-2">
               <span className="text-lg font-black italic tracking-tighter uppercase leading-none">{user?.name || "HandPicks Pro"}</span>
               <div className="w-32 h-1.5 bg-white/10 rounded-full overflow-hidden border border-white/5"><div className="h-full bg-blue-500" style={{ width: '68%' }} /></div>
            </div>
            <LuShield className="text-blue-500 text-2xl ml-2" />
         </motion.div>

         <motion.div layout className="glass-card px-12 py-6 rounded-[3rem] border-2 border-white/10 flex items-center gap-12 pointer-events-auto shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />
            <div className="flex flex-col items-center">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Score</span>
               <motion.span key={score} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="text-6xl font-black italic text-white">{score.toLocaleString()}</motion.span>
            </div>
            <div className="w-px h-16 bg-white/10" />
            <div className="flex flex-col items-center">
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Clock</span>
               <div className="text-4xl font-black italic text-white">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</div>
            </div>
            {combo > 0 && (
              <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="absolute right-0 top-0 bottom-0 bg-orange-600/20 px-6 flex flex-col justify-center items-center border-l-2 border-orange-500/30">
                <span className="text-[8px] font-black uppercase text-orange-400">Combo</span>
                <span className="text-2xl font-black italic text-white">x{combo}</span>
              </motion.div>
            )}
         </motion.div>

         <motion.div animate={{ opacity: isFocusMode ? 0.2 : 1, x: isFocusMode ? 20 : 0 }} className="glass-card p-4 rounded-[2.5rem] border-2 border-white/10 flex items-center gap-6 pointer-events-auto shadow-2xl">
            <div className="flex flex-col gap-3">
               <div className="flex items-center gap-3 bg-black/40 px-5 py-2 rounded-full border border-white/5 shadow-xl">
                  <FaCoins className="text-yellow-500" />
                  <span className="text-sm font-black italic text-yellow-500">12,450</span>
                  <LuPlus className="text-[10px] text-white/20 ml-2" />
               </div>
               <div className="flex items-center gap-3 bg-black/40 px-5 py-2 rounded-full border border-white/5 shadow-xl">
                  <FaGem className="text-cyan-400" />
                  <span className="text-sm font-black italic text-cyan-400">1,250</span>
                  <LuPlus className="text-[10px] text-white/20 ml-2" />
               </div>
            </div>
            <div className="flex gap-3">
               <HeaderBtn icon={<LuPause />} />
               <HeaderBtn icon={<LuSettings2 />} />
            </div>
         </motion.div>
      </div>

      <AnimatePresence>
        {!isFocusMode && (
          <>
            <motion.aside initial={{ x: -300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -300, opacity: 0 }} className="absolute left-12 top-1/2 -translate-y-1/2 z-40 w-80 space-y-8">
               <PanelCard title="Daily Missions" icon={<LuActivity className="text-blue-500" />}>
                  <div className="space-y-4">
                     <MissionItem label="Perfect Swishes" current={perfectSwishes} total={25} reward={500} />
                  </div>
               </PanelCard>
            </motion.aside>
            <motion.aside initial={{ x: 300, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 300, opacity: 0 }} className="absolute right-12 top-1/2 -translate-y-1/2 z-40 w-80 space-y-8">
               <PanelCard title="Leaderboard" icon={<LuTrophy className="text-gold-500" />}>
                  <div className="space-y-3">
                     <RankItem rank={1} name="SlamDunk King" score="28,560" />
                     <RankItem rank={32} name={user?.name || "You"} score={score.toLocaleString()} isUser />
                  </div>
               </PanelCard>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {feedback && (
          <motion.div initial={{ y: 0, opacity: 0, scale: 0.5 }} animate={{ y: -150, opacity: 1, scale: 1.5 }} exit={{ opacity: 0 }} className={`absolute top-[40%] z-50 font-black italic text-6xl uppercase tracking-tighter drop-shadow-glow ${feedback.color}`}>{feedback.text}</motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isFocusMode && (
          <motion.footer initial={{ y: 200, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 200, opacity: 0 }} className="absolute bottom-10 left-0 right-0 z-50 px-12 flex justify-between items-center pointer-events-none">
             <div className="flex gap-4 pointer-events-auto">
                <BottomWidget label="Ball Skin" value="Classic NBA" icon={<div className="w-10 h-10 rounded-full bg-orange-600" />} />
             </div>
             <div className="flex items-center gap-10 pointer-events-auto">
                <div className="flex gap-4">
                   <PowerUpSlot icon={<LuFlame />} count={5} active />
                   <PowerUpSlot icon={<LuTarget />} count={3} />
                   <PowerUpSlot icon={<LuTimer />} count={4} />
                </div>
                <div className="w-px h-12 bg-white/10" />
                <div className="flex gap-4">
                   <DockBtn icon={<LuRotateCcw />} label="Restart" onClick={() => window.location.reload()} />
                   <DockBtn icon={<FaHome />} label="Home" onClick={onBack} />
                </div>
             </div>
          </motion.footer>
        )}
      </AnimatePresence>

      {playState === 'result' && (
        <ResultScreen
          winner={{ name: user?.name || "Gowtham", avatar: user?.avatar, isUser: true }}
          title="MATCH ENDED"
          stats={[
            { label: 'ARENA SCORE', value: score.toLocaleString(), icon: <FaAward /> },
            { label: 'BEST COMBO', value: `x${maxCombo}`, icon: <FaFire /> },
            { label: 'EFFICIENCY', value: '88%', icon: <FaChartLine /> }
          ]}
          xpEarned={score / 10} coinsEarned={score / 20} currentXp={user?.xp || 840} level={user?.level || 42}
          onPlayAgain={() => window.location.reload()} onHome={onBack}
        />
      )}
    </div>
  )
}

const HeaderBtn = ({ icon }: any) => (
  <button className="w-14 h-14 rounded-2xl glass-card border border-white/10 flex items-center justify-center text-2xl text-slate-400 hover:text-white transition-all hover:bg-white/5 active:scale-90">{icon}</button>
)

const PanelCard = ({ title, icon, children }: any) => (
  <div className="glass-card rounded-[3rem] border-2 border-white/5 p-10 shadow-2xl bg-black/40 backdrop-blur-3xl overflow-hidden relative">
     <div className="flex items-center gap-4 mb-8">
        <span className="text-2xl">{icon}</span>
        <h3 className="text-xl font-black italic uppercase tracking-widest">{title}</h3>
     </div>
     {children}
  </div>
)

const MissionItem = ({ label, current, total, reward }: any) => (
  <div className="flex flex-col gap-3 group">
     <div className="flex justify-between items-end">
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest group-hover:text-white transition-colors">{label}</span>
        <div className="flex items-center gap-1"><FaCoins className="text-yellow-500 text-[10px]" /><span className="text-xs font-black text-white">{reward}</span></div>
     </div>
     <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden border border-white/5 shadow-inner">
        <div className="h-full bg-blue-600" style={{ width: `${(current/total)*100}%` }} />
     </div>
  </div>
)

const RankItem = ({ rank, name, score, isUser = false }: any) => (
  <div className={`flex items-center justify-between p-4 rounded-2xl transition-all ${isUser ? 'bg-blue-600/20 border border-blue-500/30' : 'hover:bg-white/5 border border-transparent'}`}>
     <div className="flex items-center gap-4">
        <span className={`w-6 text-center font-black italic text-lg ${rank <= 3 ? 'text-gold-500' : 'text-slate-500'}`}>{rank}</span>
        <span className={`font-bold uppercase tracking-widest text-xs ${isUser ? 'text-white' : 'text-slate-400'}`}>{name}</span>
     </div>
     <span className="font-black italic text-sm text-blue-400">{score}</span>
  </div>
)

const BottomWidget = ({ label, value, icon }: any) => (
  <div className="glass-card p-4 pr-10 rounded-3xl border border-white/10 bg-black/40 flex items-center gap-5">
     <div className="p-1 rounded-xl bg-white/5 border border-white/10">{icon}</div>
     <div className="flex flex-col"><span className="text-[8px] font-black uppercase text-slate-600 tracking-widest leading-none">{label}</span><span className="text-sm font-black italic text-white uppercase tracking-tighter mt-1">{value}</span></div>
  </div>
)

const PowerUpSlot = ({ icon, count, active = false }: any) => (
  <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center text-2xl relative cursor-pointer transition-all ${active ? 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-[0_0_20px_#3A8DFF33]' : 'bg-white/5 border-white/10 text-slate-500 hover:border-white/30'}`}>
     {icon}
     <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-[#05070E] rounded-lg border border-white/10 flex items-center justify-center text-[10px] font-black text-blue-400">{count}</div>
  </div>
)

const DockBtn = ({ icon, label, onClick }: any) => (
  <button onClick={onClick} className="flex flex-col items-center gap-1 group">
     <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl text-slate-400 group-hover:bg-white/10 group-hover:text-white transition-all active:scale-90 shadow-xl">{icon}</div>
     <span className="text-[8px] font-black uppercase tracking-widest text-slate-600 group-hover:text-slate-400">{label}</span>
  </button>
)

export default BasketballShoot
