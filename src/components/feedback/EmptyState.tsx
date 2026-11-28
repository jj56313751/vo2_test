import { Text, View } from '@tarojs/components'

import styles from './EmptyState.module.scss'

interface EmptyStateProps {
  title?: string
  description?: string
}

export function EmptyState({
  title = '暂无用户',
  description = '创建第一位用户后，会在这里展示。',
}: EmptyStateProps) {
  return (
    <View className={styles.empty}>
      <View className={styles.mark}>
        <Text className={styles.markText}>0</Text>
      </View>
      <Text className={styles.title}>{title}</Text>
      <Text className={styles.description}>{description}</Text>
    </View>
  )
}
