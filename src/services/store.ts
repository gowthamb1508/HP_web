import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlocked: boolean
  category: 'Beginner' | 'Pro' | 'Legendary'
}

export interface InventoryItem {
  id: string
  name: string
  description: string
  category: 'ball' | 'trail' | 'frame' | 'title' | 'arena' | 'emote'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  icon: string
  previewUrl?: string
}

export interface Quest {
  id: string
  title: string
  description: string
  reward: { coins?: number; xp?: number; diamonds?: number; itemId?: string }
  goal: number
  type: 'daily' | 'weekly' | 'season' | 'story'
}

export interface Notification {
  id: string
  title: string
  message: string
  type: 'friend' | 'clan' | 'reward' | 'tournament' | 'system'
  timestamp: string
  read: boolean
}

export interface Clan {
  id: string
  name: string
  tag: string
  avatar: string
  level: number
  xp: number
  members: { id: string; role: 'leader' | 'officer' | 'member' }[]
  motto: string
  isPublic: boolean
  trophies: number
}

export interface Party {
  id: string
  leaderId: string
  members: { id: string; ready: boolean }[]
  gameId: string | null
  maxSize: number
  code: string
}

export interface User {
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
  clanId: string | null
  seasonPassXp: number
  stats: {
    gamesPlayed: number
    wins: number
    coins: number
    highScores: { [gameId: string]: number }
    perfectSwishes: { [gameId: string]: number }
    highestCombos: { [gameId: string]: number }
  }
  inventory: string[] // IDs of InventoryItem
  equipped: {
    ball: string | null
    trail: string | null
    frame: string | null
    title: string | null
    arena: string | null
  }
  questProgress: { [questId: string]: number }
  achievements: Achievement[]
  notifications: Notification[]
  dailyRewards: {
    lastClaimed: string | null
    streak: number
  }
}

interface Settings {
  musicVolume: number
  sfxVolume: number
  muteAll: boolean
  isDarkMode: boolean
  language: string
}

interface GameState {
  user: User | null
  clans: Clan[]
  activeParty: Party | null
  notifications: Notification[]
  currentGame: string | null
  currentMode: string | null
  settings: Settings

  // Actions
  setUser: (user: User | null) => void
  setCurrentGame: (gameId: string | null) => void
  setCurrentMode: (modeId: string | null) => void
  addCoins: (amount: number) => void
  addDiamonds: (amount: number) => void
  updateStats: (gameId: string, win: boolean, score?: number, extra?: { swishes?: number; combos?: number }) => void
  unlockAchievement: (achievementId: string) => void
  updateSettings: (settings: Partial<Settings>) => void

  // Social & Clan
  createClan: (name: string, tag: string) => void
  joinClan: (clanId: string) => void
  leaveClan: () => void

  // Party
  createParty: (gameId: string | null) => void
  joinParty: (partyId: string) => void
  leaveParty: () => void
  toggleReady: () => void

  // Inventory
  equipItem: (category: keyof User['equipped'], itemId: string) => void
  addItem: (itemId: string) => void

  // Notifications
  addNotification: (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void
  markAsRead: (notifId: string) => void

  // Meta
  claimDailyReward: () => void
  updateQuestProgress: (questId: string, progress: number) => void
  resetProgress: () => void
}

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({
      user: null,
      clans: [],
      activeParty: null,
      notifications: [],
      currentGame: null,
      currentMode: null,
      settings: {
        musicVolume: 0.5,
        sfxVolume: 0.7,
        muteAll: false,
        isDarkMode: true,
        language: 'en',
      },

      setUser: (user) => set({ user }),
      setCurrentGame: (gameId) => set({ currentGame: gameId, currentMode: null }),
      setCurrentMode: (modeId) => set({ currentMode: modeId }),
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

      addCoins: (amount) => set((state) => {
        if (!state.user) return state;
        const newUser = {
          ...state.user,
          stats: { ...state.user.stats, coins: state.user.stats.coins + amount }
        };
        return { user: { ...newUser, achievements: checkAchievements(newUser) } };
      }),

      addDiamonds: (amount) => set((state) => {
        if (!state.user) return state;
        return { user: { ...state.user, diamonds: state.user.diamonds + amount } };
      }),

      updateStats: (gameId, win, score = 0, extra) => set((state) => {
        if (!state.user) return state

        const newHighScores = { ...state.user.stats.highScores }
        if (score > (newHighScores[gameId] || 0)) {
          newHighScores[gameId] = score
        }

        const newSwishes = { ...state.user.stats.perfectSwishes }
        if (extra?.swishes) {
          newSwishes[gameId] = (newSwishes[gameId] || 0) + extra.swishes
        }

        const newCombos = { ...state.user.stats.highestCombos }
        if (extra?.combos && extra.combos > (newCombos[gameId] || 0)) {
          newCombos[gameId] = extra.combos
        }

        const xpGained = win ? 100 : 20
        const newXp = state.user.xp + xpGained
        const newLevel = Math.floor(newXp / 1000) + 1

        const updatedUser: User = {
          ...state.user,
          xp: newXp,
          level: newLevel,
          stats: {
            ...state.user.stats,
            gamesPlayed: state.user.stats.gamesPlayed + 1,
            wins: state.user.stats.wins + (win ? 1 : 0),
            highScores: newHighScores,
            perfectSwishes: newSwishes,
            highestCombos: newCombos
          }
        }

        return { user: { ...updatedUser, achievements: checkAchievements(updatedUser) } }
      }),

      unlockAchievement: (id) => set((state) => ({
        user: state.user ? {
          ...state.user,
          achievements: state.user.achievements.map(a =>
            a.id === id ? { ...a, unlocked: true } : a
          )
        } : null
      })),

      createClan: (name, tag) => set((state) => {
        if (!state.user) return state;
        const newClan: Clan = {
          id: Math.random().toString(36).substr(2, 9),
          name, tag: tag.toUpperCase(),
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${name}`,
          level: 1, xp: 0, motto: "New Clan", isPublic: true, trophies: 0,
          members: [{ id: state.user.id, role: 'leader' }]
        };
        return {
          clans: [...state.clans, newClan],
          user: { ...state.user, clanId: newClan.id }
        };
      }),

      joinClan: (clanId) => set((state) => {
        if (!state.user) return state;
        return { user: { ...state.user, clanId } };
      }),

      leaveClan: () => set((state) => {
        if (!state.user) return state;
        return { user: { ...state.user, clanId: null } };
      }),

      createParty: (gameId) => set((state) => {
        if (!state.user) return state;
        const newParty: Party = {
          id: Math.random().toString(36).substr(2, 9),
          leaderId: state.user.id,
          members: [{ id: state.user.id, ready: false }],
          gameId, maxSize: 4,
          code: Math.floor(1000 + Math.random() * 9000).toString()
        };
        return { activeParty: newParty };
      }),

      joinParty: (_partyId) => set((state) => {
        // Mock join
        return state;
      }),

      leaveParty: () => set({ activeParty: null }),

      toggleReady: () => set((state) => {
        if (!state.user || !state.activeParty) return state;
        return {
          activeParty: {
            ...state.activeParty,
            members: state.activeParty.members.map(m =>
              m.id === state.user!.id ? { ...m, ready: !m.ready } : m
            )
          }
        };
      }),

      equipItem: (category, itemId) => set((state) => {
        if (!state.user) return state;
        return {
          user: {
            ...state.user,
            equipped: { ...state.user.equipped, [category]: itemId }
          }
        };
      }),

      addItem: (itemId) => set((state) => {
        if (!state.user) return state;
        if (state.user.inventory.includes(itemId)) return state;
        return {
          user: {
            ...state.user,
            inventory: [...state.user.inventory, itemId]
          }
        };
      }),

      addNotification: (notif) => set((state) => {
        const newNotif: Notification = {
          ...notif,
          id: Math.random().toString(36).substr(2, 9),
          timestamp: new Date().toISOString(),
          read: false
        };
        return { notifications: [newNotif, ...state.notifications] };
      }),

      markAsRead: (id) => set((state) => ({
        notifications: state.notifications.map(n =>
          n.id === id ? { ...n, read: true } : n
        )
      })),

      claimDailyReward: () => set((state) => {
        if (!state.user) return state;
        return {
          user: {
            ...state.user,
            dailyRewards: {
              lastClaimed: new Date().toISOString(),
              streak: state.user.dailyRewards.streak + 1
            }
          }
        };
      }),

      updateQuestProgress: (questId, progress) => set((state) => {
        if (!state.user) return state;
        return {
          user: {
            ...state.user,
            questProgress: { ...state.user.questProgress, [questId]: progress }
          }
        };
      }),

      resetProgress: () => set({
        user: null,
        clans: [],
        activeParty: null,
        notifications: [],
        currentGame: null,
        currentMode: null,
        settings: {
          musicVolume: 0.5,
          sfxVolume: 0.7,
          muteAll: false,
          isDarkMode: true,
          language: 'en',
        }
      })
    }),
    {
      name: 'hp-gaming-hub-storage',
    }
  )
)

function checkAchievements(user: User): Achievement[] {
  return user.achievements
}
