import Taro from '@tarojs/taro'
import { create } from 'zustand'

export type Theme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'user-management-theme'

function getInitialTheme(): Theme {
  try {
    return Taro.getStorageSync(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

interface ThemeState {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: getInitialTheme(),
  setTheme(theme) {
    set({ theme })
    try {
      Taro.setStorageSync(THEME_STORAGE_KEY, theme)
    } catch {
      // Storage can be unavailable in privacy mode; the in-memory theme still works.
    }
  },
  toggleTheme() {
    get().setTheme(get().theme === 'light' ? 'dark' : 'light')
  },
}))
