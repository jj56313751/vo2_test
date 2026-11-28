import { Input, Text, View } from '@tarojs/components'

import styles from './SearchBar.module.scss'

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <View className={styles.search}>
      <Input
        className={styles.input}
        value={value}
        maxlength={50}
        placeholder="搜索姓名、邮箱或手机号"
        placeholderClass={styles.placeholder}
        onInput={(event) => onChange(event.detail.value)}
      />
      {value && (
        <Text className={styles.clear} onClick={() => onChange('')}>
          清除
        </Text>
      )}
    </View>
  )
}
