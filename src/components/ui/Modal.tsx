import { Text, View } from '@tarojs/components'
import type { ReactNode } from 'react'

import styles from './Modal.module.scss'

interface ModalProps {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  dismissible?: boolean
}

export function Modal({ open, title, children, onClose, dismissible = true }: ModalProps) {
  if (!open) return null

  return (
    <View className={styles.overlay} onClick={dismissible ? onClose : undefined}>
      <View className={styles.dialog} onClick={(event) => event.stopPropagation()}>
        <View className={styles.header}>
          <Text className={styles.title}>{title}</Text>
          {dismissible && (
            <Text className={styles.close} onClick={onClose}>
              ×
            </Text>
          )}
        </View>
        {children}
      </View>
    </View>
  )
}
