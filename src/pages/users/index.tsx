import { Text, View } from '@tarojs/components'
import Taro, { useDidShow, useReachBottom } from '@tarojs/taro'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { LoadMore } from '@/components/users/LoadMore'
import { SearchBar } from '@/components/users/SearchBar'
import { UserDetailModal } from '@/components/users/UserDetailModal'
import { UserFilters } from '@/components/users/UserFilters'
import { UserList } from '@/components/users/UserList'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { getErrorMessage } from '@/services/http'
import { useThemeStore } from '@/store/themeStore'
import { useUserStore } from '@/store/userStore'
import type { UserRecord } from '@/types/user'

import styles from './index.module.scss'

export default function UsersPage() {
  const { theme, toggleTheme } = useThemeStore()
  const {
    users,
    query,
    listLoading,
    listError,
    hasMore,
    loadingMore,
    loadMoreError,
    selectedUser,
    isDetailOpen,
    detailLoading,
    detailError,
    fetchUsers,
    loadMore,
    setQuery,
    openUserDetail,
    closeUserDetail,
    fetchUserDetail,
    deleteUser,
  } = useUserStore()
  const [keyword, setKeyword] = useState(query.keyword ?? '')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const debouncedKeyword = useDebouncedValue(keyword.trim())

  useDidShow(() => {
    void fetchUsers()
  })

  useReachBottom(() => {
    void loadMore()
  })

  useEffect(() => {
    setKeyword(query.keyword ?? '')
  }, [query.keyword])

  useEffect(() => {
    const currentKeyword = useUserStore.getState().query.keyword ?? ''
    if (debouncedKeyword !== currentKeyword) {
      void setQuery({ keyword: debouncedKeyword || undefined })
    }
  }, [debouncedKeyword, setQuery])

  const handleOpenDetail = (user: UserRecord) => {
    setDeleteError(null)
    openUserDetail(user)
  }

  const handleDelete = async () => {
    if (!selectedUser || deleting) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await deleteUser(selectedUser.id)
      Taro.showToast({ title: '用户已删除', icon: 'success' })
    } catch (error) {
      setDeleteError(getErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const handleEdit = (user: UserRecord) => {
    closeUserDetail()
    void Taro.navigateTo({ url: `/pages/user-form/index?id=${encodeURIComponent(user.id)}` })
  }

  return (
    <View className={`app-theme ${theme === 'dark' ? 'app-theme--dark' : ''} ${styles.page}`}>
      <View className={styles.header}>
        <View className={styles.heading}>
          <Text className={styles.title}>用户管理</Text>
          <Text className={styles.subtitle}>查找、创建并维护团队成员</Text>
        </View>
        <View className={styles.actions}>
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <Button
            size="small"
            onClick={() => void Taro.navigateTo({ url: '/pages/user-form/index' })}
          >
            新增用户
          </Button>
        </View>
      </View>

      <SearchBar value={keyword} onChange={setKeyword} />
      <UserFilters
        sortBy={query.sortBy}
        sortOrder={query.sortOrder}
        onSortChange={(sortBy, sortOrder) => void setQuery({ sortBy, sortOrder })}
      />

      <UserList
        users={users}
        loading={listLoading}
        error={listError}
        hasActiveFilters={Boolean(query.keyword)}
        onRetry={() => void fetchUsers()}
        onSelect={handleOpenDetail}
      />
      {users.length > 0 && (
        <LoadMore
          hasMore={hasMore}
          loading={loadingMore}
          error={loadMoreError}
          onRetry={() => void loadMore()}
        />
      )}

      <UserDetailModal
        open={isDetailOpen}
        user={selectedUser}
        loading={detailLoading}
        error={detailError}
        deleting={deleting}
        deleteError={deleteError}
        onClose={closeUserDetail}
        onRetry={() => {
          if (selectedUser) void fetchUserDetail(selectedUser.id).catch(() => undefined)
        }}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </View>
  )
}
