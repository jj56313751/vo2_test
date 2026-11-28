import { request } from '@/services/http'
import type {
  CreateUserRequest,
  UpdateUserRequest,
  UserListData,
  UserRecord,
  UserListQuery,
} from '@/types/user'

function userPath(id: string): string {
  return `/users/${encodeURIComponent(id)}`
}

export const userService = {
  getUsers(query: UserListQuery): Promise<UserListData> {
    return request<UserListData>({ url: '/users', query: { ...query } })
  },

  getUserById(id: string): Promise<UserRecord> {
    return request<UserRecord>({ url: userPath(id) })
  },

  createUser(input: CreateUserRequest): Promise<UserRecord> {
    return request<UserRecord>({ url: '/users', method: 'POST', data: input })
  },

  updateUser(id: string, input: UpdateUserRequest): Promise<UserRecord> {
    return request<UserRecord>({ url: userPath(id), method: 'PATCH', data: input })
  },

  deleteUser(id: string): Promise<null> {
    return request<null>({ url: userPath(id), method: 'DELETE' })
  },
}
