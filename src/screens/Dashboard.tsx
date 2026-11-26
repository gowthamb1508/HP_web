import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuLayoutDashboard, LuGamepad2, LuTrendingUp, LuUsers, LuShield, LuStore,
   LuTrophy, LuSettings, LuBell, LuMessageSquare,
   LuZap, LuHistory, LuStar, LuChevronRight, LuX, LuRotateCcw, LuPlus,
   LuVolume2, LuUser, LuTarget, LuPackage, LuGift, LuTimer
} from 'react-icons/lu'
import { FaCoins, FaGem, FaDiscord } from 'react-icons/fa'
import { useGameStore } from '../services/store'
import { audioManager } from '../services/audio'
import BackgroundManager from '../components/backgrounds/BackgroundManager'
import PremiumButton from '../components/game/PremiumButton'
import ArenaAssistant from '../components/chat/ArenaAssistant'

// Modals
import DailyLogin from '../components/modals/DailyLogin'
import LuckySpin from '../components/modals/LuckySpin'
import GameSelection from './GameSelection'

interface DashboardProps {
  onStartGame: () => void
  onShowStats: () => void
  onShowAchievements: () => void
  onShowSettings: () => void
  onSelectGame: (gameId: string) => void
  onNavigate: (screen: string) => void
}

type TabType = 'home' | 'games' | 'leaderboard' | 'friends' | 'clan' | 'store' | 'achievements' | 'settings' | 'support' | 'inventory' | 'tournament' | 'season-pass' | 'quests'

const Dashboard = ({ onShowStats, onShowAchievements, onShowSettings, onSelectGame, onNavigate }: DashboardProps) => {
   const { user } = useGameStore()
  const [activeTab, setActiveTab] = useState<TabType>('home')
   const [isSidebarCollapsed] = useState(false)
  const [heroIndex, setHeroRotation] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showDailyLogin, setShowDailyLogin] = useState(false)
  const [showLuckySpin, setShowLuckySpin] = useState(false)

  // --- MOCK DATA ---
  const HERO_BANNERS = useMemo(() => [
    { title: 'Cyber Arena', subtitle: 'Season 4 LIVE', color: 'blue', desc: 'Climb the ranks in the global arena and earn exclusive rewards.', cta: 'VIEW PASS', action: () => onNavigate('season-pass') },
    { title: 'Pro Tournament', subtitle: 'World Series', color: 'gold', desc: 'Register now for the Elite Basketball Championship.', cta: 'REGISTER', action: () => onNavigate('tournament') },
    { title: 'Neural Quests', subtitle: 'Daily Deployment', color: 'purple', desc: 'Complete arena protocols and secure massive XP gains.', cta: 'VIEW QUESTS', action: () => onNavigate('quests') },
  ], [])

  const GAMES = useMemo(() => [
    { id: 'cricket', name: 'Hand Cricket', emoji: '🏏', players: '1.2k', difficulty: 'Medium', new: false, color: 'from-blue-600 to-blue-900' },
    { id: 'rps', name: 'Rock Paper Scissors', emoji: '✊', players: '850', difficulty: 'Easy', new: false, color: 'from-purple-600 to-purple-900' },
    { id: 'duel', name: 'Thumb Fight', emoji: '👍', players: '430', difficulty: 'Hard', new: true, color: 'from-red-600 to-red-900' },
    { id: 'basketball', name: 'Basketball', emoji: '🏀', players: '620', difficulty: 'Easy', new: false, color: 'from-orange-600 to-orange-900' },
  ], [])

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroRotation(prev => (prev + 1) % HERO_BANNERS.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [HERO_BANNERS.length])

  const handleTabChange = useCallback((tab: TabType) => {
    audioManager.playSfx('click')

    // Direct navigation for ecosystem screens
    const ecosystemScreens = ['clan', 'inventory', 'tournament', 'season-pass', 'quests'];
    if (ecosystemScreens.includes(tab)) {
       onNavigate(tab);
       return;
    }

   // External screens legacy support
   if (tab === 'achievements') return onShowAchievements()
   if (tab === 'leaderboard') return onShowStats()
   if (tab === 'settings') return onShowSettings()

   setActiveTab(tab)
  }, [onShowAchievements, onShowStats, onShowSettings, onNavigate])

  return (
   <motion.div exit={{ opacity: 0 }} className="w-full h-full bg-[#0A0A0F] text-white flex flex-col md:flex-row overflow-hidden font-sans">
      <BackgroundManager gameId="home" variant="normal" />

      {/* --- SIDEBAR --- */}
      <aside className={`hidden md:flex flex-col border-r border-cyan-400/10 bg-[#0A0A0F]/75 backdrop-blur-2xl transition-all duration-500 z-50 ${isSidebarCollapsed ? 'w-24' : 'w-72'}`}>
        <div className="p-8 flex items-center gap-4 h-24 border-b border-white/5">
           <div className="w-10 h-10 bg-cyan-400 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(0,229,255,0.4)] border-t border-white/20">
              <span className="font-black italic text-xl tracking-tighter text-white">HP</span>
           </div>
           {!isSidebarCollapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-black text-2xl italic tracking-tighter uppercase text-white">HandPicks</motion.span>}
        </div>

        <nav className="flex-1 py-8 px-4 flex flex-col gap-2 overflow-y-auto custom-scrollbar">
           <SidebarItem icon={<LuLayoutDashboard />} label="Home" active={activeTab === 'home'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('home')} />
           <SidebarItem icon={<LuGamepad2 />} label="Arena" active={activeTab === 'games'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('games')} />
           <SidebarItem icon={<LuShield />} label="Clan HQ" active={activeTab === 'clan'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('clan')} />
           <SidebarItem icon={<LuTrophy />} label="Tournaments" active={activeTab === 'tournament'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('tournament')} />
           <SidebarItem icon={<LuStar />} label="Quests" active={activeTab === 'quests'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('quests')} />
           <SidebarItem icon={<LuPackage />} label="Inventory" active={activeTab === 'inventory'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('inventory')} />
           <SidebarItem icon={<LuStore />} label="Emporium" active={activeTab === 'store'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('store')} />

           <div className="mt-8 pt-8 border-t border-white/5 flex flex-col gap-2">
              <SidebarItem icon={<LuTrendingUp />} label="Standings" active={activeTab === 'leaderboard'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('leaderboard')} />
              <SidebarItem icon={<LuUsers />} label="Social" active={activeTab === 'friends'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('friends')} />
           </div>

           <div className="mt-auto pt-8 border-t border-white/5 flex flex-col gap-2">
              <SidebarItem icon={<LuSettings />} label="Terminal" active={activeTab === 'settings'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('settings')} />
           </div>
        </nav>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 h-full overflow-y-auto relative z-10 custom-scrollbar pb-32 md:pb-12">
      <header className="sticky top-0 z-40 w-full px-12 py-6 flex items-center justify-between backdrop-blur-xl bg-[#0A0A0F]/60 border-b border-cyan-400/10 shadow-2xl">
           <div className="flex items-center gap-10">
              <div className="flex items-center gap-4 cursor-pointer group" onClick={() => handleTabChange('settings')}>
                 <div className="relative">
                    <div className="w-14 h-14 rounded-2xl border-2 border-white/10 p-0.5 shadow-2xl overflow-hidden group-hover:border-[#3A8DFF]/50 transition-colors">
                       <img src={user?.avatar} alt="Avatar" className="w-full h-full object-cover rounded-xl" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#3A8DFF] rounded-lg flex items-center justify-center text-[8px] font-black border-2 border-[#05070E] shadow-lg">
                       {user?.level || 42}
                    </div>
                 </div>
                 <div className="hidden sm:flex flex-col">
                    <h1 className="text-lg font-black italic tracking-tighter uppercase leading-none group-hover:text-blue-400 transition-colors">{user?.name || 'Gowtham'}</h1>
                    <div className="flex items-center gap-2 mt-1">
                       <span className="text-[9px] font-black text-blue-500 uppercase tracking-widest">ELITE TIER III</span>
                    </div>
                 </div>
              </div>
           </div>

           <div className="flex items-center gap-6">
              <ResourcePill icon={<FaCoins className="text-yellow-500" />} value={user?.stats?.coins || 1450} color="yellow" onClick={() => handleTabChange('store')} />
              <ResourcePill icon={<FaGem className="text-cyan-400" />} value={user?.diamonds || 1250} color="cyan" onClick={() => handleTabChange('store')} />
              <div className="w-px h-8 bg-white/10 mx-2" />
              <HeaderActionIcon icon={<LuBell />} badge={3} onClick={() => setShowNotifications(!showNotifications)} />
           </div>
        </header>

        {activeTab === 'home' && (
           <motion.div key="home" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="px-12 mt-8 w-full max-w-[140rem] mx-auto flex flex-col gap-12 pb-20">
              {/* Cinematic Hero */}
              <section className="relative h-[40rem] rounded-[4rem] overflow-hidden group border-2 border-white/5 shadow-2xl">
                 <AnimatePresence mode="wait">
                    <motion.div key={heroIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }} className="absolute inset-0">
                       <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent z-10" />
                       <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center group-hover:scale-105 transition-transform duration-[10s]" />
                       <div className="relative h-full z-20 flex flex-col justify-center px-20 max-w-4xl gap-8">
                          <div className="flex items-center gap-4">
                             <span className="bg-[#3A8DFF]/20 border border-[#3A8DFF]/40 px-4 py-1.5 rounded-lg text-[10px] font-black text-[#3A8DFF] tracking-[0.3em] uppercase">{HERO_BANNERS[heroIndex].subtitle}</span>
                             <span className="flex items-center gap-2 text-[10px] font-black text-yellow-500 uppercase tracking-widest"><LuZap size={14} /> 2X XP ACTIVE</span>
                          </div>
                          <h2 className="text-[10rem] font-black italic tracking-tighter uppercase leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">{HERO_BANNERS[heroIndex].title}</h2>
                          <p className="text-xl text-slate-300 font-medium max-w-xl opacity-80">{HERO_BANNERS[heroIndex].desc}</p>
                          <div className="flex items-center gap-6 mt-4">
                             <PremiumButton label={HERO_BANNERS[heroIndex].cta} onClick={HERO_BANNERS[heroIndex].action} color="blue" size="xl" className="px-16 h-20 shadow-2xl !rounded-[2rem]" />
                          </div>
                       </div>
                    </motion.div>
                 </AnimatePresence>
                 <div className="absolute bottom-12 left-20 z-20 flex gap-3">
                    {HERO_BANNERS.map((_, i) => <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${heroIndex === i ? 'w-12 bg-[#3A8DFF]' : 'w-4 bg-white/20'}`} />)}
                 </div>
              </section>

              {/* Quick Actions */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                 <ActionCard icon={<LuGift />} label="Daily Login" badge="READY" color="yellow" onClick={() => setShowDailyLogin(true)} />
                 <ActionCard icon={<LuRotateCcw />} label="Lucky Spin" badge="FREE" color="blue" onClick={() => setShowLuckySpin(true)} />
                 <ActionCard icon={<LuTrophy />} label="Tournament" badge="OPEN" color="purple" onClick={() => onNavigate('tournament')} />
                 <ActionCard icon={<LuTarget />} label="Quests" badge="68%" color="red" onClick={() => onNavigate('quests')} />
              </section>

              {/* Arena Showcase */}
              <section>
                 <div className="flex items-center justify-between mb-8 px-4 border-l-4 border-blue-500 pl-8">
                    <h3 className="text-4xl font-black italic tracking-tighter uppercase">Arena <span className="text-[#3A8DFF]">Library</span></h3>
                    <button onClick={() => handleTabChange('games')} className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-all">SEE ALL PROTOCOLS</button>
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {GAMES.map((game, i) => <GameCard key={game.id} game={game} index={i} onClick={() => onSelectGame(game.id)} />)}
                 </div>
              </section>
           </motion.div>
        )}

        {activeTab === 'games' && (
           <GameSelection embedded onBack={() => setActiveTab('home')} onSelectGame={onSelectGame} />
        )}
        {activeTab === 'store' && <StoreContent onNavigate={onNavigate} />}
        {activeTab === 'friends' && <FriendsContent />}
      </main>

      {/* --- FOOTER STATUS BAR --- */}
      <footer className="fixed bottom-0 left-0 right-0 h-14 bg-black/90 backdrop-blur-3xl border-t border-white/5 px-12 flex items-center justify-between z-[60]">
         <div className="flex items-center gap-10">
            <div className="flex items-center gap-3">
               <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_#22c55e]" />
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Hub Sync: Verified</span>
            </div>
            <div className="flex gap-6">
               <StatusItem label="LATENCY" value="12ms" color="blue" />
               <StatusItem label="FPS" value="120" color="green" />
            </div>
         </div>
         <div className="flex items-center gap-12">
            <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] italic">HP-Ecosystem v4.0.0</span>
            <div className="flex gap-8">
               <LuHistory className="text-slate-600 hover:text-blue-500 transition-colors cursor-pointer" />
               <LuVolume2 className="text-slate-600 hover:text-blue-500 transition-colors cursor-pointer" />
            </div>
         </div>
      </footer>

      {/* --- OVERLAYS & MODALS --- */}
      <AnimatePresence>
         {showNotifications && (
            <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} className="fixed top-0 right-0 w-[450px] h-full bg-[#05070E]/80 backdrop-blur-3xl border-l border-white/10 z-[100] p-10 flex flex-col shadow-[-50px_0_100px_rgba(0,0,0,0.8)]">
               <div className="flex justify-between items-center mb-12 border-b border-white/5 pb-8">
                  <h4 className="text-4xl font-black italic tracking-tighter uppercase text-white">Alerts</h4>
                  <button onClick={() => setShowNotifications(false)} className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-red-500 transition-all"><LuX /></button>
               </div>
               <div className="flex-1 overflow-y-auto custom-scrollbar space-y-6">
                  <NotificationItem title="Quest Complete" desc="'Perfect Swish Legend' objective verified." time="2m ago" icon={<LuTarget />} color="blue" />
                  <NotificationItem title="Trade Proposal" desc="HandPicks Pro wants to trade 'Ice Ball'." time="14m ago" icon={<LuPackage />} color="purple" />
                  <NotificationItem title="Season End" desc="Season 04 ends in 24 hours. Claim rewards." time="1h ago" icon={<LuTimer />} color="red" />
               </div>
            </motion.div>
         )}

         {showDailyLogin && <DailyLogin onClose={() => setShowDailyLogin(false)} onClaim={() => {}} />}
         {showLuckySpin && <LuckySpin onClose={() => setShowLuckySpin(false)} onWin={() => {}} />}
      </AnimatePresence>
      <ArenaAssistant />
   </motion.div>
  )
}

// --- SUB COMPONENTS ---

const SidebarItem = ({ icon, label, active, collapsed, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full relative flex items-center gap-5 px-6 py-5 rounded-2xl transition-all duration-300 ${active ? 'bg-blue-600/10 border border-blue-500/20 text-blue-400' : 'text-slate-500 hover:bg-white/5 hover:text-white'}`}
  >
     {active && <motion.div layoutId="nav-line" className="absolute left-[-2px] w-2 h-10 bg-blue-500 rounded-r-full shadow-[0_0_20px_#3b82f6]" />}
     <div className={`text-2xl ${active ? 'scale-110 drop-shadow-[0_0_10px_currentColor]' : ''}`}>{icon}</div>
     {!collapsed && <span className="font-black italic text-[11px] uppercase tracking-widest">{label}</span>}
  </button>
)

const ResourcePill = ({ icon, value, color, onClick }: any) => (
  <div onClick={onClick} className="glass-card px-6 py-2.5 rounded-2xl border border-white/10 flex items-center gap-4 hover:bg-white/5 transition-all cursor-pointer group active:scale-95 shadow-xl">
    <div className="text-xl transition-transform group-hover:rotate-12">{icon}</div>
    <span className={`text-base font-black italic tracking-tighter ${color === 'yellow' ? 'text-yellow-500' : 'text-cyan-400'}`}>{value.toLocaleString()}</span>
    <LuPlus size={10} className="text-white/20 group-hover:text-blue-500 transition-colors ml-2" />
  </div>
)

const HeaderActionIcon = ({ icon, badge, onClick }: any) => (
  <button onClick={onClick} className="relative w-12 h-12 rounded-xl glass-card flex items-center justify-center border border-white/10 hover:border-blue-500/30 transition-all group active:scale-90">
     <span className="text-slate-400 group-hover:text-blue-400 transition-colors text-xl">{icon}</span>
     {badge && <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full border-2 border-[#05070E] flex items-center justify-center text-[9px] font-black text-white">{badge}</div>}
  </button>
)

const StatusItem = ({ label, value, color }: any) => (
  <div className="flex items-center gap-3">
     <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
     <span className={`text-[9px] font-black italic uppercase ${color === 'blue' ? 'text-blue-500' : 'text-green-500'}`}>{value}</span>
  </div>
)

const ActionCard = ({ icon, label, badge, color, onClick }: any) => (
  <motion.div
    onClick={onClick}
    whileHover={{ y: -8, scale: 1.02 }}
    className="glass-card p-10 rounded-[3rem] border border-white/5 flex flex-col gap-6 cursor-pointer hover:bg-white/[0.05] transition-all relative overflow-hidden group shadow-2xl"
  >
     <div className="flex justify-between items-start z-10">
        <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-xl transition-transform group-hover:scale-110 ${color === 'yellow' ? 'bg-yellow-500/10 text-yellow-500' : color === 'blue' ? 'bg-blue-600/10 text-blue-500' : color === 'purple' ? 'bg-purple-600/10 text-purple-400' : 'bg-red-600/10 text-red-500'}`}> {icon} </div>
        <span className={`text-[8px] font-black px-4 py-1 rounded-full border border-white/10 backdrop-blur-xl ${color === 'yellow' ? 'text-yellow-500' : 'text-blue-400'}`}>{badge}</span>
     </div>
     <h4 className="text-2xl font-black italic tracking-tighter uppercase leading-none z-10">{label}</h4>
     <div className={`absolute top-0 right-0 w-24 h-24 blur-[60px] opacity-10 ${color === 'blue' ? 'bg-blue-600' : 'bg-yellow-600'}`} />
  </motion.div>
)

const GameCard = ({ game, index, onClick }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    whileHover={{ y: -15 }}
    onClick={onClick}
    className="glass-card h-[30rem] rounded-[3rem] border border-white/5 relative overflow-hidden group cursor-pointer shadow-2xl"
  >
     <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-0 group-hover:opacity-20 transition-all duration-700`} />
     <div className="absolute inset-0 flex flex-col p-10">
        <div className="flex justify-between items-start">
           <div className="flex flex-col gap-1">
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none">Difficulty</span>
              <span className={`text-[10px] font-black uppercase ${game.difficulty === 'Hard' ? 'text-red-500' : 'text-green-500'}`}>{game.difficulty}</span>
           </div>
           {game.new && <div className="bg-blue-600 px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest">NEW</div>}
        </div>
        <div className="flex-1 flex items-center justify-center text-[10rem] drop-shadow-2xl transition-transform duration-700 group-hover:scale-125 group-hover:rotate-6">
           {game.emoji}
        </div>
        <div className="flex justify-between items-end">
           <div className="flex flex-col">
              <h4 className="text-3xl font-black italic tracking-tighter uppercase leading-none group-hover:text-blue-400 transition-colors">{game.name}</h4>
              <span className="text-[10px] font-black text-slate-600 mt-2 uppercase tracking-widest">{game.players} LIVE</span>
           </div>
           <LuChevronRight className="text-white/20 group-hover:text-blue-500 transition-all group-hover:translate-x-2" size={24} />
        </div>
     </div>
  </motion.div>
)

const NotificationItem = ({ title, desc, time, icon, color }: any) => (
  <div className="p-6 rounded-[2.5rem] bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all cursor-pointer flex gap-5 items-start group shadow-xl">
     <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl border border-white/10 ${color === 'blue' ? 'bg-blue-600/10 text-blue-500' : color === 'red' ? 'bg-red-600/10 text-red-500' : 'bg-purple-600/10 text-purple-400'}`}> {icon} </div>
     <div className="flex-1 flex flex-col gap-1">
        <h5 className="text-lg font-black italic uppercase leading-none group-hover:text-blue-400 transition-colors">{title}</h5>
        <p className="text-[11px] text-slate-400 leading-relaxed font-medium">{desc}</p>
        <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest mt-2">{time}</span>
     </div>
  </div>
)

const StoreContent = ({ onNavigate }: { onNavigate: (screen: string) => void }) => {
   const storeItems = [
      { name: 'Neon Trail', detail: 'Victory trail cosmetic', price: '450', color: 'text-blue-400' },
      { name: 'Elite Frame', detail: 'Profile frame cosmetic', price: '800', color: 'text-yellow-400' },
      { name: 'Arena Emote', detail: 'Match celebration', price: '300', color: 'text-purple-400' },
   ]

   return (
      <div className="px-12 py-10 max-w-[100rem] mx-auto space-y-10">
         <div className="border-l-4 border-yellow-500 pl-8">
            <p className="text-[10px] font-black text-yellow-500 uppercase tracking-[0.4em]">HandPicks Emporium</p>
            <h2 className="text-5xl font-black italic tracking-tighter uppercase">Upgrade your loadout</h2>
         </div>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {storeItems.map((item) => (
               <div key={item.name} className="glass-card p-8 rounded-[2rem] border border-white/10 space-y-8">
                  <div className={`w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center ${item.color}`}>
                     <LuGift size={28} />
                  </div>
                  <div>
                     <h3 className="text-2xl font-black italic uppercase tracking-tight">{item.name}</h3>
                     <p className="mt-2 text-xs font-bold uppercase tracking-widest text-slate-500">{item.detail}</p>
                  </div>
                  <button className="w-full rounded-xl border border-white/10 bg-white/5 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-yellow-500 hover:text-black transition-colors">
                     {item.price} coins
                  </button>
               </div>
            ))}
         </div>
         <button onClick={() => onNavigate('inventory')} className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-white transition-colors">
            <LuPackage size={16} /> Manage owned items
         </button>
      </div>
   )
}

const FriendsContent = () => {
   const friends = [
      { name: 'ArenaBoss', status: 'In Basketball Shoot', online: true },
      { name: 'NeuralStriker', status: 'Available for a match', online: true },
      { name: 'HandPicks Pro', status: 'Last seen 14m ago', online: false },
   ]

   return (
      <div className="px-12 py-10 max-w-[100rem] mx-auto space-y-10">
         <div className="border-l-4 border-blue-500 pl-8">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.4em]">Social Hub</p>
            <h2 className="text-5xl font-black italic tracking-tighter uppercase">Your squad</h2>
         </div>
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {friends.map((friend) => (
               <div key={friend.name} className="glass-card p-7 rounded-[2rem] border border-white/10 flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
                     <LuUser size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                     <h3 className="font-black italic uppercase tracking-tight">{friend.name}</h3>
                     <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-widest text-slate-500">{friend.status}</p>
                  </div>
                  <span className={`w-2.5 h-2.5 rounded-full ${friend.online ? 'bg-green-500 shadow-[0_0_12px_#22c55e]' : 'bg-slate-600'}`} />
               </div>
            ))}
         </div>
         <div className="glass-card p-8 rounded-[2rem] border border-white/10 flex items-center gap-5">
            <LuMessageSquare className="text-blue-400" size={24} />
            <div>
               <h3 className="font-black italic uppercase">Community channels</h3>
               <p className="mt-1 text-xs text-slate-500">Join the HandPicks community for match invites and tournament news.</p>
            </div>
            <FaDiscord className="ml-auto text-2xl text-[#5865F2]" />
         </div>
      </div>
   )
}

export default Dashboard
