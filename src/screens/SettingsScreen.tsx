import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LuUser, LuGamepad2, LuPalette, LuVolume2, LuMonitor,
  LuBell, LuUsers, LuCloud, LuLock, LuZap, LuTrendingUp,
  LuCircleHelp, LuInfo, LuLogOut, LuArrowLeft, LuChevronRight, LuShieldCheck,
  LuTrophy, LuHistory, LuCamera, LuDna, LuLanguages, LuSave, LuRotateCcw, LuStar, LuMessageSquare, LuActivity
} from 'react-icons/lu'
import { FaGoogle, FaApple, FaSteam, FaDiscord } from 'react-icons/fa'
import { useGameStore } from '../services/store'
import { audioManager } from '../services/audio'
import BackgroundManager from '../components/backgrounds/BackgroundManager'
import PremiumButton from '../components/game/PremiumButton'
import Slider from '@mui/material/Slider'
import Switch from '@mui/material/Switch'

interface SettingsScreenProps {
  onBack: () => void
}

type TabType = 'account' | 'gameplay' | 'hand-cricket' | 'rps' | 'graphics' | 'audio' | 'notifications' | 'social' | 'language' | 'themes' | 'security' | 'performance' | 'support'

const SettingsScreen = ({ onBack }: SettingsScreenProps) => {
  const { user, settings, updateSettings, resetProgress } = useGameStore()
  const [activeTab, setActiveTab] = useState<TabType>('account')
  const [hasUnsavedChanges] = useState(false)

  const sidebarItems = [
    { id: 'account', icon: <LuUser />, label: 'Account' },
    { id: 'gameplay', icon: <LuGamepad2 />, label: 'Gameplay' },
    { id: 'hand-cricket', icon: <LuDna />, label: 'Hand Cricket' },
    { id: 'rps', icon: <LuTrendingUp />, label: 'Rock Paper Scissors' },
    { id: 'graphics', icon: <LuMonitor />, label: 'Graphics' },
    { id: 'audio', icon: <LuVolume2 />, label: 'Audio' },
    { id: 'themes', icon: <LuPalette />, label: 'Themes' },
    { id: 'notifications', icon: <LuBell />, label: 'Notifications' },
    { id: 'social', icon: <LuUsers />, label: 'Social' },
    { id: 'language', icon: <LuLanguages />, label: 'Language' },
    { id: 'security', icon: <LuLock />, label: 'Security' },
    { id: 'performance', icon: <LuZap />, label: 'Performance' },
    { id: 'support', icon: <LuCircleHelp />, label: 'Support' },
  ]

  const handleSave = () => {
    audioManager.playSfx('score')
  }

  const handleReset = () => {
    if (window.confirm('Reset all settings to default?')) {
      audioManager.playSfx('click')
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col bg-[#05070E] text-white font-sans overflow-hidden"
    >
      <BackgroundManager gameId="home" variant="normal" />

      <header className="relative z-50 w-full px-12 py-8 flex items-center justify-between backdrop-blur-3xl bg-black/40 border-b border-white/5 shadow-2xl">
         <div className="flex items-center gap-8">
            <button
              onClick={onBack}
              className="w-14 h-14 rounded-2xl border border-white/10 flex items-center justify-center text-white hover:bg-white/10 hover:border-[#3A8DFF]/50 transition-all active:scale-95 group"
            >
               <LuArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
            </button>
            <div className="flex flex-col">
               <div className="flex items-center gap-3">
                  <h1 className="text-4xl font-black italic tracking-tighter uppercase text-white leading-none">Settings</h1>
                  {hasUnsavedChanges && (
                    <div className="flex items-center gap-2 bg-orange-500/20 px-3 py-1 rounded-full border border-orange-500/30">
                       <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                       <span className="text-[8px] font-black text-orange-400 uppercase tracking-widest">Unsaved Changes</span>
                    </div>
                  )}
               </div>
               <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em] mt-1.5">Customize your HandPicks experience</p>
            </div>
         </div>

         <div className="flex items-center gap-6">
            <button
              onClick={handleReset}
              className="flex items-center gap-3 px-8 py-3 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all text-slate-400 hover:text-white"
            >
               <LuRotateCcw size={14} />
               Reset
            </button>
            <PremiumButton label="Save Changes" onClick={handleSave} color="blue" size="md" icon={<LuSave size={20} />} className="px-10 h-14 !rounded-xl" />
         </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative z-40">
        <nav className="w-80 h-full border-r border-white/5 bg-black/40 backdrop-blur-2xl py-10 flex flex-col overflow-y-auto custom-scrollbar shadow-[20px_0_60px_rgba(0,0,0,0.5)]">
           <div className="px-6 flex flex-col gap-1.5">
              {sidebarItems.map((item) => (
                <NavButton
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  active={activeTab === item.id}
                  onClick={() => {
                    audioManager.playSfx('click')
                    setActiveTab(item.id as TabType)
                  }}
                />
              ))}
           </div>

           <div className="mt-auto px-6 pt-10 border-t border-white/5">
              <button
                onClick={() => {
                   if(window.confirm('Are you sure you want to sign out?')) {
                      resetProgress()
                      onBack()
                   }
                }}
                className="w-full flex items-center gap-5 px-6 py-5 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all font-black uppercase tracking-widest text-[11px] group"
              >
                 <LuLogOut size={22} className="group-hover:-translate-x-1 transition-transform" />
                 <span>Sign Out Arena</span>
              </button>
           </div>
        </nav>

        <main className="flex-1 h-full overflow-y-auto p-12 custom-scrollbar">
           <div className="max-w-6xl mx-auto space-y-12">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="space-y-12 pb-32"
                >
                   {activeTab === 'account' && <AccountSection user={user} />}
                   {activeTab === 'gameplay' && <GameplaySection />}
                   {activeTab === 'hand-cricket' && <HandCricketSettingsContent />}
                   {activeTab === 'rps' && <RPSSettingsContent />}
                   {activeTab === 'graphics' && <GraphicsSection />}
                   {activeTab === 'audio' && <AudioSection settings={settings} updateSettings={updateSettings} />}
                   {activeTab === 'themes' && <ThemesSection />}
                   {activeTab === 'notifications' && <NotificationsSection />}
                   {activeTab === 'social' && <SocialSection />}
                   {activeTab === 'language' && <LanguageSection />}
                   {activeTab === 'security' && <SecuritySection />}
                   {activeTab === 'performance' && <PerformanceSection />}
                   {activeTab === 'support' && <SupportSection />}
                </motion.div>
              </AnimatePresence>
           </div>
        </main>
      </div>
    </motion.div>
  )
}

// --- SUB-CONTENT COMPONENTS ---

const AccountSection = ({ user }: any) => (
  <div className="space-y-10">
     <div className="glass-card p-12 rounded-[4rem] border-2 border-white/10 flex items-center gap-14 shadow-2xl relative overflow-hidden bg-gradient-to-br from-blue-900/10 via-white/[0.02] to-transparent">
        <div className="absolute top-[-20%] right-[-10%] w-[40rem] h-[40rem] bg-[#3A8DFF]/5 blur-[150px] -z-10 rounded-full" />
        <div className="relative">
           <div className="w-48 h-48 rounded-[3.5rem] border-8 border-white/10 p-1.5 shadow-[0_0_80px_rgba(0,0,0,0.5)] bg-black overflow-hidden group">
              <img src={user?.avatar} className="w-full h-full object-cover rounded-[3rem] transition-transform duration-700 group-hover:scale-110" alt="Avatar" />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm">
                 <LuCamera size={48} className="text-white drop-shadow-2xl" />
              </div>
           </div>
           <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-[#3A8DFF] to-blue-700 rounded-[2rem] flex items-center justify-center border-[6px] border-[#05070E] shadow-2xl">
              <span className="font-black italic text-2xl tracking-tighter drop-shadow-lg">{user?.level || 42}</span>
           </div>
        </div>
        <div className="flex-1 flex flex-col gap-6">
           <div className="flex items-center gap-8">
              <div className="flex flex-col">
                 <h2 className="text-7xl font-black italic tracking-tighter uppercase leading-none text-white drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">{user?.name || 'Gowtham'}</h2>
                 <div className="flex items-center gap-4 mt-4">
                    <span className="bg-gold-500/20 text-gold-500 text-[11px] font-black px-6 py-2 rounded-xl border border-gold-500/30 uppercase tracking-[0.3em]">{user?.division || 'Elite League Master'}</span>
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-widest">ID: <span className="text-blue-400">#HP-{user?.id?.split('-')[1]?.toUpperCase() || '9921-X4'}</span></span>
                 </div>
              </div>
              <PremiumButton label="Edit Profile" onClick={() => {}} color="blue" size="md" className="ml-auto !rounded-2xl px-10 h-16" />
           </div>
           <div className="w-full flex flex-col gap-3">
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
     <div className="grid grid-cols-4 gap-8">
        <StatSummaryCard label="Total Victories" value={user?.stats?.wins || 1248} icon={<LuTrophy className="text-gold-500" />} />
        <StatSummaryCard label="Win Rate" value={`${user?.winRatio || 76.2}%`} icon={<LuTrendingUp className="text-green-400" />} />
        <StatSummaryCard label="Global Rank" value={`#${user?.rank || 48}`} icon={<LuStar className="text-blue-400" />} />
        <StatSummaryCard label="Arena Days" value={user?.arenaDays || 156} icon={<LuHistory className="text-purple-400" />} />
     </div>
     <div className="grid grid-cols-2 gap-8">
        <SettingsGroup title="General Information" icon={<LuUser />}>
           <div className="flex flex-col gap-6">
              <InfoRow label="Location" value={user?.country || 'India'} />
              <InfoRow label="Joined Date" value={user?.joinedDate || 'October 2023'} />
              <div className="pt-4 flex gap-4">
                 <button className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-[#3A8DFF] hover:text-white transition-all">View Public Profile</button>
                 <button className="flex-1 py-4 rounded-xl bg-white/5 border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-[#3A8DFF] hover:text-white transition-all">Change Avatar</button>
              </div>
           </div>
        </SettingsGroup>
        <SettingsGroup title="Linked Identity" icon={<LuShieldCheck />}>
           <div className="flex flex-col gap-4">
              <SocialLink icon={<FaGoogle className="text-red-500" />} label="Google Account" status="Connected" />
              <SocialLink icon={<FaApple className="text-white" />} label="Apple Gaming ID" status="Connected" />
              <SocialLink icon={<FaSteam className="text-blue-400" />} label="Steam Platform" status="Link Now" action />
              <SocialLink icon={<FaDiscord className="text-[#5865F2]" />} label="Discord Community" status="Link Now" action />
           </div>
        </SettingsGroup>
     </div>
  </div>
)

const GameplaySection = () => (
  <div className="grid grid-cols-2 gap-10">
     <SettingsGroup title="Match Fundamentals" icon={<LuGamepad2 />}>
        <div className="space-y-10">
           <OptionSelector label="Default Overs" options={['1', '2', '3', '5', '10']} current="3" />
           <OptionSelector label="Hand Reveal Speed" options={['Slow', 'Normal', 'Fast']} current="Normal" />
           <ToggleRow label="Enable Toss Animation" desc="Play cinematic flip before matches." checked />
           <ToggleRow label="Auto Continue Match" desc="Skip result screen and auto-next." />
        </div>
     </SettingsGroup>
     <SettingsGroup title="Immersion & Tools" icon={<LuZap />}>
        <div className="space-y-10">
           <ToggleRow label="Camera Shake" desc="Visual impact on big boundaries." checked />
           <ToggleRow label="Show Match Timer" desc="Real-time clock during matches." checked />
           <ToggleRow label="Enable Hand Guide" desc="Visual markers for gesture selection." checked />
           <ToggleRow label="Skip Tutorials" desc="Hide guides for arena legends." />
        </div>
     </SettingsGroup>
  </div>
)

const HandCricketSettingsContent = () => (
  <div className="grid grid-cols-2 gap-10">
     <SettingsGroup title="Hand Cricket Tactical" icon={<LuDna />}>
        <div className="space-y-10">
           <OptionSelector label="Default Toss Choice" options={['Odd', 'Even', 'Random']} current="Odd" />
           <OptionSelector label="Batting Camera" options={['Classic', 'Dynamic']} current="Dynamic" />
           <ToggleRow label="Auto Switch Innings" desc="Automatically flip roles after wicket." checked />
        </div>
     </SettingsGroup>
     <SettingsGroup title="AI Intensity" icon={<LuMonitor />}>
        <div className="space-y-10">
           <OptionSelector label="Match Difficulty" options={['Easy', 'Medium', 'Hard', 'Legend']} current="Hard" />
           <div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 block">AI Aggression Level</span>
              <Slider defaultValue={75} sx={{ color: '#3A8DFF' }} />
           </div>
        </div>
     </SettingsGroup>
  </div>
)

const RPSSettingsContent = () => (
  <SettingsGroup title="RPS Duel Style" icon={<LuTrendingUp />}>
     <div className="grid grid-cols-2 gap-20 py-4">
        <div className="space-y-10">
           <OptionSelector label="Reveal Animation" options={['Classic', 'Cinematic', 'Lightning']} current="Cinematic" />
           <OptionSelector label="Countdown Style" options={['Digital', 'Arena', 'Minimal']} current="Arena" />
        </div>
        <div className="space-y-10">
           <ToggleRow label="Hand Shake Animation" desc="Fists vibrate before revelation." checked />
           <ToggleRow label="Slow Motion Finish" desc="Dramatic zoom on winning move." checked />
        </div>
     </div>
  </SettingsGroup>
)

const GraphicsSection = () => (
  <SettingsGroup title="Visual Processing" icon={<LuMonitor />}>
     <div className="grid grid-cols-2 gap-x-20 gap-y-12 py-6">
        <OptionSelector label="Graphics Quality" options={['Low', 'Medium', 'High', 'Ultra']} current="Ultra" />
        <OptionSelector label="FPS Limit" options={['30', '60', '120', 'Unlimited']} current="Unlimited" />
        <ToggleRow label="Particle Effects" desc="High-fidelity stadium fog." checked />
        <ToggleRow label="Dynamic Lighting" desc="Real-time arena shadows." checked />
        <ToggleRow label="Bloom & Glow" desc="Enhanced neon effects." checked />
        <ToggleRow label="Hardware Acceleration" desc="Boost speed using GPU." checked />
     </div>
  </SettingsGroup>
)

const AudioSection = ({ settings, updateSettings }: any) => (
  <SettingsGroup title="Audio Console" icon={<LuVolume2 />}>
     <div className="grid grid-cols-2 gap-x-20 gap-y-12 py-6">
        <VolumeSlider label="Master Volume" value={0.9} color="#FFF" />
        <VolumeSlider label="Cinematic Music" value={settings.musicVolume} onChange={(_:any, v:any)=>updateSettings({musicVolume: v/100})} color="#3A8DFF" />
        <VolumeSlider label="Crowd Atmosphere" value={0.7} color="#EAB308" />
        <VolumeSlider label="Neural Commentary" value={0.8} color="#3B82F6" />
        <VolumeSlider label="Effects (SFX)" value={settings.sfxVolume} onChange={(_:any, v:any)=>updateSettings({sfxVolume: v/100})} color="#7C5CFF" />
        <ToggleRow label="Mute All" desc="Silent arena mode." checked={settings.muteAll} onChange={(checked: boolean) => updateSettings({ muteAll: checked })} />
     </div>
  </SettingsGroup>
)

const ThemesSection = () => (
  <SettingsGroup title="Arena Appearance" icon={<LuPalette />}>
     <div className="grid grid-cols-3 gap-8 pt-4">
        <ThemeCard name="Blue Neon" color="bg-blue-600" active />
        <ThemeCard name="Gold Elite" color="bg-yellow-600" />
        <ThemeCard name="Cyber Purple" color="bg-purple-600" />
        <ThemeCard name="Crimson Strike" color="bg-red-600" />
        <ThemeCard name="Classic Stadium" color="bg-slate-700" />
        <ThemeCard name="Glass Dark" color="bg-black" />
     </div>
  </SettingsGroup>
)

const NotificationsSection = () => (
  <SettingsGroup title="Alert Neural Hub" icon={<LuBell />}>
     <div className="grid grid-cols-2 gap-x-20 gap-y-10 py-4">
        <ToggleRow label="Daily Rewards" desc="Alert when gifts are ready." checked />
        <ToggleRow label="Clan Invites" desc="Territorial defense alerts." checked />
        <ToggleRow label="Friend Requests" desc="Social ally notifications." checked />
        <ToggleRow label="Tournament Alerts" desc="Live championship updates." checked />
     </div>
  </SettingsGroup>
)

const SocialSection = () => (
  <div className="grid grid-cols-2 gap-10">
     <SettingsGroup title="Arena Presence" icon={<LuUsers />}>
        <div className="space-y-10">
           <OptionSelector label="Online Status" options={['Online', 'Away', 'Invisible']} current="Online" />
           <ToggleRow label="Show Last Seen" desc="Activity history visibility." checked />
        </div>
     </SettingsGroup>
     <SettingsGroup title="Privacy" icon={<LuLock />}>
        <div className="space-y-10">
           <ToggleRow label="Allow Invites" desc="From players in the hub." checked />
           <ToggleRow label="Allow Friend Requests" desc="Global social discovery." checked />
        </div>
     </SettingsGroup>
  </div>
)

const LanguageSection = () => (
  <SettingsGroup title="Neural Language" icon={<LuLanguages />}>
     <div className="grid grid-cols-2 gap-20 py-4">
        <OptionSelector label="Interface Language" options={['English', 'தமிழ்', 'Hindi', 'Japanese']} current="English" />
        <ToggleRow label="Auto Detect" desc="Based on regional region." checked />
     </div>
  </SettingsGroup>
)

const SecuritySection = () => (
  <div className="grid grid-cols-2 gap-10">
     <SettingsGroup title="Account Shield" icon={<LuShieldCheck />}>
        <div className="space-y-6">
           <ToggleRow label="Two Factor Auth" desc="Protect with mobile codes." checked />
           <button className="w-full py-5 rounded-2xl bg-blue-600/10 border-2 border-blue-500/20 text-blue-400 font-black uppercase text-[10px] hover:bg-blue-600 hover:text-white transition-all">Change Security Password</button>
        </div>
     </SettingsGroup>
     <SettingsGroup title="Platform Storage" icon={<LuCloud />}>
        <div className="space-y-6">
           <ToggleRow label="Cloud Sync" desc="Automatic backup of progress." checked />
           <button className="w-full py-5 rounded-2xl bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] hover:bg-white/10 transition-all">Clear Arena Cache</button>
        </div>
     </SettingsGroup>
  </div>
)

const PerformanceSection = () => (
  <div className="space-y-10">
     <div className="grid grid-cols-3 gap-8">
        <PerfMetric label="Current FPS" value="120" icon={<LuActivity />} />
        <PerfMetric label="Current Ping" value="18ms" icon={<LuZap />} />
        <PerfMetric label="GPU Load" value="42%" icon={<LuZap />} />
     </div>
     <SettingsGroup title="Engine Stats" icon={<LuInfo />}>
        <div className="grid grid-cols-2 gap-12">
           <AboutInfoRow label="Browser" value="Chrome 122" />
           <AboutInfoRow label="Server Region" value="Asia-South" />
        </div>
     </SettingsGroup>
  </div>
)

const SupportSection = () => (
  <div className="grid grid-cols-3 gap-8">
     <SupportBox icon={<LuCircleHelp />} label="Help Center" desc="Guides & Wiki" />
     <SupportBox icon={<LuMessageSquare />} label="Report Bug" desc="Visual or Logic" />
     <SupportBox icon={<FaDiscord />} label="Elite Discord" desc="Official Hub" />
  </div>
)

// --- ATOMIC COMPONENTS ---

const NavButton = ({ icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-5 px-6 py-5 rounded-[1.5rem] transition-all duration-500 relative group ${active ? 'bg-[#3A8DFF]/20 text-[#3A8DFF] shadow-[inset_0_0_30px_rgba(58,141,255,0.15)] border border-blue-500/20' : 'text-slate-500 hover:text-slate-100'}`}
  >
     {active && <motion.div layoutId="nav-indicator" className="absolute left-[-2px] w-2 h-10 bg-[#3A8DFF] rounded-r-full shadow-[0_0_20px_#3A8DFF]" />}
     <span className={`text-[2rem] ${active ? 'drop-shadow-[0_0_12px_currentColor]' : ''}`}>{icon}</span>
     <span className="text-[11px] font-black uppercase tracking-[0.2em]">{label}</span>
  </button>
)

const SettingsGroup = ({ title, icon, children, className = '' }: any) => (
  <div className={`glass-card p-12 rounded-[4rem] border border-white/10 bg-white/[0.02] shadow-2xl relative group ${className}`}>
     <div className="flex items-center gap-5 mb-10 border-b border-white/5 pb-8">
        <span className="text-[#3A8DFF] text-3xl">{icon}</span>
        <h3 className="text-[2.2rem] font-black italic uppercase tracking-tighter text-white">{title}</h3>
     </div>   
     {children}
  </div>
)

const ToggleRow = ({ label, desc, checked = false, onChange }: any) => (
  <div className="flex items-center justify-between">
     <div className="flex flex-col gap-2">
        <h4 className="text-[1.3rem] font-black italic uppercase tracking-widest text-white">{label}</h4>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{desc}</p>
     </div>
     <Switch checked={checked} onChange={(_, value) => onChange?.(value)} sx={{ '& .MuiSwitch-switchBase.Mui-checked': { color: '#3A8DFF' }, '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#3A8DFF' } }} />
  </div>
)

const OptionSelector = ({ label, options, current }: any) => (
  <div className="flex flex-col gap-5">
     <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{label}</span>
     <div className="flex gap-4">
        {options.map((opt: string) => (
           <button key={opt} className={`flex-1 py-4 rounded-xl border-2 font-black uppercase text-xs transition-all ${opt === current ? 'bg-[#3A8DFF]/20 border-[#3A8DFF] text-[#3A8DFF] shadow-lg' : 'bg-white/5 border-white/5 text-slate-600 hover:text-white'}`}>{opt}</button>
        ))}
     </div>
  </div>
)

const VolumeSlider = ({ label, value, onChange, color }: any) => (
  <div>
     <div className="flex justify-between mb-5">
        <span className="text-[11px] font-black uppercase text-slate-500 italic">{label}</span>
        <span className="font-black italic text-2xl" style={{ color }}>{Math.round(value * 100)}%</span>
     </div>
     <Slider value={value * 100} onChange={onChange} sx={{ color, height: 10, '& .MuiSlider-thumb': { width: 28, height: 28, border: '6px solid #05070E' } }} />
  </div>
)

const StatSummaryCard = ({ label, value, icon }: any) => (
  <div className="glass-card p-10 rounded-[3.5rem] border border-white/5 flex flex-col items-center text-center gap-4 group hover:bg-white/[0.04] transition-all duration-500">
     <div className="w-20 h-20 rounded-[2.5rem] bg-white/5 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform duration-500 shadow-2xl">{icon}</div>
     <div className="flex flex-col gap-1">
        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
        <span className="text-[2.5rem] font-black italic text-white tracking-tighter leading-none">{value}</span>
     </div>
  </div>
)

const InfoRow = ({ label, value, editable = false }: any) => (
  <div className="flex items-center justify-between">
     <div className="flex flex-col">
        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
        <span className="text-xl font-black italic uppercase text-white mt-1">{value}</span>
     </div>
     {editable && <button className="text-[10px] font-black text-[#3A8DFF] uppercase tracking-widest border-b border-[#3A8DFF]/20">Edit</button>}
  </div>
)

const SocialLink = ({ icon, label, status, action = false }: any) => (
  <div className="flex items-center justify-between p-6 rounded-3xl bg-white/[0.03] border border-white/5 hover:bg-white/5 transition-all cursor-pointer group shadow-xl">
     <div className="flex items-center gap-6">
        <div className="text-4xl group-hover:scale-110 transition-transform">{icon}</div>
        <div className="flex flex-col">
           <span className="text-xs font-black italic uppercase text-slate-500">{label}</span>
           <span className={`text-base font-black italic uppercase tracking-tighter mt-1 ${action ? 'text-[#3A8DFF]' : 'text-white'}`}>{status}</span>
        </div>
     </div>
     <LuChevronRight className="text-slate-800 group-hover:text-white transition-all transform group-hover:translate-x-1" />
  </div>
)

const ThemeCard = ({ name, color, active = false }: any) => (
  <div className={`p-8 rounded-[2.5rem] border-2 flex flex-col items-center gap-5 cursor-pointer transition-all duration-500 ${active ? 'bg-[#3A8DFF]/10 border-[#3A8DFF] shadow-2xl' : 'bg-white/5 border-white/5 hover:border-white/20'}`}>
     <div className={`w-20 h-20 rounded-[1.5rem] ${color} shadow-2xl border-4 border-white/10`} />
     <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-[#3A8DFF]' : 'text-slate-500'}`}>{name}</span>
  </div>
)

const PerfMetric = ({ label, value, icon }: any) => (
  <div className="glass-card p-10 rounded-[3rem] border border-white/5 bg-white/[0.01] flex flex-col items-center gap-4">
     <div className="text-4xl">{icon}</div>
     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
     <span className="text-5xl font-black italic text-white tracking-tighter">{value}</span>
  </div>
)

const SupportBox = ({ icon, label, desc }: any) => (
  <div className="glass-card p-10 rounded-[3rem] border border-white/5 bg-white/[0.02] flex flex-col items-center text-center gap-4 hover:bg-white/[0.05] transition-all cursor-pointer group shadow-2xl">
     <div className="w-20 h-20 rounded-[2rem] bg-white/5 flex items-center justify-center text-4xl text-blue-500 group-hover:scale-110 transition-transform border-2 border-white/5 shadow-inner">{icon}</div>
     <h4 className="text-xl font-black italic uppercase tracking-tighter text-white">{label}</h4>
     <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{desc}</p>
  </div>
)

const AboutInfoRow = ({ label, value }: any) => (
  <div className="flex items-center justify-between">
     <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{label}</span>
     <span className="text-xs font-black text-white italic tracking-widest">{value}</span>
  </div>
)

export default SettingsScreen
