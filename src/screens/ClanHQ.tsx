import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LuShield, LuUsers, LuTrophy, LuMessageSquare,
  LuZap, LuSword, LuCrown, LuSettings, LuChevronRight,
   LuFlame, LuTarget
} from 'react-icons/lu';
import { FaFlag } from 'react-icons/fa';
import { useGameStore } from '../services/store';
import BackgroundManager from '../components/backgrounds/BackgroundManager';
import PremiumButton from '../components/game/PremiumButton';

interface ClanHQProps {
  onBack: () => void;
}

const ClanHQ: React.FC<ClanHQProps> = ({ onBack }) => {
  const { user, clans } = useGameStore();
  const [activeTab, setActiveTab] = useState<'lobby' | 'members' | 'boss' | 'war'>('lobby');
  const [showChat, setShowChat] = useState(false);

  const clan = clans.find(c => c.id === user?.clanId) || {
    name: "HANDPICKS ELITE",
    tag: "HP",
    level: 12,
    members: [1, 2, 3, 4, 5, 6, 7, 8],
    motto: "WE PLAY TO RULE THE ARENA",
    trophies: 28500
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#05070E] overflow-hidden flex flex-col">
      {/* Background with Stadium Vibe */}
      <BackgroundManager gameId="cricket" variant="normal" />

      {/* 3D-ish Overlay Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-blue-900/10 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Floating Holograms */}
        <motion.div
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 5, repeat: Infinity }}
          className="absolute top-40 left-1/4 w-64 h-64 bg-blue-500/10 blur-[80px] rounded-full"
        />
      </div>

      {/* --- TOP BAR --- */}
      <header className="relative z-50 p-6 flex justify-between items-center bg-gradient-to-b from-black/40 to-transparent backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-all">
            <LuChevronRight className="rotate-180" />
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.5)]">
              <FaFlag className="text-white text-2xl" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-2xl font-black italic tracking-tighter uppercase leading-none">
                [{clan.tag}] {clan.name}
              </h1>
              <span className="text-[10px] font-black text-blue-400 tracking-[0.3em] mt-1 uppercase">CLAN HEADQUARTERS LVL.{clan.level}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
           <HeaderStat icon={<LuTrophy className="text-gold-500" />} value={clan.trophies.toLocaleString()} label="TROPHIES" />
           <HeaderStat icon={<LuUsers className="text-blue-400" />} value={clan.members.length.toString()} label="MEMBERS" />
           <button className="w-12 h-12 rounded-2xl glass-card flex items-center justify-center border border-white/10 hover:border-white/20 transition-all">
              <LuSettings />
           </button>
        </div>
      </header>

      {/* --- MAIN HQ AREA (3D Lobby Simulation) --- */}
      <main className="flex-1 relative">
         {/* Live Member Avatars (Interactive Lobby) */}
         <div className="absolute inset-0 flex items-center justify-center">
            {/* The "Center" of the HQ */}
            <div className="relative w-full h-full max-w-7xl">
               {/* Clan Mascot / Flag */}
               <motion.div
                 animate={{ rotateY: [0, 10, -10, 0] }}
                 transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20"
               >
                  <LuShield size={500} className="text-blue-500/20" />
               </motion.div>

               {/* Randomly Placed Members (Standing in HQ) */}
               <MemberAvatar x="25%" y="60%" delay={0} name="ProShooter" />
               <MemberAvatar x="75%" y="60%" delay={1} name="HandPicksBot" isBot />
               <MemberAvatar x="45%" y="75%" delay={0.5} name="MVP_King" />
               <MemberAvatar x="60%" y="70%" delay={1.5} name="SlamDunk" />

               {/* Giant LED Screen in BG */}
               <div className="absolute top-20 left-1/2 -translate-x-1/2 w-2/3 h-48 glass-card rounded-[2rem] border-2 border-white/5 overflow-hidden shadow-2xl opacity-80">
                  <div className="absolute inset-0 bg-blue-900/10 animate-pulse" />
                  <div className="p-8 flex flex-col items-center justify-center h-full">
                     <span className="text-[10px] font-black text-slate-500 tracking-[0.5em] mb-4">CLAN EVENT LIVE</span>
                     <h2 className="text-4xl font-black italic text-white uppercase tracking-tighter">THE COLOSSUS BOSS FIGHT</h2>
                     <div className="flex gap-4 mt-6">
                        <span className="px-4 py-1 bg-red-600 rounded-lg text-[10px] font-black italic">WEEKEND EVENT</span>
                        <span className="px-4 py-1 bg-white/10 rounded-lg text-[10px] font-black italic">ENDS IN 14:22:10</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* Interaction Hover Panels */}
         <div className="absolute bottom-10 left-10 flex gap-6">
            <HQAction icon={<LuSword />} label="CLAN WAR" active={activeTab === 'war'} onClick={() => setActiveTab('war')} />
            <HQAction icon={<LuFlame />} label="BOSS RAID" active={activeTab === 'boss'} onClick={() => setActiveTab('boss')} />
            <HQAction icon={<LuUsers />} label="ROSTER" active={activeTab === 'members'} onClick={() => setActiveTab('members')} />
         </div>

         {/* Chat Dock */}
         <div className="absolute bottom-10 right-10 flex flex-col items-end gap-4">
            <AnimatePresence>
               {showChat && (
                  <motion.div
                    initial={{ y: 20, opacity: 0, scale: 0.9 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    exit={{ y: 20, opacity: 0, scale: 0.9 }}
                    className="w-80 h-96 glass-card rounded-[2rem] border-2 border-white/10 overflow-hidden flex flex-col mb-4 shadow-2xl"
                  >
                     <div className="p-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest">Clan Communications</span>
                        <LuUsers size={12} className="text-blue-400" />
                     </div>
                     <div className="flex-1 p-4 overflow-y-auto space-y-4">
                        <ChatMessage user="ProShooter" msg="Who wants to play Hand Cricket?" />
                        <ChatMessage user="MVP_King" msg="I'm ready for the Boss Raid!" isMe />
                        <ChatMessage user="SlamDunk" msg="Let's push for top 10 this season." />
                     </div>
                     <div className="p-4 bg-black/20 border-t border-white/5 flex gap-2">
                        <input className="flex-1 bg-white/5 rounded-xl px-4 py-2 text-xs outline-none border border-white/5 focus:border-blue-500/50 transition-all" placeholder="Message members..." />
                        <button className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center"><LuZap size={14} /></button>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
            <button
              onClick={() => setShowChat(!showChat)}
              className="w-16 h-16 rounded-[1.5rem] glass-card flex items-center justify-center border border-white/10 hover:border-blue-500/30 transition-all shadow-2xl relative group"
            >
               <LuMessageSquare className="group-hover:text-blue-400 transition-colors" />
               <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full border-2 border-[#05070E]" />
            </button>
         </div>
      </main>

      {/* Tabs Overlay (Members / Boss / War) */}
      <AnimatePresence>
         {activeTab !== 'lobby' && (
            <motion.div
               initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
               className="fixed inset-0 z-[60] bg-[#05070E]/95 backdrop-blur-2xl p-10 flex flex-col items-center"
            >
               <div className="w-full max-w-6xl flex flex-col h-full">
                  <div className="flex justify-between items-center mb-10">
                     <h2 className="text-5xl font-black italic tracking-tighter uppercase">{activeTab} TERMINAL</h2>
                     <button onClick={() => setActiveTab('lobby')} className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:bg-white/10">
                        <LuChevronRight className="rotate-90" />
                     </button>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                     {activeTab === 'members' && <MembersList clan={clan} />}
                     {activeTab === 'boss' && <BossRaidView />}
                  </div>
               </div>
            </motion.div>
         )}
      </AnimatePresence>
    </div>
  );
};

const HeaderStat = ({ icon, value, label }: any) => (
  <div className="glass-card px-6 py-2 rounded-2xl border border-white/10 flex items-center gap-4">
     <div className="text-xl">{icon}</div>
     <div className="flex flex-col">
        <span className="text-sm font-black italic leading-none">{value}</span>
        <span className="text-[8px] font-black text-slate-500 tracking-widest mt-0.5">{label}</span>
     </div>
  </div>
);

const MemberAvatar = ({ x, y, delay, name, isBot }: any) => (
  <motion.div
    initial={{ scale: 0, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ delay, type: 'spring' }}
    style={{ left: x, top: y }}
    className="absolute flex flex-col items-center group cursor-pointer"
  >
     <div className="relative mb-3">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-20 h-20 rounded-3xl border-2 border-blue-500 p-0.5 shadow-2xl relative z-10 bg-[#05070E] overflow-hidden"
        >
           <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`} className="w-full h-full object-cover" />
           <div className="absolute inset-0 bg-gradient-to-t from-blue-500/20 to-transparent" />
        </motion.div>
        {/* Interaction Menu on Hover */}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 hidden group-hover:flex flex-col gap-2 z-50">
           <AvatarAction icon={<LuZap />} label="Challenge" />
           <AvatarAction icon={<LuTarget />} label="Spectate" />
        </div>
        {/* Status Indicator */}
        <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-[#05070E]" />
     </div>
     <span className="text-[10px] font-black italic tracking-widest text-white/60 bg-black/40 px-3 py-1 rounded-full border border-white/5 uppercase">
        {isBot && "NEURAL "} {name}
     </span>
  </motion.div>
);

const AvatarAction = ({ icon, label }: any) => (
  <button className="whitespace-nowrap px-4 py-2 glass-card rounded-xl border border-white/10 flex items-center gap-3 hover:bg-blue-600 transition-all shadow-2xl">
     {icon} <span className="text-[9px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

const HQAction = ({ icon, label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`px-10 py-5 rounded-[2rem] border-2 transition-all flex items-center gap-4 shadow-2xl ${active ? 'bg-blue-600 border-blue-400 scale-105' : 'glass-card border-white/10 hover:border-white/20'}`}
  >
     <div className="text-2xl">{icon}</div>
     <span className="text-sm font-black italic uppercase tracking-widest">{label}</span>
  </button>
);

const ChatMessage = ({ user, msg, isMe }: any) => (
  <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
     <span className="text-[8px] font-black text-slate-500 mb-1 uppercase tracking-widest">{user}</span>
     <div className={`px-4 py-2 rounded-2xl text-[11px] font-medium max-w-[80%] ${isMe ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white/5 text-slate-300 rounded-tl-none border border-white/5'}`}>
        {msg}
     </div>
  </div>
);

const MembersList = ({ clan }: any) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
   {Array.from({ length: clan.members.length || 12 }).map((_, i) => (
        <div key={i} className="glass-card p-6 rounded-[2rem] border border-white/10 flex items-center gap-6 hover:bg-white/5 transition-all group">
           <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/5 overflow-hidden">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=member${i}`} alt="avatar" />
           </div>
           <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                 <span className="text-sm font-black italic uppercase">MEMBER_{i+100}</span>
                 <LuCrown size={12} className={i === 0 ? "text-gold-500" : "text-slate-600"} />
              </div>
              <div className="flex items-center gap-2">
                 <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '65%' }} />
                 </div>
                 <span className="text-[8px] font-black text-slate-500">LV.42</span>
              </div>
           </div>
           <button className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <LuMessageSquare size={14} />
           </button>
        </div>
     ))}
  </div>
);

const BossRaidView = () => (
  <div className="flex flex-col items-center py-10">
     <div className="relative mb-20">
        <motion.div
           animate={{ filter: ["hue-rotate(0deg)", "hue-rotate(90deg)", "hue-rotate(0deg)"] }}
           transition={{ duration: 5, repeat: Infinity }}
           className="text-[15rem] text-red-600 drop-shadow-[0_0_100px_rgba(220,38,38,0.5)]"
        >
           <LuSword />
        </motion.div>
        <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-center w-full">
           <h3 className="text-4xl font-black italic tracking-widest uppercase text-red-500">THE OVERLORD</h3>
           <div className="mt-4 w-96 h-3 bg-white/5 rounded-full overflow-hidden border border-white/10 mx-auto">
              <div className="h-full bg-red-600 shadow-[0_0_20px_red]" style={{ width: '75%' }} />
           </div>
           <span className="text-xs font-black italic text-white/40 mt-2 block">750,000 / 1,000,000 HP</span>
        </div>
     </div>

     <div className="grid grid-cols-1 md:grid-cols-3 gap-10 w-full">
        <BossStat label="CLAN DAMAGE" value="250K" icon={<LuFlame className="text-orange-500" />} />
        <BossStat label="RANKING" value="#04" icon={<LuTrophy className="text-gold-500" />} />
        <BossStat label="PARTICIPANTS" value="24/50" icon={<LuUsers className="text-blue-500" />} />
     </div>

   <PremiumButton label="ENTER BATTLE" onClick={() => {}} color="red" size="xl" className="mt-16 h-20 !rounded-[2rem] px-24" />
  </div>
);

const BossStat = ({ label, value, icon }: any) => (
  <div className="glass-card p-8 rounded-[2.5rem] border border-white/10 flex flex-col items-center">
     <div className="text-3xl mb-4">{icon}</div>
     <span className="text-sm font-black italic text-slate-500 uppercase tracking-widest mb-1">{label}</span>
     <span className="text-4xl font-black italic text-white">{value}</span>
  </div>
);

export default ClanHQ;
