import { Picker, Text, View } from '@tarojs/components'

import { getTodayDate } from '@/utils/format'

import styles from './FormControls.module.scss'

interface BirthdayPickerProps {
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
}

export function BirthdayPicker({ value, onChange, onBlur, error }: BirthdayPickerProps) {
  return (
    <View className={styles.field}>
      <Text className={styles.label}>生日 *</Text>
      <Picker
        mode="date"
        value={value}
        start="1900-01-01"
        end={getTodayDate()}
        onChange={(event) => {
          onChange(event.detail.value)
          onBlur?.()
        }}
        onCancel={onBlur}
      >
        <View className={`${styles.selector} ${error ? styles.invalid : ''}`}>
          <Text className={value ? '' : styles.placeholder}>{value || '请选择生日'}</Text>
          <Text>　⌄</Text>
        </View>
      </Picker>
      {error && <Text className={styles.error}>{error}</Text>}
    </View>
  )
}
