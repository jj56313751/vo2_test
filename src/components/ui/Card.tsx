import { View } from '@tarojs/components'
import type { ReactNode } from 'react'

import styles from './Card.module.scss'

interface CardProps {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export function Card({ children, className = '', onClick }: CardProps) {
  return (
    <View
      className={`${styles.card} ${onClick ? styles.interactive : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </View>
  )
}
