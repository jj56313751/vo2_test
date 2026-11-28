import { Button } from './Button'

interface ThemeToggleProps {
  theme: 'light' | 'dark'
  onToggle: () => void
}

export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  return (
    <Button size="small" variant="secondary" onClick={onToggle}>
      {theme === 'light' ? '深色模式' : '浅色模式'}
    </Button>
  )
}
