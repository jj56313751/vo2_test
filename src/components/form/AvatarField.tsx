import { Text, View } from '@tarojs/components'

import { FormInput } from '@/components/form/FormInput'
import { UserAvatar } from '@/components/users/UserAvatar'

import styles from './FormControls.module.scss'

interface AvatarFieldProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
}

export function AvatarField({ value, onChange, onBlur, error }: AvatarFieldProps) {
  return (
    <View className={styles.field}>
      <View className={styles.avatarPreview}>
        <UserAvatar src={value} />
        <Text>头像预览；留空或加载失败时使用默认头像</Text>
      </View>
      <FormInput
        label="头像 URL（选填）"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        error={error}
        placeholder="https://example.com/avatar.png"
        maxLength={500}
      />
    </View>
  )
}
