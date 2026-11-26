import { motion } from 'framer-motion'
import { FaGoogle, FaApple, FaPhone, FaUserSecret } from 'react-icons/fa'
import { useGameStore } from '../services/store'

interface LoginScreenProps {
  onLogin: () => void
}

const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const { setUser } = useGameStore()

  const handleGuestLogin = () => {
    setUser({
      id: 'guest-' + Math.random().toString(36).substring(2, 9),
      name: 'Gowtham',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Gowtham',
      xp: 840,
      level: 42,
      division: 'Elite League Master',
      arenaDays: 156,
      diamonds: 1250,
      winRatio: 76.2,
      joinedDate: 'October 2023',
      country: 'India',
      rank: 48,
      clanId: null,
      seasonPassXp: 0,
      stats: {
        gamesPlayed: 142,
        wins: 84,
        coins: 1450,
        highScores: {},
        perfectSwishes: {},
        highestCombos: {}
      },
      inventory: [],
      equipped: {
        ball: null,
        trail: null,
        frame: null,
        title: null,
        arena: null,
      },
      questProgress: {},
      achievements: [],
      notifications: [],
      dailyRewards: { lastClaimed: null, streak: 0 }
    })
    onLogin()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[50] flex items-center justify-center bg-[#020617] p-4 overflow-hidden"
    >
      {/* Stadium Background Overlay */}
      <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=2069&auto=format&fit=crop')] bg-cover bg-center" />
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]" />

      <div className="max-w-md w-full relative z-10">
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="glass-card rounded-[4rem] p-10 md:p-14 border border-white/10 text-center shadow-[0_0_100px_rgba(0,0,0,0.5)]"
        >
          {/* Logo Badge */}
          <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl mx-auto flex items-center justify-center mb-10 shadow-2xl border-t-2 border-white/20 rotate-3 group hover:rotate-0 transition-transform">
            <span className="text-4xl font-black italic text-white drop-shadow-lg">HP</span>
          </div>

          <div className="mb-14">
            <h2 className="text-5xl font-black italic tracking-tighter text-white uppercase leading-none mb-4">
              WELCOME <br />
              <span className="text-blue-500">BACK!</span>
            </h2>
            <div className="h-1 w-16 bg-white/10 mx-auto rounded-full" />
            <p className="mt-4 text-slate-400 font-bold text-xs uppercase tracking-[0.3em]">Identity Authentication Required</p>
          </div>

          <div className="space-y-4">
            <SocialPill
              icon={<FaGoogle className="text-red-500" />}
              label="Google Account"
              onClick={() => {}}
              delay={0.1}
            />
            <SocialPill
              icon={<FaApple className="text-white" />}
              label="Apple ID"
              onClick={() => {}}
              delay={0.2}
            />
            <SocialPill
              icon={<FaPhone className="text-green-500" />}
              label="Phone Number"
              onClick={() => {}}
              delay={0.3}
            />

            <div className="relative py-8 flex items-center justify-center">
              <div className="absolute inset-x-0 h-px bg-white/5" />
              <span className="relative z-10 bg-transparent px-4 text-[10px] font-black text-slate-600 uppercase tracking-widest">Or Secure Session</span>
            </div>

            <SocialPill
              icon={<FaUserSecret className="text-blue-400" />}
              label="Guest Entrance"
              primary
              onClick={handleGuestLogin}
              delay={0.4}
            />
          </div>

          <p className="text-center mt-12 text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-loose max-w-[240px] mx-auto">
            By authenticating, you accept the <span className="text-white">Neural Protocols</span> and <span className="text-white">Arena Guidelines</span>.
          </p>
        </motion.div>
      </div>
    </motion.div>
  )
}

const SocialPill = ({ icon, label, onClick, primary = false, delay }: any) => (
  <motion.button
    initial={{ x: -20, opacity: 0 }}
    animate={{ x: 0, opacity: 1 }}
    transition={{ delay }}
    whileHover={{ scale: 1.02, x: 5 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`w-full flex items-center gap-6 px-8 py-5 rounded-[2rem] font-black italic tracking-tighter uppercase transition-all shadow-xl ${
      primary
        ? 'bg-blue-600 text-white shadow-blue-500/20 border-t-2 border-white/20'
        : 'bg-white/5 border border-white/10 hover:bg-white/10 text-white'
    }`}
  >
    <span className="text-2xl drop-shadow-lg">{icon}</span>
    <span className="text-lg">{label}</span>
  </motion.button>
)

export default LoginScreen
