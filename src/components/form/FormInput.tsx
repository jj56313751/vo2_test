import { Input, Text, View } from '@tarojs/components'

import styles from './FormInput.module.scss'

interface FormInputProps {
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  error?: string
  placeholder?: string
  type?: 'text' | 'number'
  maxLength?: number
}

export function FormInput({
  label,
  value,
  onChange,
  onBlur,
  error,
  placeholder,
  type = 'text',
  maxLength,
}: FormInputProps) {
  return (
    <View className={styles.field}>
      <Text className={styles.label}>{label}</Text>
      <Input
        className={`${styles.input} ${error ? styles.invalid : ''}`}
        value={value}
        type={type}
        maxlength={maxLength}
        placeholder={placeholder}
        placeholderClass={styles.placeholder}
        onInput={(event) => onChange(event.detail.value)}
        onBlur={onBlur}
      />
      {error && <Text className={styles.error}>{error}</Text>}
    </View>
  )
}
