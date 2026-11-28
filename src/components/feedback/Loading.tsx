import { Text, View } from '@tarojs/components'

import styles from './Loading.module.scss'

interface LoadingProps {
  text?: string
  compact?: boolean
}

export function Loading({ text = '加载中…', compact = false }: LoadingProps) {
  return (
    <View className={`${styles.loading} ${compact ? styles.compact : ''}`}>
      <View className={styles.spinner} />
      <Text className={styles.text}>{text}</Text>
    </View>
  )
}
