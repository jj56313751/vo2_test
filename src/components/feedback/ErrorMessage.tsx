import { Text, View } from '@tarojs/components'

import { Button } from '@/components/ui/Button'

import styles from './ErrorMessage.module.scss'

interface ErrorMessageProps {
  message: string
  title?: string
  onRetry?: () => void
  compact?: boolean
}

export function ErrorMessage({
  message,
  title = '加载失败',
  onRetry,
  compact = false,
}: ErrorMessageProps) {
  return (
    <View className={`${styles.error} ${compact ? styles.compact : ''}`}>
      <Text className={styles.title}>{title}</Text>
      <Text className={styles.message}>{message}</Text>
      {onRetry && (
        <View className={styles.action}>
          <Button size="small" variant="secondary" onClick={onRetry}>
            重试
          </Button>
        </View>
      )}
    </View>
  )
}
