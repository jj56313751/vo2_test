import { Text, View } from '@tarojs/components'

import { Button } from '@/components/ui/Button'

import styles from './LoadMore.module.scss'

interface LoadMoreProps {
  hasMore: boolean
  loading: boolean
  error: string | null
  onRetry: () => void
}

export function LoadMore({ hasMore, loading, error, onRetry }: LoadMoreProps) {
  return (
    <View className={styles.container}>
      {loading ? (
        <Text className={styles.text}>加载中…</Text>
      ) : error ? (
        <View className={styles.retry}>
          <Text className={styles.error}>{error}</Text>
          <Button variant="secondary" size="small" onClick={onRetry}>
            加载失败，点击重试
          </Button>
        </View>
      ) : (
        <Text className={styles.text}>{hasMore ? '上拉加载更多' : '没有更多了'}</Text>
      )}
    </View>
  )
}
