import { Button as TaroButton } from '@tarojs/components'
import type { ReactNode } from 'react'

import styles from './Button.module.scss'

interface ButtonProps {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  size?: 'normal' | 'small'
  disabled?: boolean
  loading?: boolean
  onClick?: () => void
}

export function Button({
  children,
  variant = 'primary',
  size = 'normal',
  disabled = false,
  loading = false,
  onClick,
}: ButtonProps) {
  return (
    <TaroButton
      className={`${styles.button} ${styles[variant]} ${styles[size]}`}
      disabled={disabled || loading}
      loading={loading}
      onClick={onClick}
    >
      {children}
    </TaroButton>
  )
}
