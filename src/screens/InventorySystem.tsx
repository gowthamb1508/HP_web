import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LuSearch, LuFilter, LuPackage, LuZap, LuTarget,
   LuFlame, LuStar, LuChevronRight, LuTrash2
} from 'react-icons/lu';
import BackgroundManager from '../components/backgrounds/BackgroundManager';

interface InventorySystemProps {
  onBack: () => void;
}

type Category = 'all' | 'balls' | 'trails' | 'arenas' | 'emotes' | 'frames';

const InventorySystem: React.FC<InventorySystemProps> = ({ onBack }) => {
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', label: 'All Items', icon: <LuPackage /> },
    { id: 'balls', label: 'Balls', icon: <LuTarget /> },
    { id: 'trails', label: 'Trails', icon: <LuFlame /> },
    { id: 'arenas', label: 'Arenas', icon: <LuStar /> },
    { id: 'emotes', label: 'Emotes', icon: <LuZap /> },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-[#05070E] overflow-hidden flex flex-col">
      <BackgroundManager gameId="basketball" variant="normal" />

      {/* --- HEADER --- */}
      <header className="relative z-10 p-10 flex justify-between items-center bg-black/40 backdrop-blur-xl border-b border-white/5 shadow-2xl">
         <div className="flex items-center gap-8">
            <button onClick={onBack} className="w-12 h-12 rounded-full glass-card flex items-center justify-center hover:bg-white/10 transition-all">
               <LuChevronRight className="rotate-180" />
            </button>
            <div className="flex flex-col">
               <h1 className="text-5xl font-black italic tracking-tighter uppercase leading-none">Inventory</h1>
               <span className="text-xs font-black text-blue-400 tracking-[0.4em] uppercase mt-2">Personal Arsenal & Collection</span>
            </div>
         </div>

         <div className="flex items-center gap-6">
            <div className="relative w-80 group">
               <LuSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
               <input
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-14 pr-6 text-sm outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-600 font-bold"
                 placeholder="Search collection..."
               />
            </div>
            <button className="w-14 h-14 rounded-2xl glass-card flex items-center justify-center border border-white/10 hover:bg-white/10 transition-all">
               <LuFilter />
            </button>
         </div>
      </header>

      {/* --- CONTENT --- */}
      <div className="flex-1 flex overflow-hidden">
         {/* Sidebar Navigation */}
         <aside className="w-80 p-8 border-r border-white/5 bg-black/20 overflow-y-auto">
            <div className="flex flex-col gap-4">
               {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id as Category)}
                    className={`w-full p-5 rounded-[1.5rem] border-2 flex items-center gap-5 transition-all ${activeCategory === cat.id ? 'bg-blue-600 border-blue-400 text-white shadow-lg' : 'glass-card border-white/5 text-slate-500 hover:text-white'}`}
                  >
                     <div className="text-2xl">{cat.icon}</div>
                     <span className="text-sm font-black italic uppercase tracking-widest">{cat.label}</span>
                  </button>
               ))}
            </div>

            <div className="mt-20 p-8 glass-card rounded-[2rem] border border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-20 h-20 bg-blue-600/10 blur-[40px]" />
               <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total Slots</span>
               <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-5xl font-black italic">42</span>
                  <span className="text-xl font-bold text-slate-700">/ 100</span>
               </div>
               <div className="mt-4 w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600" style={{ width: '42%' }} />
               </div>
            </div>
         </aside>

         {/* Main Grid */}
         <main className="flex-1 p-12 overflow-y-auto bg-black/40">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
               <InventoryItem rarity="legendary" name="Golden NBA" category="Ball" equipped />
               <InventoryItem rarity="epic" name="Neon Trail" category="Effect" />
               <InventoryItem rarity="rare" name="Ice Ball" category="Ball" />
               <InventoryItem rarity="common" name="Wooden Frame" category="UI" />
               {Array.from({ length: 16 }).map((_, i) => (
                  <InventoryItem key={i} rarity="rare" name={`Item #${i+100}`} category="Misc" />
               ))}
            </div>
         </main>
      </div>

      {/* --- PREVIEW BAR --- */}
      <footer className="relative z-10 p-10 bg-black/60 backdrop-blur-md flex justify-between items-center border-t border-white/5">
         <div className="flex items-center gap-10">
            <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center text-4xl shadow-2xl border-4 border-white/20">
               <LuTarget className="text-white" />
            </div>
            <div className="flex flex-col">
               <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-2">Equipped Ball Skin</span>
               <h3 className="text-3xl font-black italic tracking-tighter uppercase leading-none text-white">Golden NBA Legend</h3>
            </div>
         </div>

         <div className="flex gap-6">
            <button className="px-10 h-16 glass-card rounded-2xl border border-white/10 text-xs font-black uppercase tracking-widest hover:bg-white/5 transition-all">VIEW IN 3D</button>
            <button className="px-10 h-16 bg-blue-600 text-white rounded-2xl border border-white/20 font-black italic text-sm tracking-widest shadow-2xl hover:scale-105 transition-all">MANAGE CUSTOMIZATION</button>
         </div>
      </footer>
    </div>
  );
};

const InventoryItem = ({ rarity, name, category, equipped }: any) => (
  <motion.div
    whileHover={{ y: -5 }}
    className={`glass-card aspect-square rounded-[2rem] border-2 p-6 flex flex-col items-center justify-center relative group cursor-pointer transition-all ${equipped ? 'border-blue-500 bg-blue-600/10' : 'border-white/5 hover:border-white/20'}`}
  >
     {equipped && (
        <div className="absolute top-4 left-4 bg-blue-600 px-3 py-1 rounded-lg text-[7px] font-black uppercase tracking-widest shadow-xl">EQUIPPED</div>
     )}

     <div className="absolute top-4 right-4 flex gap-1">
        <div className={`w-2 h-2 rounded-full ${rarity === 'legendary' ? 'bg-gold-500 shadow-[0_0_10px_gold]' : rarity === 'epic' ? 'bg-purple-500 shadow-[0_0_10px_purple]' : 'bg-blue-500 shadow-[0_0_10px_blue]'}`} />
     </div>

     <div className="w-20 h-20 bg-white/5 rounded-[1.5rem] flex items-center justify-center mb-6 border border-white/5 group-hover:scale-110 transition-transform shadow-inner">
        <LuPackage className={`text-4xl ${rarity === 'legendary' ? 'text-gold-500' : rarity === 'epic' ? 'text-purple-400' : 'text-slate-600'}`} />
     </div>

     <div className="text-center">
        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest leading-none mb-1">{category}</span>
        <h4 className="text-[11px] font-black italic text-white uppercase tracking-tighter line-clamp-1">{name}</h4>
     </div>

     <div className="absolute inset-0 bg-black/80 rounded-[2rem] flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
        <button className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg"><LuZap size={14} /></button>
        <button className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shadow-lg"><LuTrash2 size={14} /></button>
     </div>
  </motion.div>
);

export default InventorySystem;
