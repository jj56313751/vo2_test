import { useThemeStore } from '@/store/themeStore'
import { mockSetStorageSync } from '../mocks/taro'

describe('themeStore', () => {
  it('toggles and persists the theme', () => {
    useThemeStore.getState().setTheme('light')
    useThemeStore.getState().toggleTheme()

    expect(useThemeStore.getState().theme).toBe('dark')
    expect(mockSetStorageSync).toHaveBeenLastCalledWith('user-management-theme', 'dark')
  })
})
