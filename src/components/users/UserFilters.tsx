import { Picker, Text, View } from '@tarojs/components'

import type { SortOrder, UserSortField } from '@/types/user'

import styles from './UserFilters.module.scss'

const SORT_OPTIONS: ReadonlyArray<{
  value: string
  label: string
  sortBy: UserSortField
  sortOrder: SortOrder
}> = [
  { value: 'name:asc', label: '姓名 A–Z', sortBy: 'name', sortOrder: 'asc' },
  { value: 'name:desc', label: '姓名 Z–A', sortBy: 'name', sortOrder: 'desc' },
]

interface UserFiltersProps {
  sortBy: UserSortField
  sortOrder: SortOrder
  onSortChange: (sortBy: UserSortField, sortOrder: SortOrder) => void
}

export function UserFilters({ sortBy, sortOrder, onSortChange }: UserFiltersProps) {
  const sortValue = `${sortBy}:${sortOrder}`
  const sortIndex = Math.max(
    0,
    SORT_OPTIONS.findIndex((option) => option.value === sortValue),
  )

  return (
    <View className={styles.filters}>
      <Picker
        mode="selector"
        range={SORT_OPTIONS.map((option) => option.label)}
        value={sortIndex}
        onChange={(event) => {
          const option = SORT_OPTIONS[Number(event.detail.value)]
          if (option) onSortChange(option.sortBy, option.sortOrder)
        }}
      >
        <View className={styles.filter}>
          <Text className={styles.filterLabel}>排序</Text>
          <Text className={styles.filterValue}>{SORT_OPTIONS[sortIndex].label} ⌄</Text>
        </View>
      </Picker>
    </View>
  )
}
