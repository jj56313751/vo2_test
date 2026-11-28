export const USER_GENDERS = ['male', 'female', 'unknown'] as const

export type Gender = (typeof USER_GENDERS)[number]

export const USER_GENDER_OPTIONS: ReadonlyArray<{ value: Gender; label: string }> = [
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'unknown', label: '未知' },
]

export interface User {
  name: string
  avatar: string
  gender: Gender
  birthday: string
  phone: string
  email: string
}

export interface UserRecord extends User {
  id: string
}

export type UserFormValues = User
export type CreateUserRequest = UserFormValues
export type UpdateUserRequest = Partial<UserFormValues>

export type UserSortField = 'name'
export type SortOrder = 'asc' | 'desc'

export interface UserListQuery {
  page: number
  pageSize: number
  keyword?: string
  sortBy: UserSortField
  sortOrder: SortOrder
}

export interface UserListData {
  list: UserRecord[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
