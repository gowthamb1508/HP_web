import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuLayoutDashboard, LuGamepad2, LuTrendingUp, LuUsers, LuShield, LuStore,
  LuTrophy, LuSettings, LuCircleHelp, LuSearch, LuBell, LuMessageSquare,
  LuZap, LuHistory, LuStar, LuChevronRight, LuX, LuPlay, LuRotateCcw, LuPlus,
  LuVolume2, LuUser, LuTarget, LuCamera, LuActivity, LuSave
} from 'react-icons/lu'
import { FaCoins, FaGem, FaDiscord } from 'react-icons/fa'
import { useGameStore } from '../services/store'
import { audioManager } from '../services/audio'
import BackgroundManager from '../components/backgrounds/BackgroundManager'
import PremiumButton from '../components/game/PremiumButton'
import Slider from '@mui/material/Slider'
import Switch from '@mui/material/Switch'

interface DashboardProps {
  onStartGame: () => void
  onShowStats: () => void
  onShowAchievements: () => void
  onShowSettings: () => void
}

type TabType = 'home' | 'games' | 'leaderboard' | 'friends' | 'clan' | 'store' | 'achievements' | 'settings' | 'support'

const Dashboard = ({ onStartGame, onShowStats, onShowAchievements, onShowSettings }: DashboardProps) => {
  const { user, setCurrentGame, settings, updateSettings, resetProgress } = useGameStore()
  const [activeTab, setActiveTab] = useState<TabType>('home')
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [heroIndex, setHeroRotation] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)

  // --- MOCK DATA ---
  const HERO_BANNERS = useMemo(() => [
    { title: 'Hand Cricket', subtitle: 'Season 4 Championship', color: 'blue', desc: 'Face off in the world series and claim your throne.', cta: 'ENTER ARENA' },
    { title: 'Battle Pass', subtitle: 'Cyber Punk Edition', color: 'purple', desc: 'Unlock 50 levels of exclusive rewards and limited skins.', cta: 'VIEW PASS' },
    { title: 'Clan War', subtitle: 'Territory Battle', color: 'red', desc: 'Join forces with your clan and dominate the leaderboard.', cta: 'JOIN WAR' },
  ], [])

  const GAMES = useMemo(() => [
    { id: 'cricket', name: 'Hand Cricket', emoji: '🏏', players: '1.2k', difficulty: 'Medium', new: false, color: 'from-blue-600 to-blue-900' },
    { id: 'rps', name: 'Rock Paper Scissors', emoji: '✊', players: '850', difficulty: 'Easy', new: false, color: 'from-purple-600 to-purple-900' },
    { id: 'duel', name: 'Thumb Fight', emoji: '👍', players: '430', difficulty: 'Hard', new: true, color: 'from-red-600 to-red-900' },
    { id: 'basketball', name: 'Basketball', emoji: '🏀', players: '620', difficulty: 'Easy', new: false, color: 'from-orange-600 to-orange-900' },
    { id: 'toss', name: 'Paper Toss', emoji: '🗑️', players: '210', difficulty: 'Medium', new: false, color: 'from-slate-600 to-slate-900' },
    { id: 'tictactoe', name: 'Tic Tac Toe', emoji: '❌', players: '1.1k', difficulty: 'Easy', new: false, color: 'from-emerald-600 to-emerald-900' },
    { id: 'fruit', name: 'Fruit Slice', emoji: '🍎', players: '900', difficulty: 'Hard', new: true, color: 'from-green-600 to-green-900' },
  ], [])

  const MISSIONS = [
    { id: 1, title: 'Win 3 Cricket Matches', progress: 1, total: 3, reward: 250 },
    { id: 2, title: 'Play 5 Rounds of RPS', progress: 5, total: 5, reward: 100, completed: true },
    { id: 3, title: 'Score 100 Points in Basketball', progress: 45, total: 100, reward: 500 },
  ]

  const FRIENDS = [
    { name: 'EliteGamer', status: 'online', game: 'Hand Cricket', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elite' },
    { name: 'Pro_Slayer', status: 'online', game: 'In Menu', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Pro' },
    { name: 'NeonKnight', status: 'offline', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Neon' },
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroRotation(prev => (prev + 1) % HERO_BANNERS.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [HERO_BANNERS.length])

  const filteredGames = useMemo(() => {
    return GAMES.filter(g => g.name.toLowerCase().includes(searchQuery.toLowerCase()))
  }, [searchQuery, GAMES])

  const handleTabChange = useCallback((tab: TabType) => {
    audioManager.playSfx('click')
    setActiveTab(tab)

    // External screens
    if (tab === 'achievements') onShowAchievements()
    if (tab === 'leaderboard') onShowStats()
    if (tab === 'games') onStartGame()
    if (tab === 'settings') onShowSettings()
  }, [onShowAchievements, onShowStats, onStartGame, onShowSettings])

  const handleSignOut = () => {
    if (window.confirm('Sign out from Arena?')) {
      resetProgress()
      window.location.reload()
    }
  }

  return (
    <div className="w-full h-full bg-[#05070E] text-white flex flex-col md:flex-row overflow-hidden font-sans">
      <BackgroundManager gameId="home" variant="normal" />

      {/* Sidebar */}
      <aside className={`hidden md:flex flex-col border-r border-white/5 bg-[#05070E]/80 backdrop-blur-2xl transition-all duration-500 z-50 ${isSidebarCollapsed ? 'w-24' : 'w-72'}`}>
        <div className="p-8 flex items-center gap-4 h-24 border-b border-white/5">
           <div className="w-10 h-10 bg-[#3A8DFF] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(58,141,255,0.4)] border-t border-white/20">
              <span className="font-black italic text-xl tracking-tighter">HP</span>
           </div>
           {!isSidebarCollapsed && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-black text-2xl italic tracking-tighter uppercase">HandPicks</motion.span>}
        </div>

        <nav className="flex-1 py-8 px-4 flex flex-col gap-2 overflow-y-auto custom-scrollbar">
           <SidebarItem icon={<LuLayoutDashboard />} label="Home" active={activeTab === 'home'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('home')} />
           <SidebarItem icon={<LuGamepad2 />} label="Games" active={activeTab === 'games'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('games')} />
           <SidebarItem icon={<LuTrendingUp />} label="Leaderboard" active={activeTab === 'leaderboard'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('leaderboard')} />
           <SidebarItem icon={<LuUsers />} label="Friends" active={activeTab === 'friends'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('friends')} />
           <SidebarItem icon={<LuShield />} label="Clan" active={activeTab === 'clan'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('clan')} />
           <SidebarItem icon={<LuStore />} label="Store" active={activeTab === 'store'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('store')} />
           <SidebarItem icon={<LuTrophy />} label="Achievements" active={activeTab === 'achievements'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('achievements')} />

           <div className="mt-auto pt-8 border-t border-white/5 flex flex-col gap-2">
              <SidebarItem icon={<LuSettings />} label="Settings" active={activeTab === 'settings'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('settings')} />
              <SidebarItem icon={<LuCircleHelp />} label="Support" active={activeTab === 'support'} collapsed={isSidebarCollapsed} onClick={() => handleTabChange('support')} />
           </div>
        </nav>

        <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-4 text-slate-500 hover:text-white transition-colors flex justify-center border-t border-white/5">
          {isSidebarCollapsed ? <LuChevronRight /> : <LuX />}
        </button>
      </aside>

      <main className="flex-1 h-full overflow-y-auto relative z-10 custom-scrollbar pb-32 md:pb-12">
        <header className="sticky top-0 z-40 w-full px-6 md:px-12 py-6 flex items-center justify-between backdrop-blur-xl bg-black/40 border-b border-white/5 shadow-2xl">
           <div className="flex items-center gap-6 lg:gap-10">
              <div className="flex items-center gap-4 cursor-pointer group" onClick={() => handleTabChange('settings')}>
                 <div className="relative">
                    <div className="w-14 h-14 rounded-2xl border-2 border-white/10 p-0.5 shadow-2xl bg-gradient-to-br from-white/10 to-transparent overflow-hidden group-hover:border-[#3A8DFF]/50 transition-colors">
                       <img src={user?.avatar} alt="Avatar" className="w-full h-full object-cover rounded-xl" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#3A8DFF] rounded-lg flex items-center justify-center text-[8px] font-black border-2 border-[#05070E] shadow-lg">
                       {user?.level || 42}
                    </div>
                 </div>
                 <div className="hidden sm:flex flex-col">
                    <h1 className="text-lg font-black italic tracking-tighter uppercase leading-none mb-1.5 group-hover:text-blue-400 transition-colors">{user?.name || 'Gowtham'}</h1>
                    <div className="flex items-center gap-3">
                       <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 shadow-inner">
                          <motion.div initial={{ width: 0 }} animate={{ width: '68%' }} className="h-full bg-gradient-to-r from-[#3A8DFF] to-[#7C5CFF]" />
                       </div>
                       <span className="text-[9px] font-black text-[#3A8DFF] uppercase tracking-widest">XP 68%</span>
                    </div>
                 </div>
              </div>
              <div className="hidden lg:flex items-center gap-8 px-8 py-2.5 bg-white/[0.03] rounded-2xl border border-white/10 shadow-lg">
                 <StatPill label="Win Ratio" value="76.2%" color="green" />
                 <div className="w-[1px] h-6 bg-white/10" />
                 <StatPill label="Arena Days" value="156" color="orange" />
                 <div className="w-[1px] h-6 bg-white/10" />
                 <StatPill label="Division" value="Elite League" color="blue" />
              </div>
           </div>

           <div className="flex items-center gap-4 lg:gap-6">
              <div className="relative group hidden xl:block">
                 <LuSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#3A8DFF] transition-colors" />
                 <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="SEARCH ARENA..." className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-6 py-2.5 w-64 text-[10px] font-black tracking-widest outline-none focus:border-[#3A8DFF]/50 focus:bg-white/10 transition-all placeholder:text-slate-600 shadow-xl" />
              </div>
              <div className="flex items-center gap-3">
                 <ResourcePill icon={<FaCoins className="text-yellow-500" />} value={user?.stats?.coins || 1450} color="yellow" />
                 <ResourcePill icon={<FaGem className="text-cyan-400" />} value={user?.diamonds || 1250} color="cyan" />
              </div>
              <div className="flex items-center gap-2">
                <HeaderActionIcon icon={<LuBell />} badge={3} onClick={() => setShowNotifications(!showNotifications)} />
                <HeaderActionIcon icon={<LuMessageSquare />} badge={1} onClick={() => handleTabChange('friends')} />
              </div>
           </div>
        </header>

        <div className="flex-1">
          {activeTab === 'home' && (
            <motion.div key="home" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="px-6 md:px-12 mt-8 w-full max-w-[140rem] mx-auto flex flex-col gap-12">
              <section className="relative h-[25rem] md:h-[35rem] rounded-[2.5rem] overflow-hidden group border-2 border-white/5 shadow-2xl">
                 <AnimatePresence mode="wait">
                    <motion.div key={heroIndex} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }} className="absolute inset-0">
                       <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent z-10" />
                       <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center" />
                       <div className="relative h-full z-20 flex flex-col justify-center px-12 md:px-20 max-w-4xl gap-6">
                          <div className="flex items-center gap-4">
                             <span className="bg-[#3A8DFF]/20 border border-[#3A8DFF]/40 px-4 py-1.5 rounded-lg text-[10px] font-black text-[#3A8DFF] tracking-[0.3em] uppercase">{HERO_BANNERS[heroIndex].subtitle}</span>
                             <span className="flex items-center gap-2 text-[10px] font-black text-yellow-500 uppercase tracking-widest"><LuZap size={14} /> 2X Rewards Active</span>
                          </div>
                          <h2 className="text-6xl md:text-[8rem] font-black italic tracking-tighter uppercase leading-none drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">{HERO_BANNERS[heroIndex].title}</h2>
                          <p className="text-lg md:text-xl text-slate-300 font-medium max-w-xl opacity-80">{HERO_BANNERS[heroIndex].desc}</p>
                          <div className="flex items-center gap-6 mt-4">
                             <PremiumButton label={HERO_BANNERS[heroIndex].cta} onClick={() => setCurrentGame('cricket')} color="blue" size="lg" className="px-12 h-16 shadow-2xl" />
                             <button className="flex items-center gap-4 text-white/50 hover:text-white transition-colors" onClick={() => setCurrentGame('rps')}>
                                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-xl"><LuRotateCcw /></div>
                                <span className="text-[10px] font-black uppercase tracking-widest">Quick Match</span>
                             </button>
                          </div>
                       </div>
                    </motion.div>
                 </AnimatePresence>
                 <div className="absolute bottom-10 right-12 z-20 flex gap-2">
                    {HERO_BANNERS.map((_, i) => <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${heroIndex === i ? 'w-10 bg-[#3A8DFF]' : 'w-3 bg-white/20'}`} />)}
                 </div>
              </section>

              <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                 <ActionCard icon="🎁" label="Daily Rewards" badge="CLAIM" color="yellow" onClick={() => handleTabChange('store')} />
                 <ActionCard icon="⚡" label="Live Events" badge="NEW" color="blue" onClick={() => handleTabChange('games')} />
                 <ActionCard icon="🎫" label="Battle Pass" badge="Lv. 12" color="purple" onClick={() => handleTabChange('store')} />
                 <ActionCard icon="🎯" label="Daily Missions" badge="2/3" color="red" onClick={() => handleTabChange('home')} />
              </section>

              <section>
                 <div className="flex items-center justify-between mb-8 px-4 border-l-4 border-blue-500 pl-6">
                    <h3 className="text-3xl font-black italic tracking-tighter uppercase">Arena <span className="text-[#3A8DFF]">Library</span></h3>
                    <button onClick={() => handleTabChange('games')} className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors">See All {GAMES.length}</button>
                 </div>
                 <div className="flex overflow-x-auto gap-8 pb-8 custom-scrollbar scroll-smooth">
                    {filteredGames.map((game, i) => <GameCard key={game.id} game={game} index={i} onClick={() => setCurrentGame(game.id)} />)}
                 </div>
              </section>

              <section className="grid grid-cols-1 xl:grid-cols-3 gap-12 pb-20">
                 <div className="xl:col-span-2 flex flex-col gap-8">
                    <div className="flex items-center justify-between px-4"><h4 className="text-2xl font-black italic tracking-tighter uppercase">Daily <span className="text-yellow-500">Missions</span></h4><LuHistory className="text-slate-600" /></div>
                    <div className="glass-card p-10 rounded-[3rem] border border-white/5 flex flex-col gap-6 bg-white/[0.02] shadow-2xl">
                       {MISSIONS.map(m => <MissionItem key={m.id} mission={m} />)}
                       <PremiumButton label="Claim All Completed" onClick={() => audioManager.playSfx('score')} color="gold" className="w-full mt-4 !rounded-2xl shadow-xl shadow-yellow-900/20" />
                    </div>
                 </div>
                 <div className="flex flex-col gap-8">
                    <div className="flex items-center justify-between px-4"><h4 className="text-2xl font-black italic tracking-tighter uppercase">Squad <span className="text-green-500">Live</span></h4><LuPlus className="text-slate-600 cursor-pointer hover:text-white" /></div>
                    <div className="glass-card p-8 rounded-[3rem] border border-white/5 flex flex-col gap-4 bg-white/[0.02] shadow-2xl">
                       {FRIENDS.map((f, i) => <FriendItem key={i} friend={f} onChallenge={() => setCurrentGame('cricket')} />)}
                    </div>
                 </div>
              </section>
            </motion.div>
          )}

          {activeTab === 'games' && (
            <motion.div key="games" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="px-12 mt-8 w-full max-w-[140rem] mx-auto pb-40">
               <div className="flex items-center justify-between mb-16 px-4">
                  <div className="flex flex-col gap-2"><h2 className="text-[5rem] font-black italic uppercase tracking-tighter leading-none text-white">Battle <span className="text-[#3A8DFF]">Arena</span></h2><p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs">Choose your discipline and rise through the ranks</p></div>
                  <div className="glass-card px-10 py-5 rounded-2xl border-2 border-white/5 flex items-center gap-10 shadow-2xl">
                     <div className="flex flex-col items-center"><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Active Now</span><span className="text-2xl font-black italic text-green-400">4,829</span></div>
                     <div className="w-[1px] h-10 bg-white/10" /><div className="flex flex-col items-center"><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Your Rank</span><span className="text-2xl font-black italic text-[#3A8DFF]">GLOBAL #128</span></div>
                  </div>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
                  {GAMES.map((game, i) => (
                    <motion.div key={game.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -15, scale: 1.02 }} onClick={() => setCurrentGame(game.id)} className="glass-card aspect-[4/5] rounded-[3.5rem] border-2 border-white/5 relative overflow-hidden group cursor-pointer shadow-2xl">
                       <div className={`absolute inset-0 bg-gradient-to-br ${game.color} opacity-20 group-hover:opacity-60 transition-all duration-700`} />
                       <div className="absolute top-10 left-10 flex flex-col items-start gap-1 z-20"><span className="text-[8px] font-black text-white/40 uppercase tracking-[0.3em]">Difficulty</span><span className={`text-[10px] font-black uppercase tracking-widest ${game.difficulty === 'Hard' ? 'text-red-500' : game.difficulty === 'Medium' ? 'text-yellow-500' : 'text-green-500'}`}>{game.difficulty}</span></div>
                       <div className="absolute inset-0 flex items-center justify-center pointer-events-none"><span className="text-[14rem] drop-shadow-[0_40px_60px_rgba(0,0,0,0.8)] group-hover:scale-125 transition-transform duration-1000">{game.emoji}</span></div>
                       <div className="absolute bottom-0 left-0 w-full p-10 bg-gradient-to-t from-black via-black/80 to-transparent flex flex-col gap-4">
                          <div className="flex justify-between items-end"><h4 className="text-3xl font-black italic tracking-tighter uppercase leading-none">{game.name}</h4>{game.new && <span className="bg-blue-600 px-3 py-1 rounded text-[8px] font-black uppercase tracking-widest shadow-lg">NEW</span>}</div>
                          <div className="flex items-center justify-between"><div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]" /><span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{game.players} LIVE</span></div><button className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-[#3A8DFF] group-hover:text-white transition-all shadow-xl"><LuPlay /></button></div>
                       </div>
                    </motion.div>
                  ))}
               </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="px-12 mt-8 w-full max-w-[140rem] mx-auto pb-40">
               <div className="flex items-center justify-between mb-16 px-4">
                  <div className="flex flex-col gap-2"><h2 className="text-[5rem] font-black italic uppercase tracking-tighter leading-none text-white">⚙️ Settings</h2><p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs">Customize your HandPicks arena experience</p></div>
                  <div className="flex gap-4"><PremiumButton label="Save Changes" onClick={() => audioManager.playSfx('score')} color="blue" size="md" icon={<LuSave size={20} />} className="!rounded-xl px-10 h-14 shadow-2xl" /></div>
               </div>

               <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                  <div className="space-y-12">
                     <div className="glass-card p-12 rounded-[4rem] border-2 border-white/10 flex items-center gap-14 relative overflow-hidden bg-gradient-to-br from-blue-900/10 via-white/[0.02] to-transparent shadow-[0_40px_100px_rgba(0,0,0,0.4)]">
                        <div className="absolute top-[-20%] right-[-10%] w-[40rem] h-[40rem] bg-[#3A8DFF]/5 blur-[150px] -z-10 rounded-full" />
                        <div className="relative">
                           <div className="w-48 h-48 rounded-[3.5rem] border-8 border-white/10 p-1.5 shadow-[0_0_80px_rgba(0,0,0,0.5)] bg-black overflow-hidden group">
                              <img src={user?.avatar} className="w-full h-full object-cover rounded-[3rem] transition-transform duration-700 group-hover:scale-110" alt="Avatar" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"><LuCamera size={48} className="text-white drop-shadow-2xl" /></div>
                           </div>
                           <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-[#3A8DFF] to-blue-700 rounded-[2rem] flex items-center justify-center border-[6px] border-[#05070E] shadow-2xl">
                              <span className="font-black italic text-2xl tracking-tighter drop-shadow-lg">{user?.level || 42}</span>
                           </div>
                        </div>
                        <div className="flex-1 flex flex-col gap-6">
                           <div className="flex flex-col">
                              <h3 className="text-7xl font-black italic tracking-tighter uppercase leading-none text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">{user?.name || 'Gowtham'}</h3>
                              <div className="flex items-center gap-4 mt-6">
                                 <span className="bg-gold-500/20 text-gold-500 text-[11px] font-black px-6 py-2 rounded-xl border border-gold-500/30 uppercase tracking-[0.3em] shadow-lg">{user?.division || 'Elite League Master'}</span>
                                 <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">ID: <span className="text-blue-400">#HP-{user?.id?.split('-')[1]?.toUpperCase() || '9921-X4'}</span></span>
                              </div>
                           </div>
                           <div className="w-full mt-4 flex flex-col gap-3">
                              <div className="flex justify-between items-end">
                                 <span className="text-xs font-black uppercase tracking-[0.5em] text-blue-400">XP Progress Level</span>
                                 <span className="text-xl font-black italic tracking-widest text-white">68% <span className="text-xs text-slate-600 not-italic ml-1">to LV 43</span></span>
                              </div>
                              <div className="w-full h-4 bg-white/5 rounded-full overflow-hidden border-2 border-white/5 shadow-inner">
                                 <div className="h-full bg-gradient-to-r from-[#3A8DFF] via-blue-500 to-[#7C5CFF] shadow-[0_0_30px_#3A8DFF]" style={{ width: '68%' }} />
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="glass-card p-12 rounded-[3.5rem] border border-white/10 flex flex-col gap-10 bg-white/[0.01] shadow-2xl">
                        <div className="flex items-center gap-5 border-b border-white/5 pb-8"><LuUser className="text-[#3A8DFF] text-3xl" /><h4 className="text-[2.2rem] font-black italic uppercase tracking-tighter text-white">Identity Details</h4></div>
                        <div className="grid grid-cols-2 gap-y-12 gap-x-16">
                           <InfoRow label="Location" value={user?.country || 'India'} /><InfoRow label="Joined Date" value={user?.joinedDate || 'October 2023'} /><InfoRow label="Match Victories" value={user?.stats?.wins || 1248} /><InfoRow label="Win Rate" value={`${user?.winRatio || 76.2}%`} /><InfoRow label="Diamond Vault" value={user?.diamonds || 1250} icon={<FaGem className="text-cyan-400" />} /><InfoRow label="World Rank" value={`#${user?.rank || 48} Global`} icon={<LuTrophy className="text-gold-500" />} />
                        </div>
                        <div className="pt-10 flex gap-6"><PremiumButton label="Edit Profile" onClick={() => {}} color="blue" size="md" className="flex-1 !rounded-2xl h-16 shadow-xl shadow-blue-900/20" /><button className="flex-1 py-4 rounded-2xl bg-white/5 border border-white/10 text-xs font-black uppercase tracking-widest hover:bg-white/10 transition-all shadow-xl">Change Arena Avatar</button></div>
                     </div>
                  </div>

                  <div className="space-y-12">
                     <div className="glass-card p-12 rounded-[3.5rem] border border-white/10 flex flex-col gap-12 bg-white/[0.01] shadow-2xl">
                        <div className="flex items-center gap-5 border-b border-white/5 pb-8"><LuVolume2 className="text-[#3A8DFF] text-3xl" /><h4 className="text-[2.2rem] font-black italic uppercase tracking-tighter text-white">Audio Console</h4></div>
                        <div className="space-y-12 py-4">
                           <VolumeSlider label="Stadium Master Volume" value={0.9} color="#FFFFFF" /><VolumeSlider label="Arena Cinematic Music" value={settings.musicVolume} onChange={(_:any, v:any)=>updateSettings({musicVolume: v/100})} color="#3A8DFF" /><VolumeSlider label="Arena SFX (Impacts)" value={settings.sfxVolume} onChange={(_:any, v:any)=>updateSettings({sfxVolume: v/100})} color="#7C5CFF" />
                        </div>
                        <div className="grid grid-cols-2 gap-10 pt-6"><ToggleRow label="Commentary" desc="Enable neural voice pack" checked /><ToggleRow label="Crowd Roar" desc="Immersive stadium atmosphere" checked /></div>
                     </div>

                     <div className="glass-card p-12 rounded-[4rem] border-2 border-red-500/20 flex flex-col gap-10 bg-red-500/[0.02] shadow-[0_0_80px_rgba(239,68,68,0.1)]">
                        <div className="flex items-center gap-5 border-b border-red-500/10 pb-8"><LuShield className="text-red-500 text-3xl" /><h4 className="text-[2.2rem] font-black italic uppercase tracking-tighter text-red-500">Security & Logout</h4></div>
                        <div className="space-y-8">
                           <div className="flex items-center justify-between p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 shadow-xl">
                              <div className="flex flex-col gap-2"><h5 className="text-xl font-black italic uppercase text-white leading-none">Neural Sign Out</h5><p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Safely end your session in the hub</p></div>
                              <PremiumButton label="Sign Out Account" onClick={handleSignOut} color="red" size="sm" className="!rounded-xl px-10 h-14" />
                           </div>
                           <div className="flex items-center justify-between p-8 rounded-[2.5rem] bg-red-950/20 border border-red-500/10 opacity-60 hover:opacity-100 transition-opacity cursor-pointer group">
                              <div className="flex flex-col gap-2"><h5 className="text-xl font-black italic uppercase text-red-600 group-hover:text-red-500 transition-colors leading-none">Wipe Progress</h5><p className="text-[10px] text-red-900 uppercase tracking-widest font-bold">Permanently delete all match history</p></div>
                              <LuX className="text-red-900 group-hover:text-red-500 transition-colors" size={32} />
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'clan' && (
            <motion.div key="clan" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="px-12 mt-8 w-full max-w-6xl mx-auto"><div className="glass-card p-20 rounded-[4rem] border border-white/10 flex flex-col items-center text-center gap-8 shadow-2xl"><div className="w-32 h-32 bg-[#3A8DFF]/10 rounded-[2.5rem] flex items-center justify-center text-6xl border-2 border-[#3A8DFF]/20 shadow-2xl shadow-blue-500/20">🛡️</div><h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">Clan Citadel</h2><p className="text-slate-400 max-w-md text-lg leading-relaxed">Form an unbreakable bond. Join or create a clan to participate in territorial wars and earn legendary rewards.</p><div className="flex gap-6 mt-4"><PremiumButton label="Search Clans" onClick={() => {}} color="blue" size="lg" className="px-12 h-16 shadow-2xl" /><PremiumButton label="Create New" onClick={() => {}} color="purple" size="lg" className="px-12 h-16 shadow-2xl" /></div></div></motion.div>
          )}

          {activeTab === 'store' && (
            <motion.div key="store" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="px-12 mt-8 w-full max-w-[140rem] mx-auto pb-40"><div className="flex items-center justify-between mb-16 border-l-4 border-gold-500 pl-8"><h2 className="text-[5rem] font-black italic uppercase tracking-tighter text-white leading-none">Premium <span className="text-gold-500">Emporium</span></h2><div className="flex gap-6"><ResourcePill icon={<FaCoins className="text-yellow-500" />} value={user?.stats?.coins || 1450} color="yellow" /><ResourcePill icon={<FaGem className="text-cyan-400" />} value={user?.diamonds || 1250} color="cyan" /></div></div><div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10"><StoreItem name="Double XP Boost" cost="250" currency="coin" icon="🚀" /><StoreItem name="Neon Avatar Frame" cost="50" currency="gem" icon="🖼️" /><StoreItem name="Hand Cricket Pro Skin" cost="500" currency="coin" icon="🏏" /><StoreItem name="Elite Battle Pass" cost="1000" currency="gem" icon="🎫" /></div></motion.div>
          )}

          {activeTab === 'support' && (
            <motion.div key="support" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="px-12 mt-8 w-full max-w-4xl mx-auto pb-40"><div className="glass-card p-16 rounded-[4.5rem] border border-white/10 flex flex-col gap-12 shadow-[0_40px_100px_rgba(0,0,0,0.5)]"><h2 className="text-5xl font-black italic uppercase tracking-tighter text-white border-b border-white/5 pb-10">Neural Support Hub</h2><div className="grid gap-6"><SupportRow title="Game Guides" desc="Master the mechanics of every discipline." /><SupportRow title="Technical issues" desc="Submit a ticket to the HandPicks engineers." /><SupportRow title="Arena Rules" desc="View fair play and community guidelines." /><SupportRow title="Privacy Protocols" desc="View how your neural data is protected." /></div><div className="mt-6 p-10 rounded-[3rem] bg-blue-600/10 border-2 border-blue-500/20 flex flex-col items-center gap-4 text-center"><FaDiscord className="text-5xl text-[#5865F2] drop-shadow-[0_0_20px_rgba(88,101,242,0.4)]" /><h5 className="text-2xl font-black italic uppercase tracking-tighter">Elite Discord Access</h5><p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Connect with 12,000+ Legendary Players</p><PremiumButton label="JOIN COMMUNITY" onClick={() => {}} color="blue" className="mt-4 px-12 h-14 !rounded-xl shadow-2xl" /></div></div></motion.div>
          )}
        </div>
      </main>

      {/* Footer Status Bar */}
      <footer className="hidden md:flex fixed bottom-0 left-0 right-0 h-12 bg-black/90 backdrop-blur-3xl border-t border-white/5 px-12 items-center justify-between z-[60]">
         <div className="flex items-center gap-8">
            <div className="flex items-center gap-3 group cursor-help">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]" />
               <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest group-hover:text-green-400 transition-colors">Global Hub Online</span>
            </div>
            <div className="w-[1px] h-4 bg-white/10" />
            <div className="flex gap-4">
               <StatusItem label="Latency" value="18ms" color="blue" />
               <StatusItem label="FPS" value="120" color="green" />
               <StatusItem label="GPU" value="42%" color="blue" />
            </div>
         </div>
         <div className="flex items-center gap-10">
            <span className="text-[8px] font-black text-slate-600 uppercase tracking-[0.4em] italic">HandPicks v3.1.2 PLATINUM EDITION</span>
            <div className="flex items-center gap-6">
               <LuHistory className="text-slate-600 hover:text-white cursor-pointer transition-colors" />
               <LuVolume2 className="text-slate-600 hover:text-white cursor-pointer transition-colors" />
            </div>
            <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">© 2024 HANDPICKS STUDIO</span>
         </div>
      </footer>

      {/* Mobile Footer Nav */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 h-24 bg-black/90 backdrop-blur-3xl border-t border-white/10 px-8 flex items-center justify-between z-[60]">
         <MobileNavItem icon={<LuLayoutDashboard />} active={activeTab === 'home'} onClick={() => handleTabChange('home')} />
         <MobileNavItem icon={<LuTrendingUp />} active={activeTab === 'leaderboard'} onClick={() => handleTabChange('leaderboard')} />
         <div className="relative -top-6">
            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} animate={{ boxShadow: ['0 0 20px #3A8DFF', '0 0 40px #7C5CFF', '0 0 20px #3A8DFF'] }} transition={{ repeat: Infinity, duration: 3 }} onClick={onStartGame} className="w-20 h-20 bg-gradient-to-br from-[#3A8DFF] to-[#7C5CFF] rounded-full flex items-center justify-center text-3xl text-white shadow-2xl border-4 border-[#05070E]"><LuPlay /></motion.button>
         </div>
         <MobileNavItem icon={<LuUsers />} active={activeTab === 'friends'} onClick={() => handleTabChange('friends')} />
         <MobileNavItem icon={<LuSettings />} active={activeTab === 'settings'} onClick={() => handleTabChange('settings')} />
      </footer>

      {/* Notifications Drawer */}
      <AnimatePresence>
        {showNotifications && (
           <motion.div initial={{ x: 400 }} animate={{ x: 0 }} exit={{ x: 400 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed top-0 right-0 w-full sm:w-[450px] h-full bg-[#05070E] border-l border-white/10 z-[100] p-10 shadow-[-20px_0_80px_#000] backdrop-blur-3xl bg-black/60">
              <div className="flex items-center justify-between mb-12 border-b border-white/5 pb-8">
                 <div className="flex items-center gap-4"><LuBell className="text-blue-500" size={32} /><h4 className="text-3xl font-black italic uppercase tracking-tighter">Alert Center</h4></div>
                 <button onClick={() => setShowNotifications(false)} className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-red-500 transition-colors shadow-xl"><LuX /></button>
              </div>
              <div className="flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-4 max-h-[calc(100%-120px)]">
                 <NotificationItem title="Victory Reward" desc="Neural protocols verified. 250 Coins added to vault." time="2m ago" icon="💰" color="yellow" />
                 <NotificationItem title="Tournament Kickoff" desc="RPS Legends Cup begins in 15 minutes." time="12m ago" icon="⚡" color="blue" />
                 <NotificationItem title="Friend Duel Request" desc="Pro_Slayer challenged you in Hand Cricket." time="1h ago" icon="⚔️" color="red" />
                 <NotificationItem title="Season Progress" desc="You've reached Platinum Tier III. Rewards waiting." time="3h ago" icon="🏆" color="gold" />
              </div>
           </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// --- SUB-COMPONENTS ---

const SidebarItem = ({ icon, label, active, collapsed, onClick }: any) => (
  <div onClick={onClick} className={`group relative flex items-center gap-5 px-6 py-5 rounded-2xl cursor-pointer transition-all duration-500 ${active ? 'bg-[#3A8DFF]/20 text-[#3A8DFF] shadow-[inset_0_0_30px_rgba(58,141,255,0.15)] border border-blue-500/20' : 'text-slate-500 hover:bg-white/5 hover:text-white border border-transparent'}`}>
     {active && <motion.div layoutId="sidebar-indicator" className="absolute left-[-2px] w-2 h-10 bg-[#3A8DFF] rounded-r-full shadow-[0_0_20px_#3A8DFF]" />}
     <div className={`text-3xl min-w-[32px] flex justify-center ${active ? 'scale-110 drop-shadow-[0_0_12px_currentColor]' : 'group-hover:scale-110 transition-transform duration-500'}`}>{icon}</div>
     {!collapsed && <span className="font-black italic text-xs uppercase tracking-[0.2em] whitespace-nowrap">{label}</span>}
     {collapsed && <div className="absolute left-28 px-4 py-2 bg-white text-black rounded-lg text-[10px] font-black uppercase opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-50 shadow-2xl border-t border-black/10"> {label} </div>}
  </div>
)

const ResourcePill = ({ icon, value, color }: any) => (
  <div className="bg-black/60 backdrop-blur-2xl border-2 border-white/5 px-6 py-3 rounded-2xl flex items-center gap-4 shadow-2xl hover:bg-white/[0.08] hover:border-white/20 transition-all cursor-pointer group active:scale-95">
    <span className="text-2xl transition-transform group-hover:rotate-12">{icon}</span>
    <span className={`text-base font-black italic tracking-tighter ${color === 'yellow' ? 'text-yellow-500' : color === 'cyan' ? 'text-cyan-400' : 'text-blue-500'}`}>{value.toLocaleString()}</span>
    <div className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/20 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-400 transition-all ml-1"><LuPlus size={12} /></div>
  </div>
)

const StatPill = ({ label, value, color }: any) => (
  <div className="flex flex-col items-center group cursor-default">
     <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] group-hover:text-white transition-colors">{label}</span>
     <span className={`text-base font-black italic leading-none mt-2 ${color === 'green' ? 'text-green-400' : color === 'orange' ? 'text-orange-400' : 'text-[#3A8DFF]'} drop-shadow-lg`}>{value}</span>
  </div>
)

const HeaderActionIcon = ({ icon, badge, onClick }: any) => (
  <button onClick={onClick} className="relative w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all group active:scale-90 shadow-xl">
     <span className="text-slate-400 group-hover:text-[#3A8DFF] transition-colors text-2xl">{icon}</span>
     {badge && <div className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-red-600 rounded-full border-4 border-[#05070E] flex items-center justify-center text-[9px] font-black text-white shadow-lg animate-bounce">{badge}</div>}
  </button>
)

const ToggleRow = ({ label, desc, checked = false }: any) => (
  <div className="flex items-center justify-between group">
     <div className="flex flex-col gap-2 flex-1 pr-10">
        <h4 className="text-[1.3rem] font-black italic uppercase tracking-widest text-white group-hover:text-[#3A8DFF] transition-colors">{label}</h4>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-relaxed">{desc}</p>
     </div>
     <Switch checked={checked} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#3A8DFF' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#3A8DFF' } }} />
  </div>
)

const VolumeSlider = ({ label, value, onChange, color }: any) => (
  <div className="group">
     <div className="flex justify-between mb-5"><span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500 italic group-hover:text-white transition-colors">{label}</span><span className="font-black italic text-2xl drop-shadow-lg" style={{ color }}>{Math.round(value * 100)}%</span></div>
     <Slider value={value * 100} onChange={onChange} sx={{ color, height: 12, '& .MuiSlider-thumb': { width: 32, height: 32, border: '6px solid #05070E', boxShadow: '0 10px 20px rgba(0,0,0,0.5)' }, '& .MuiSlider-track': { border: 'none' }, '& .MuiSlider-rail': { opacity: 0.1, backgroundColor: '#FFF' } }} />
  </div>
)

const InfoRow = ({ label, value, icon, editable = false }: any) => (
  <div className="flex items-center justify-between group p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all">
     <div className="flex items-center gap-5">{icon && <span className="text-2xl">{icon}</span>}<div className="flex flex-col gap-1"><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">{label}</span><span className="text-xl font-black italic uppercase text-white tracking-tight">{value}</span></div></div>
     {editable && <button className="px-6 py-2 rounded-xl bg-[#3A8DFF]/10 text-[#3A8DFF] text-[9px] font-black uppercase tracking-widest border border-[#3A8DFF]/20 hover:bg-[#3A8DFF] hover:text-white transition-all shadow-lg">Modify</button>}
  </div>
)

const ActionCard = ({ icon, label, badge, color, onClick }: any) => (
  <motion.div onClick={onClick} whileHover={{ y: -10, scale: 1.02 }} className="glass-card p-10 rounded-[3rem] border border-white/10 flex flex-col gap-6 cursor-pointer hover:bg-white/[0.05] transition-all relative overflow-hidden shadow-2xl active:scale-95 group">
     <div className="flex justify-between items-start z-10">
        <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-[2.5rem] shadow-2xl group-hover:scale-110 transition-transform duration-500 ${color === 'yellow' ? 'bg-yellow-500/20 text-yellow-400' : color === 'blue' ? 'bg-[#3A8DFF]/20 text-[#3A8DFF]' : color === 'purple' ? 'bg-[#7C5CFF]/20 text-[#7C5CFF]' : 'bg-red-500/20 text-red-400'}`}> {icon} </div>
        <span className={`text-[9px] font-black px-4 py-1.5 rounded-full border-2 border-white/10 backdrop-blur-xl shadow-lg ${color === 'yellow' ? 'text-yellow-400 bg-yellow-400/10' : 'text-[#3A8DFF] bg-[#3A8DFF]/10'}`}>{badge}</span>
     </div>
     <h4 className="text-2xl font-black italic tracking-tighter uppercase text-white leading-none z-10 group-hover:text-[#3A8DFF] transition-colors">{label}</h4>
     <div className={`absolute top-[-20%] right-[-20%] w-48 h-48 blur-[80px] opacity-10 transition-opacity group-hover:opacity-20 -z-10 ${color === 'yellow' ? 'bg-yellow-500' : 'bg-[#3A8DFF]'}`} />
     <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
  </motion.div>
)

const GameCard = ({ game, index, onClick }: any) => (
  <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }} whileHover={{ y: -20, scale: 1.03 }} onClick={onClick} className="min-w-[380px] h-[35rem] group relative cursor-pointer active:scale-95">
     <div className={`absolute inset-0 bg-gradient-to-br ${game.color} rounded-[4rem] opacity-20 group-hover:opacity-40 transition-all duration-700 shadow-2xl border-2 border-white/5`} />
     <div className="absolute inset-0 glass-card rounded-[4rem] border-2 border-white/10 overflow-hidden flex flex-col backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
        <div className="h-[65%] w-full relative flex items-center justify-center overflow-hidden">
           <div className="text-[18rem] drop-shadow-[0_60px_80px_rgba(0,0,0,0.8)] group-hover:scale-125 group-hover:rotate-6 transition-transform duration-1000 z-10">{game.emoji}</div>
           <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#05070E] z-20" />
           {game.new && <div className="absolute top-10 right-10 bg-[#3A8DFF] px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.3em] shadow-[0_0_25px_#3A8DFF] z-30 animate-pulse">NEW ARENA</div>}
           <div className="absolute top-10 left-10 flex items-center gap-3 z-30 bg-black/60 px-5 py-2 rounded-full border border-white/10 backdrop-blur-xl">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]" />
              <span className="text-[10px] font-black text-white/60 uppercase tracking-widest">{game.players} ONLINE</span>
           </div>
        </div>
        <div className="flex-1 p-12 flex flex-col justify-between relative z-30">
           <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1">
                 <h4 className="text-[2.8rem] font-black italic tracking-tighter uppercase group-hover:text-[#3A8DFF] transition-colors leading-none">{game.name}</h4>
                 <p className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.3em] mt-2">Elite Skill: {game.difficulty}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-600 hover:text-gold-500 hover:border-gold-500/50 transition-all shadow-xl"><LuStar size={24} /></div>
           </div>
           <button className="w-full py-4 bg-white/5 hover:bg-[#3A8DFF] text-[11px] font-black italic uppercase tracking-[0.3em] rounded-[1.5rem] border border-white/10 transition-all group-hover:text-white shadow-2xl group-hover:shadow-[#3A8DFF]/40">ENTER ARENA</button>
        </div>
     </div>
  </motion.div>
)

const MissionItem = ({ mission }: any) => (
  <div className="flex items-center gap-8 group">
     <div className={`w-20 h-20 rounded-[2rem] border-[3px] flex items-center justify-center text-[2.8rem] transition-all duration-700 shadow-2xl ${mission.completed ? 'bg-green-500/20 border-green-500 text-green-400 shadow-[0_0_30px_rgba(34,197,94,0.4)]' : 'bg-white/5 border-white/10 text-slate-600 hover:text-[#3A8DFF] hover:border-[#3A8DFF]'}`}> {mission.completed ? '✓' : <LuTarget size={32} />} </div>
     <div className="flex-1">
        <div className="flex justify-between mb-4 items-end">
           <div className="flex flex-col gap-1">
              <span className={`text-[1.5rem] font-black italic uppercase tracking-widest leading-none ${mission.completed ? 'text-slate-500 line-through' : 'text-white group-hover:text-[#3A8DFF] transition-colors'}`}>{mission.title}</span>
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em]">Neural Arena Objective</span>
           </div>
           <div className="flex flex-col items-end">
              <span className="text-xl font-black text-[#3A8DFF] italic">+{mission.reward} <span className="text-[9px] not-italic ml-1 opacity-60 uppercase">Rank XP</span></span>
           </div>
        </div>
        <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border-2 border-white/5 shadow-inner">
           <motion.div initial={{ width: 0 }} animate={{ width: `${(mission.progress / (mission.total || 1)) * 100}%` }} transition={{ duration: 1.5, ease: 'easeOut' }} className={`h-full relative ${mission.completed ? 'bg-gradient-to-r from-green-600 to-emerald-400' : 'bg-gradient-to-r from-[#3A8DFF] to-[#7C5CFF] shadow-[0_0_20px_#3A8DFF]'}`} />
        </div>
     </div>
  </div>
)

const FriendItem = ({ friend, onChallenge }: any) => (
  <div className="flex items-center justify-between p-6 rounded-[2.5rem] bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-all group cursor-pointer shadow-xl">
     <div className="flex items-center gap-6">
        <div className="relative">
           <img src={friend.avatar} alt={friend.name} className="w-16 h-16 rounded-[1.5rem] object-cover border-2 border-white/10 shadow-2xl group-hover:border-[#3A8DFF]/50 transition-colors" />
           <div className={`absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full border-4 border-[#05070E] shadow-lg ${friend.status === 'online' ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`} />
        </div>
        <div className="flex flex-col">
           <span className="text-xl font-black italic tracking-tighter uppercase text-white group-hover:text-[#3A8DFF] transition-colors">{friend.name}</span>
           <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{friend.status === 'online' ? friend.game : 'Disconnected'}</span>
        </div>
     </div>
     <div className="opacity-0 group-hover:opacity-100 transition-all flex gap-3 transform translate-x-4 group-hover:translate-x-0">
        <button onClick={onChallenge} className="w-11 h-11 rounded-xl bg-[#3A8DFF]/20 text-[#3A8DFF] flex items-center justify-center hover:bg-[#3A8DFF] hover:text-white transition-all shadow-xl"><LuActivity size={20} /></button>
        <button className="w-11 h-11 rounded-xl bg-white/5 text-white flex items-center justify-center hover:bg-white/10 transition-all shadow-xl"><LuMessageSquare size={20} /></button>
     </div>
  </div>
)

const StatusItem = ({ label, value, color }: any) => (
  <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.02] border border-white/5 group hover:bg-white/5 transition-all">
     <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest group-hover:text-slate-400 transition-colors">{label}</span>
     <span className={`text-[10px] font-black italic uppercase ${color === 'blue' ? 'text-[#3A8DFF]' : 'text-green-500'} drop-shadow-lg`}>{value}</span>
  </div>
)

const MobileNavItem = ({ icon, active, onClick }: any) => (
  <div onClick={onClick} className={`w-16 h-16 flex items-center justify-center text-3xl transition-all duration-500 cursor-pointer ${active ? 'text-[#3A8DFF] drop-shadow-[0_0_15px_currentColor] scale-110' : 'text-slate-500 hover:text-white hover:scale-105'}`}> {icon} </div>
)

const StoreItem = ({ name, cost, currency, icon }: any) => (
  <motion.div whileHover={{ y: -15, scale: 1.02 }} className="glass-card p-12 rounded-[4rem] border-2 border-white/10 flex flex-col items-center text-center gap-8 bg-white/[0.02] shadow-[0_40px_100px_rgba(0,0,0,0.4)] relative overflow-hidden group">
     <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
     <div className="text-[6rem] mb-6 drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] group-hover:scale-125 group-hover:rotate-6 transition-transform duration-700">{icon}</div>
     <div className="flex flex-col gap-2">
        <h4 className="text-3xl font-black italic uppercase tracking-tighter text-white">{name}</h4>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Exclusive Arena Item</p>
     </div>
     <div className="flex items-center gap-4 px-8 py-3 bg-black/60 rounded-[2rem] border-2 border-white/10 shadow-inner group-hover:border-[#3A8DFF]/40 transition-colors">
        {currency === 'coin' ? <FaCoins className="text-yellow-500 text-2xl" /> : <FaGem className="text-cyan-400 text-2xl" />}
        <span className="font-black italic text-3xl text-white leading-none">{cost}</span>
     </div>
     <button className="w-full py-5 bg-white text-black font-black italic uppercase tracking-[0.3em] text-xs rounded-2xl hover:bg-[#3A8DFF] hover:text-white transition-all mt-6 shadow-2xl">ACQUIRE NOW</button>
  </motion.div>
)

const SupportRow = ({ title, desc }: any) => (
  <div className="flex items-center justify-between p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/5 hover:bg-white/5 transition-all cursor-pointer group shadow-xl">
     <div className="flex flex-col gap-2">
        <h5 className="text-2xl font-black italic uppercase tracking-widest text-white group-hover:text-[#3A8DFF] transition-colors leading-none">{title}</h5>
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest">{desc}</p>
     </div>
     <LuChevronRight className="text-slate-800 group-hover:text-white transition-all transform group-hover:translate-x-3 duration-500" size={32} />
  </div>
)

const NotificationItem = ({ title, desc, time, icon, color }: any) => (
  <div className="p-8 rounded-[3rem] bg-white/[0.03] border border-white/5 hover:border-white/20 transition-all cursor-pointer flex gap-6 items-start group relative overflow-hidden shadow-2xl">
     <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-2xl border-t border-white/10 ${color === 'yellow' ? 'bg-yellow-500/20 text-yellow-500' : color === 'blue' ? 'bg-blue-500/20 text-blue-500' : color === 'red' ? 'bg-red-500/20 text-red-500' : 'bg-gold-500/20 text-gold-500'}`}> {icon} </div>
     <div className="flex-1 flex flex-col gap-2">
        <h5 className="text-xl font-black italic uppercase tracking-widest text-white group-hover:text-[#3A8DFF] transition-colors leading-none">{title}</h5>
        <p className="text-xs text-slate-400 font-medium leading-relaxed opacity-80">{desc}</p>
        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-2">{time}</span>
     </div>
     <div className={`absolute top-0 right-0 w-24 h-24 blur-[60px] opacity-10 ${color === 'blue' ? 'bg-blue-500' : color === 'yellow' ? 'bg-yellow-500' : 'bg-red-500'}`} />
  </div>
)

export default Dashboard
