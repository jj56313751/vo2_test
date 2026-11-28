import { View } from '@tarojs/components'

import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorMessage } from '@/components/feedback/ErrorMessage'
import { Loading } from '@/components/feedback/Loading'
import type { UserRecord } from '@/types/user'

import { UserCard } from './UserCard'
import styles from './UserList.module.scss'

interface UserListProps {
  users: UserRecord[]
  loading: boolean
  error: string | null
  hasActiveFilters: boolean
  onRetry: () => void
  onSelect: (user: UserRecord) => void
}

export function UserList({
  users,
  loading,
  error,
  hasActiveFilters,
  onRetry,
  onSelect,
}: UserListProps) {
  if (loading && users.length === 0) return <Loading text="正在加载用户…" />
  if (error && users.length === 0) return <ErrorMessage message={error} onRetry={onRetry} />
  if (users.length === 0) {
    return hasActiveFilters ? (
      <EmptyState title="没有匹配的用户" description="请尝试调整搜索关键词。" />
    ) : (
      <EmptyState />
    )
  }

  return (
    <View className={styles.list}>
      {error && <ErrorMessage message={error} onRetry={onRetry} compact />}
      {loading && <Loading text="正在刷新…" compact />}
      {users.map((user) => (
        <UserCard key={user.id} user={user} onClick={() => onSelect(user)} />
      ))}
    </View>
  )
}
