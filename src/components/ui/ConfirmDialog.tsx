import { Text, View } from '@tarojs/components'

import { Button } from './Button'
import { Modal } from './Modal'
import styles from './ConfirmDialog.module.scss'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmText?: string
  loading?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = '确认删除',
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} title={title} onClose={onCancel} dismissible={!loading}>
      <Text className={styles.description}>{description}</Text>
      <View className={styles.actions}>
        <Button variant="secondary" disabled={loading} onClick={onCancel}>
          取消
        </Button>
        <Button variant="danger" loading={loading} onClick={onConfirm}>
          {confirmText}
        </Button>
      </View>
    </Modal>
  )
}
