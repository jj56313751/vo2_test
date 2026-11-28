import { Text, View } from '@tarojs/components'

import type { Gender } from '@/types/user'

import styles from './FormControls.module.scss'

const OPTIONS: ReadonlyArray<{ value: Exclude<Gender, 'unknown'>; label: string }> = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
]

interface GenderRadioProps {
  value: Gender
  onChange: (value: Gender) => void
  onBlur?: () => void
  error?: string
}

export function GenderRadio({ value, onChange, onBlur, error }: GenderRadioProps) {
  return (
    <View className={styles.field}>
      <Text className={styles.label}>性别 *</Text>
      <View className={`${styles.options} ${error ? styles.invalid : ''}`}>
        {OPTIONS.map((option) => (
          <View
            key={option.value}
            className={`${styles.option} ${value === option.value ? styles.selected : ''}`}
            onClick={() => {
              onChange(option.value)
              onBlur?.()
            }}
          >
            <Text>{option.label}</Text>
          </View>
        ))}
      </View>
      {error && <Text className={styles.error}>{error}</Text>}
    </View>
  )
}
