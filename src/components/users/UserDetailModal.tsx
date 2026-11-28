import { Text, View } from '@tarojs/components'
import { useState } from 'react'

import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorMessage } from '@/components/feedback/ErrorMessage'
import { Loading } from '@/components/feedback/Loading'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Modal } from '@/components/ui/Modal'
import { UserAvatar } from '@/components/users/UserAvatar'
import { USER_GENDER_OPTIONS, type UserRecord } from '@/types/user'

import styles from './UserDetailModal.module.scss'

interface UserDetailModalProps {
  open: boolean
  user: UserRecord | null
  loading: boolean
  error: string | null
  deleting: boolean
  deleteError: string | null
  onClose: () => void
  onRetry: () => void
  onEdit: (user: UserRecord) => void
  onDelete: () => Promise<void>
}

export function UserDetailModal({
  open,
  user,
  loading,
  error,
  deleting,
  deleteError,
  onClose,
  onRetry,
  onEdit,
  onDelete,
}: UserDetailModalProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const genderLabel = user
    ? (USER_GENDER_OPTIONS.find((option) => option.value === user.gender)?.label ?? '未知')
    : ''

  const handleClose = () => {
    if (deleting) return
    setConfirmOpen(false)
    onClose()
  }

  return (
    <>
      <Modal
        open={open}
        title={user?.name ?? '用户详情'}
        onClose={handleClose}
        dismissible={!deleting}
      >
        {loading && <Loading text="正在获取详情…" compact />}
        {error && <ErrorMessage message={error} onRetry={onRetry} compact />}
        {deleteError && <ErrorMessage title="删除失败" message={deleteError} compact />}
        {user ? (
          <View className={styles.content}>
            <View className={styles.profile}>
              <UserAvatar src={user.avatar} />
            </View>
            <View className={styles.detailList}>
              <View className={styles.row}>
                <Text className={styles.label}>性别</Text>
                <Text className={styles.value}>{genderLabel}</Text>
              </View>
              <View className={styles.row}>
                <Text className={styles.label}>生日</Text>
                <Text className={styles.value}>{user.birthday}</Text>
              </View>
              <View className={styles.row}>
                <Text className={styles.label}>电话</Text>
                <Text className={styles.value}>{user.phone}</Text>
              </View>
              <View className={styles.row}>
                <Text className={styles.label}>Email</Text>
                <Text className={styles.value}>{user.email}</Text>
              </View>
            </View>
            <View className={styles.actions}>
              <Button variant="secondary" disabled={deleting} onClick={() => onEdit(user)}>
                编辑用户
              </Button>
              <Button variant="danger" disabled={deleting} onClick={() => setConfirmOpen(true)}>
                删除用户
              </Button>
            </View>
          </View>
        ) : (
          !loading && !error && <EmptyState title="用户不存在" description="该用户可能已被删除。" />
        )}
      </Modal>
      <ConfirmDialog
        open={confirmOpen && open}
        title="确认删除用户？"
        description={`删除「${user?.name ?? ''}」后无法恢复，请确认是否继续。`}
        loading={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          void onDelete()
            .catch(() => undefined)
            .finally(() => setConfirmOpen(false))
        }}
      />
    </>
  )
}
