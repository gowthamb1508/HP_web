import { motion } from 'framer-motion'

const SplashScreen = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020617] overflow-hidden"
    >
      {/* Stadium Background Overlay */}
      <div className="absolute inset-0 z-0 opacity-60 bg-[url('https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]" />

      {/* Atmospheric Particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
        {[...Array(30)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-blue-400 rounded-full opacity-20"
            initial={{
              x: Math.random() * 100 + "%",
              y: "110%",
            }}
            animate={{
              y: "-10%",
              opacity: [0, 0.4, 0],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: Math.random() * 3 + 4,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: "circOut" }}
        className="relative z-20 flex flex-col items-center"
      >
        {/* Logo Section */}
        <div className="relative mb-12">
           <motion.div
             animate={{ rotate: 360 }}
             transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
             className="w-48 h-48 rounded-full border-2 border-dashed border-blue-500/20 flex items-center justify-center"
           />
           <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-7xl font-black text-white italic tracking-tighter drop-shadow-[0_0_30px_rgba(59,130,246,0.5)]">HP</span>
              <div className="h-1 w-12 bg-blue-500 rounded-full mt-2 animate-pulse" />
           </div>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center"
        >
          <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white uppercase italic italic">
            HAND <span className="text-blue-500">PICKS</span>
          </h1>
          <p className="mt-4 text-slate-400 font-black tracking-[0.6em] uppercase text-[10px]">Premium Gaming Hub</p>
        </motion.div>
      </motion.div>

      {/* Loading Container */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-xs px-6 z-20 flex flex-col items-center">
         <div className="flex justify-between w-full mb-3">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Initialization</span>
            <span className="text-[10px] font-black text-blue-500">100%</span>
         </div>
         <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10 relative p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2.5, ease: "easeInOut" }}
              className="h-full bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600 rounded-full relative"
            >
               <motion.div
                 animate={{ x: ["-100%", "100%"] }}
                 transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                 className="absolute inset-0 bg-white/40 w-1/2 blur-lg"
               />
            </motion.div>
         </div>
         <motion.p
           animate={{ opacity: [0.4, 1, 0.4] }}
           transition={{ duration: 1.5, repeat: Infinity }}
           className="mt-4 text-slate-500 font-bold text-[8px] uppercase tracking-[0.4em]"
         >
           Synchronizing Neural Link...
         </motion.p>
      </div>
    </motion.div>
  )
}

export default SplashScreen
