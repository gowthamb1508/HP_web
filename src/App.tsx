import { useState, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence } from 'framer-motion'
import SplashScreen from './screens/SplashScreen'
import LoginScreen from './screens/LoginScreen'
import Dashboard from './screens/Dashboard'
import GameSelection from './screens/GameSelection'
import StatsScreen from './screens/StatsScreen'
import AchievementsScreen from './screens/AchievementsScreen'
import SettingsScreen from './screens/SettingsScreen'
import GameModeSelection from './screens/GameModeSelection'

// Ecosystem Screens
const ClanHQ = lazy(() => import('./screens/ClanHQ'))
const TournamentSystem = lazy(() => import('./screens/TournamentSystem'))
const SeasonPass = lazy(() => import('./screens/SeasonPass'))
const InventorySystem = lazy(() => import('./screens/InventorySystem'))
const QuestSystem = lazy(() => import('./screens/QuestSystem'))

import { useGameStore } from './services/store'
import { audioManager } from './services/audio'

// Lazy Load Games
const HandCricket = lazy(() => import('./screens/games/HandCricket'))
const RockPaperScissors = lazy(() => import('./screens/games/RockPaperScissors'))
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
    <div className="fixed inset-0 flex items-center justify-center bg-[#05070E] z-[100]">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <span className="font-black italic tracking-widest text-blue-500">LOADING ARENA...</span>
      </div>
    </div>
  }>
    {children}
  </Suspense>
)

export type ScreenType = 'splash' | 'login' | 'home' | 'game-selection' | 'mode-selection' | 'playing' | 'stats' | 'achievements' | 'settings' | 'clan' | 'tournament' | 'season-pass' | 'inventory' | 'quests';

function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('splash')
  const { currentGame, currentMode, setCurrentGame, setCurrentMode, settings } = useGameStore()

  useEffect(() => {
    setCurrentGame(null);
    setCurrentMode(null);
  }, [setCurrentGame, setCurrentMode])

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentScreen(useGameStore.getState().user ? 'home' : 'login')
    }, 3000)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    audioManager.setMusicVolume(settings.musicVolume)
    audioManager.setSfxVolume(settings.sfxVolume)
    audioManager.setMuted(settings.muteAll)
    audioManager.stopMusic()
  }, [settings.musicVolume, settings.sfxVolume, settings.muteAll])

  const navigateTo = (screen: ScreenType) => {
    audioManager.playSfx('click')
    setCurrentScreen(screen)
  }

  const handleGameSelect = (gameId: string) => {
    audioManager.playSfx('click')
    setCurrentGame(gameId)
    setCurrentScreen('mode-selection')
  }

  const handleModeSelect = (modeId: string) => {
    audioManager.playSfx('score')
    setCurrentMode(modeId)
    setCurrentScreen('playing')
  }

  return (
    <div className={`w-full h-full relative overflow-hidden bg-[#05070E]`}>
      <AnimatePresence>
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
            onSelectGame={handleGameSelect}
            onNavigate={(screen) => navigateTo(screen as ScreenType)}
          />
        )}

        {currentScreen === 'game-selection' && !currentGame && (
          <GameSelection
            key="game-selection"
            onBack={() => navigateTo('home')}
            onSelectGame={handleGameSelect}
          />
        )}

        {currentScreen === 'mode-selection' && currentGame && !currentMode && (
          <GameModeSelection
            key="mode-selection"
            gameId={currentGame}
            onBack={() => { setCurrentGame(null); navigateTo('game-selection'); }}
            onStart={handleModeSelect}
          />
        )}

        {currentScreen === 'stats' && <StatsScreen key="stats" onBack={() => navigateTo('home')} />}
        {currentScreen === 'achievements' && <AchievementsScreen key="achievements" onBack={() => navigateTo('home')} />}
        {currentScreen === 'settings' && <SettingsScreen key="settings" onBack={() => navigateTo('home')} />}

        {/* Ecosystem Lazy Screens */}
        {currentScreen === 'clan' && <GameSuspense><ClanHQ key="clan" onBack={() => navigateTo('home')} /></GameSuspense>}
        {currentScreen === 'tournament' && <GameSuspense><TournamentSystem key="tournament" onBack={() => navigateTo('home')} /></GameSuspense>}
        {currentScreen === 'season-pass' && <GameSuspense><SeasonPass key="season" onBack={() => navigateTo('home')} /></GameSuspense>}
        {currentScreen === 'inventory' && <GameSuspense><InventorySystem key="inventory" onBack={() => navigateTo('home')} /></GameSuspense>}
        {currentScreen === 'quests' && <GameSuspense><QuestSystem key="quests" onBack={() => navigateTo('home')} /></GameSuspense>}

        {currentScreen === 'playing' && currentGame && currentMode && (
          <GameSuspense key="playing">
            {currentGame === 'cricket' && <HandCricket onBack={() => navigateTo('home')} />}
            {currentGame === 'rps' && <RockPaperScissors onBack={() => navigateTo('home')} />}
            {currentGame === 'duel' && <ThumbWar onBack={() => navigateTo('home')} />}
            {currentGame === 'tictactoe' && <TicTacToe onBack={() => navigateTo('home')} />}
            {currentGame === 'tap' && <TapChallenge onBack={() => navigateTo('home')} />}
            {currentGame === 'football' && <FootballTap onBack={() => navigateTo('home')} />}
            {currentGame === 'toss' && <PaperToss onBack={() => navigateTo('home')} />}
            {currentGame === 'basketball' && <BasketballShoot onBack={() => navigateTo('home')} />}
            {currentGame === 'fruit' && <FruitSlice onBack={() => navigateTo('home')} />}
            {currentGame === 'balloon' && <BalloonPop onBack={() => navigateTo('home')} />}
          </GameSuspense>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
