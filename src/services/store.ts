import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  category: 'Beginner' | 'Pro' | 'Legendary'
}

interface User {
  id: string
  name: string
  avatar: string
  xp: number
  level: number
  division: string
  arenaDays: number
  diamonds: number
  winRatio: number
  joinedDate: string
  country: string
  rank: number
  stats: {
    gamesPlayed: number
    wins: number
    coins: number
    highScores: { [gameId: string]: number }
  }
  achievements: Achievement[]
}

interface Settings {
  musicVolume: number
  sfxVolume: number
  isDarkMode: boolean
  language: string
}

interface GameState {
  user: User | null
  currentGame: string | null
  settings: Settings
  setUser: (user: User | null) => void
  setCurrentGame: (gameId: string | null) => void
  addCoins: (amount: number) => void
  updateStats: (gameId: string, win: boolean, score?: number) => void
  unlockAchievement: (achievementId: string) => void
  updateSettings: (settings: Partial<Settings>) => void
  resetProgress: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      user: null,
      currentGame: null,
      settings: {
        musicVolume: 0.5,
        sfxVolume: 0.7,
        isDarkMode: true,
        language: 'en',
      },
      setUser: (user) => set({ user }),
      setCurrentGame: (gameId) => set({ currentGame: gameId }),
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),
      resetProgress: () => set({
        user: null,
        currentGame: null,
        settings: {
          musicVolume: 0.5,
          sfxVolume: 0.7,
          isDarkMode: true,
          language: 'en',
        }
      }),
      addCoins: (amount) => set((state) => {
        if (!state.user) return state;
        const newUser = {
          ...state.user,
          stats: { ...state.user.stats, coins: state.user.stats.coins + amount }
        };
        const achievements = checkAchievements(newUser);
        return { user: { ...newUser, achievements } };
      }),
      updateStats: (gameId, win, score = 0) => set((state) => {
        if (!state.user) return state

        const newHighScores = { ...state.user.stats.highScores }
        if (score > (newHighScores[gameId] || 0)) {
          newHighScores[gameId] = score
        }

        const xpGained = win ? 50 : 10
        const newXp = state.user.xp + xpGained
        const newLevel = Math.floor(newXp / 500) + 1

        const updatedUser: User = {
          ...state.user,
          xp: newXp,
          level: newLevel,
          stats: {
            ...state.user.stats,
            gamesPlayed: state.user.stats.gamesPlayed + 1,
            wins: state.user.stats.wins + (win ? 1 : 0),
            highScores: newHighScores
          }
        }

        const achievements = checkAchievements(updatedUser);
        return {
          user: {
            ...updatedUser,
            achievements
          }
        }
      }),
      unlockAchievement: (id) => set((state) => ({
        user: state.user ? {
          ...state.user,
          achievements: state.user.achievements.map(a =>
            a.id === id ? { ...a, unlocked: true } : a
          )
        } : null
      })),
    }),
    {
      name: 'hp-gaming-hub-storage',
    }
  )
)

function checkAchievements(user: User): Achievement[] {
  return user.achievements.map(ach => {
    if (ach.unlocked) return ach;

    let shouldUnlock = false;
    switch (ach.id) {
      case 'first_win':
        if (user.stats.wins >= 1) shouldUnlock = true;
        break;
      case 'veteran':
        if (user.stats.gamesPlayed >= 10) shouldUnlock = true;
        break;
      case 'centurion':
        if ((user.stats.highScores['cricket'] || 0) >= 100) shouldUnlock = true;
        break;
      case 'high_roller':
        if (user.stats.coins >= 1000) shouldUnlock = true;
        break;
      case 'pro_gamer':
        if (user.stats.wins >= 10) shouldUnlock = true;
        break;
      case 'rps_master':
        if ((user.stats.highScores['rps_streak'] || 0) >= 5) shouldUnlock = true;
        break;
    }

    return shouldUnlock ? { ...ach, unlocked: true } : ach;
  });
}
