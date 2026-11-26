import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
   LuTrophy, LuTimer, LuUsers, LuChevronRight, LuGlobe
} from 'react-icons/lu';
import { FaCoins, FaGem } from 'react-icons/fa';
import BackgroundManager from '../components/backgrounds/BackgroundManager';
import PremiumButton from '../components/game/PremiumButton';

interface TournamentSystemProps {
  onBack: () => void;
}

const TournamentSystem: React.FC<TournamentSystemProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'events' | 'brackets' | 'standings' | 'map'>('events');

  return (
    <div className="fixed inset-0 z-50 bg-[#05070E] overflow-hidden flex flex-col">
      <BackgroundManager gameId="cricket" variant="win" />

      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" />

      {/* --- HEADER --- */}
      <header className="relative z-10 p-10 flex justify-between items-end border-b border-white/5">
        <div className="flex flex-col gap-4">
           <button onClick={onBack} className="w-10 h-10 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-all mb-4">
              <LuChevronRight className="rotate-180" />
           </button>
           <h1 className="text-7xl font-black italic tracking-tighter uppercase leading-none">Tournaments</h1>
           <p className="text-blue-500 font-bold uppercase tracking-[0.5em] text-sm">Official Arena Championship Series</p>
        </div>

        <div className="flex gap-4">
           <TabBtn label="LIVE EVENTS" active={activeTab === 'events'} onClick={() => setActiveTab('events')} />
           <TabBtn label="MY BRACKETS" active={activeTab === 'brackets'} onClick={() => setActiveTab('brackets')} />
           <TabBtn label="WORLD MAP" active={activeTab === 'map'} onClick={() => setActiveTab('map')} />
           <TabBtn label="STANDINGS" active={activeTab === 'standings'} onClick={() => setActiveTab('standings')} />
        </div>
      </header>

      {/* --- CONTENT --- */}
      <main className="relative z-10 flex-1 overflow-y-auto p-12">
         <AnimatePresence mode="wait">
            {activeTab === 'events' && (
               <motion.div
                 key="events"
                 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                 className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
               >
                  <EventCard
                    title="ELITE BASKETBALL CUP"
                    type="GLOBAL"
                    players="2,450"
                    prize="50,000"
                    timeLeft="02:14:22"
                    color="blue"
                  />
                  <EventCard
                    title="CLAN WAR PREMIER"
                    type="REGIONAL"
                    players="50 Clans"
                    prize="2,500"
                    isDiamonds
                    timeLeft="14:55:01"
                    color="purple"
                  />
                  <EventCard
                    title="STREET CRICKET OPEN"
                    type="FRIENDS"
                    players="16"
                    prize="5,000"
                    timeLeft="00:45:10"
                    color="orange"
                  />
               </motion.div>
            )}

            {activeTab === 'brackets' && <BracketsView />}

            {activeTab === 'map' && <WorldMapView />}
         </AnimatePresence>
      </main>
    </div>
  );
};

const WorldMapView = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="relative w-full h-full min-h-[600px] flex items-center justify-center"
  >
     <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <LuGlobe size={800} className="text-blue-500 animate-pulse" />
     </div>

     <MapMarker x="25%" y="40%" label="North America" count="1.2k" color="blue" />
     <MapMarker x="50%" y="30%" label="Europe" count="850" color="purple" />
     <MapMarker x="75%" y="45%" label="Asia East" count="2.4k" color="red" />
     <MapMarker x="65%" y="65%" label="Asia South" count="3.1k" color="gold" active />
     <MapMarker x="35%" y="70%" label="South America" count="420" color="green" />
     <MapMarker x="80%" y="75%" label="Australia" count="150" color="orange" />

     <div className="absolute bottom-0 right-0 glass-card p-10 rounded-[3rem] border-2 border-white/5 max-w-sm">
        <h4 className="text-2xl font-black italic uppercase text-gold-500 mb-4">REGION: ASIA SOUTH</h4>
        <div className="space-y-4">
           <div className="flex justify-between items-center"><span className="text-[10px] font-black uppercase text-slate-500">LIVE ARENAS</span><span className="text-sm font-black italic">14 Active</span></div>
           <div className="flex justify-between items-center"><span className="text-[10px] font-black uppercase text-slate-500">PING LATENCY</span><span className="text-sm font-black italic text-green-400">18ms</span></div>
           <div className="flex justify-between items-center"><span className="text-[10px] font-black uppercase text-slate-500">TOP CLAN</span><span className="text-sm font-black italic text-blue-400">[HP] ELITE</span></div>
        </div>
      <PremiumButton label="SWITCH HUB" onClick={() => {}} color="blue" className="w-full h-14 mt-8 !rounded-2xl" />
     </div>
  </motion.div>
);

const MapMarker = ({ x, y, label, count, color, active }: any) => (
  <motion.div
    whileHover={{ scale: 1.2 }}
    style={{ left: x, top: y }}
    className="absolute cursor-pointer flex flex-col items-center group"
  >
     <div className={`w-8 h-8 rounded-full border-4 border-[#05070E] flex items-center justify-center relative transition-all
       ${color === 'blue' ? 'bg-blue-600 shadow-[0_0_20px_blue]' :
         color === 'purple' ? 'bg-purple-600 shadow-[0_0_20px_purple]' :
         color === 'red' ? 'bg-red-600 shadow-[0_0_20px_red]' :
         color === 'gold' ? 'bg-gold-500 shadow-[0_0_20px_gold]' :
         color === 'green' ? 'bg-green-600 shadow-[0_0_20px_green]' :
         'bg-orange-600 shadow-[0_0_20px_orange]'}
       ${active ? 'scale-125 ring-4 ring-white/20' : ''}
     `}>
        <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ backgroundColor: 'currentColor' }} />
     </div>
     <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-black/80 px-4 py-2 rounded-xl border border-white/10 backdrop-blur-md">
        <span className="text-[10px] font-black italic uppercase block">{label}</span>
        <span className="text-[8px] font-bold text-blue-400 uppercase tracking-widest">{count} Agents</span>
     </div>
  </motion.div>
);

const TabBtn = ({ label, active, onClick }: any) => (
  <button
    onClick={onClick}
    className={`px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all border-2 ${active ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : 'glass-card border-white/5 text-slate-500 hover:text-white'}`}
  >
     {label}
  </button>
);

const EventCard = ({ title, type, players, prize, timeLeft, color, isDiamonds }: any) => (
  <div className="glass-card rounded-[3rem] border-2 border-white/5 overflow-hidden group hover:border-white/20 transition-all flex flex-col shadow-2xl">
     <div className={`h-40 bg-gradient-to-br p-10 flex flex-col justify-end relative
       ${color === 'blue' ? 'from-blue-600/40 to-indigo-900/60' :
         color === 'purple' ? 'from-purple-600/40 to-indigo-900/60' :
         'from-orange-600/40 to-red-900/60'}
     `}>
        <div className="absolute top-6 right-6 px-4 py-1 bg-black/40 rounded-full text-[9px] font-black tracking-widest border border-white/10 uppercase">
           {type} EVENT
        </div>
        <h3 className="text-3xl font-black italic uppercase leading-none tracking-tighter group-hover:scale-105 transition-transform origin-left">{title}</h3>
     </div>

     <div className="p-10 flex-1 flex flex-col">
        <div className="grid grid-cols-2 gap-6 mb-10">
           <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Prize</span>
              <div className="flex items-center gap-2">
                 {isDiamonds ? <FaGem className="text-cyan-400" /> : <FaCoins className="text-yellow-500" />}
                 <span className="text-2xl font-black italic">{prize}</span>
              </div>
           </div>
           <div className="flex flex-col">
              <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Participants</span>
              <div className="flex items-center gap-2">
                 <LuUsers className="text-blue-400" />
                 <span className="text-2xl font-black italic">{players}</span>
              </div>
           </div>
        </div>

        <div className="flex items-center justify-between mt-auto">
           <div className="flex items-center gap-2 text-red-500">
              <LuTimer size={14} className="animate-pulse" />
              <span className="text-xs font-black italic uppercase">{timeLeft}</span>
           </div>
           <button className="px-8 py-3 bg-white text-black rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-500 hover:text-white transition-all shadow-xl">REGISTER</button>
        </div>
     </div>
  </div>
);

const BracketsView = () => (
  <div className="flex items-center justify-center h-full min-h-[600px] relative">
     <div className="flex gap-20 items-center">
        {/* Quarter Finals */}
        <div className="flex flex-col gap-10">
           <BracketMatch p1="ProShooter" p2="MVP_King" score1="24" score2="18" finished />
           <BracketMatch p1="SlamDunk" p2="HoopMaster" score1="12" score2="15" finished />
           <BracketMatch p1="NetSwish" p2="ArenaBoss" score1="18" score2="20" finished />
           <BracketMatch p1="HandPicks" p2="NeuralBot" active />
        </div>

        {/* Lines */}
        <div className="flex flex-col gap-[140px] opacity-20">
           <BracketLine />
           <BracketLine />
        </div>

        {/* Semi Finals */}
        <div className="flex flex-col gap-[160px]">
           <BracketMatch p1="ProShooter" p2="HoopMaster" active />
           <BracketMatch p1="ArenaBoss" p2="WAITING..." />
        </div>

        {/* Final */}
        <div className="flex flex-col justify-center pl-20">
           <div className="w-80 h-96 glass-card rounded-[4rem] border-4 border-gold-500/30 flex flex-col items-center justify-center relative bg-gold-500/5">
              <LuTrophy size={120} className="text-gold-500 drop-shadow-[0_0_50px_rgba(234,179,8,0.5)] mb-8" />
              <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-gold-500">GRAND FINALS</h4>
              <p className="mt-4 text-slate-500 font-bold uppercase text-[9px]">Awaiting Champion</p>
           </div>
        </div>
     </div>
  </div>
);

const BracketMatch = ({ p1, p2, score1, score2, active }: any) => (
  <div className={`w-64 glass-card rounded-3xl border-2 transition-all p-4 ${active ? 'border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.2)] scale-110' : 'border-white/5 opacity-80'}`}>
     <div className="flex justify-between items-center mb-2 px-2">
        <span className={`text-[10px] font-black uppercase ${score1 > score2 ? 'text-white' : 'text-slate-500'}`}>{p1}</span>
        {score1 && <span className="text-xs font-black italic">{score1}</span>}
     </div>
     <div className="h-px w-full bg-white/5 my-2" />
     <div className="flex justify-between items-center px-2">
        <span className={`text-[10px] font-black uppercase ${score2 > score1 ? 'text-white' : 'text-slate-500'}`}>{p2}</span>
        {score2 && <span className="text-xs font-black italic">{score2}</span>}
     </div>
     {active && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 px-3 py-0.5 rounded-full text-[8px] font-black uppercase">LIVE NOW</div>}
  </div>
);

const BracketLine = () => (
  <div className="w-20 h-[100px] border-y-2 border-r-2 border-white/20 rounded-r-3xl" />
);

export default TournamentSystem;
