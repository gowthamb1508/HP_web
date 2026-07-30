import { useState, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import SplashScreen from './screens/SplashScreen'
import LoginScreen from './screens/LoginScreen'
import Dashboard from './screens/Dashboard'
import GameSelection from './screens/GameSelection'
import StatsScreen from './screens/StatsScreen'
import AchievementsScreen from './screens/AchievementsScreen'
import SettingsScreen from './screens/SettingsScreen'

import { useGameStore } from './services/store'
import { audioManager } from './services/audio'

// Lazy Load Games for optimization
const HandCricket = lazy(() => import('./screens/games/HandCricket'))
const RockPaperScissors = lazy(() => import('./screens/games/RockPaperScissors'))
// const FingerDuel = lazy(() => import('./screens/games/FingerDuel'))
const TicTacToe = lazy(() => import('./screens/games/TicTacToe'))
const TapChallenge = lazy(() => import('./screens/games/TapChallenge'))
const FootballTap = lazy(() => import('./screens/games/FootballTap'))
const PaperToss = lazy(() => import('./screens/games/PaperToss'))
const BasketballShoot = lazy(() => import('./screens/games/BasketballShoot'))
const FruitSlice = lazy(() => import('./screens/games/FruitSlice'))
const BalloonPop = lazy(() => import('./screens/games/BalloonPop'))
const ThumbWar = lazy(() => import('./screens/games/ThumbWar'))

const GameSuspense = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={
    <div className="fixed inset-0 flex items-center justify-center bg-premium-dark z-[100]">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="font-black italic tracking-widest text-blue-500">LOADING ARENA...</span>
      </div>
    </div>
  }>
    {children}
  </Suspense>
)

function App() {
  const [currentScreen, setCurrentScreen] = useState<'splash' | 'login' | 'home' | 'game-selection' | 'stats' | 'achievements' | 'settings'>('splash')
  const { user, currentGame, setCurrentGame, settings } = useGameStore()

  useEffect(() => {
    // Clear any previous game state on app mount to ensure proper flow
    setCurrentGame(null);

    // Initial Audio Setup
    audioManager.setMusicVolume(settings.musicVolume)
    audioManager.setSfxVolume(settings.sfxVolume)

    const timer = setTimeout(() => {
      if (user) {
        setCurrentScreen('home')
        audioManager.playMusic()
      } else {
        setCurrentScreen('login')
      }
    }, 3000)

    return () => clearTimeout(timer)
  }, [user, settings.musicVolume, settings.sfxVolume])

  const navigateTo = (screen: 'splash' | 'login' | 'home' | 'game-selection' | 'stats' | 'achievements' | 'settings') => {
    audioManager.playSfx('click')
    setCurrentScreen(screen)
  }

  const handleGameSelect = (gameId: string) => {
    audioManager.playSfx('click')
    setCurrentGame(gameId)
  }

  const handleBackFromGame = () => {
    audioManager.playSfx('click')
    setCurrentGame(null)
  }

  return (
    <div className={`w-full h-full relative overflow-hidden ${settings.isDarkMode ? 'bg-premium-dark' : 'bg-slate-100 text-slate-900'}`}>
      <AnimatePresence mode="wait">
        {currentScreen === 'splash' && <SplashScreen key="splash" />}

        {currentScreen === 'login' && (
          <LoginScreen key="login" onLogin={() => navigateTo('home')} />
        )}

        {currentScreen === 'home' && !currentGame && (
          <Dashboard
            key="home"
            onStartGame={() => navigateTo('game-selection')}
            onShowStats={() => navigateTo('stats')}
            onShowAchievements={() => navigateTo('achievements')}
            onShowSettings={() => navigateTo('settings')}
          />
        )}

        {currentScreen === 'game-selection' && !currentGame && (
          <GameSelection
            key="game-selection"
            onBack={() => navigateTo('home')}
            onSelectGame={handleGameSelect}
          />
        )}

        {currentScreen === 'stats' && (
          <StatsScreen key="stats" onBack={() => navigateTo('home')} />
        )}

        {currentScreen === 'achievements' && (
          <AchievementsScreen key="achievements" onBack={() => navigateTo('home')} />
        )}

        {currentScreen === 'settings' && (
          <SettingsScreen key="settings" onBack={() => navigateTo('home')} />
        )}

        {/* Games Mapping with Suspense */}
        <GameSuspense>
          {currentGame === 'cricket' && <HandCricket key="cricket" onBack={handleBackFromGame} />}
          {currentGame === 'rps' && <RockPaperScissors key="rps" onBack={handleBackFromGame} />}
          {currentGame === 'duel' && <ThumbWar key="thumbwar" onBack={handleBackFromGame} />}
          {currentGame === 'tictactoe' && <TicTacToe key="tictactoe" onBack={handleBackFromGame} />}
          {currentGame === 'tap' && <TapChallenge key="tap" onBack={handleBackFromGame} />}
          {currentGame === 'football' && <FootballTap key="football" onBack={handleBackFromGame} />}
          {currentGame === 'toss' && <PaperToss key="toss" onBack={handleBackFromGame} />}
          {currentGame === 'basketball' && <BasketballShoot key="basketball" onBack={handleBackFromGame} />}
          {currentGame === 'fruit' && <FruitSlice key="fruit" onBack={handleBackFromGame} />}
          {currentGame === 'balloon' && <BalloonPop key="balloon" onBack={handleBackFromGame} />}
        </GameSuspense>
      </AnimatePresence>
    </div>
  )
}

export default App
