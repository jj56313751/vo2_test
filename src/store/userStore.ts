import { create } from 'zustand'

import { getErrorMessage } from '@/services/http'
import { userService } from '@/services/userService'
import type { CreateUserRequest, UpdateUserRequest, UserListQuery, UserRecord } from '@/types/user'

export const DEFAULT_USER_QUERY: UserListQuery = {
  page: 1,
  pageSize: 6,
  sortBy: 'name',
  sortOrder: 'asc',
}

let listRequestSequence = 0
let detailRequestSequence = 0

interface UserState {
  users: UserRecord[]
  total: number
  query: UserListQuery
  listLoading: boolean
  listError: string | null
  hasMore: boolean
  loadingMore: boolean
  loadMoreError: string | null
  selectedUser: UserRecord | null
  isDetailOpen: boolean
  detailLoading: boolean
  detailError: string | null
  fetchUsers: (query?: UserListQuery) => Promise<void>
  loadMore: () => Promise<void>
  setQuery: (query: Partial<UserListQuery>) => Promise<void>
  openUserDetail: (user: UserRecord) => void
  closeUserDetail: () => void
  fetchUserDetail: (id: string) => Promise<UserRecord>
  createUser: (input: CreateUserRequest) => Promise<UserRecord>
  updateUser: (id: string, input: UpdateUserRequest) => Promise<UserRecord>
  deleteUser: (id: string) => Promise<void>
}

export const useUserStore = create<UserState>((set, get) => ({
  users: [],
  total: 0,
  query: { ...DEFAULT_USER_QUERY },
  listLoading: false,
  listError: null,
  hasMore: false,
  loadingMore: false,
  loadMoreError: null,
  selectedUser: null,
  isDetailOpen: false,
  detailLoading: false,
  detailError: null,

  async fetchUsers(queryOverride) {
    const query = { ...(queryOverride || get().query), page: 1 }
    const requestId = ++listRequestSequence
    set({
      users: [],
      total: 0,
      query,
      listLoading: true,
      listError: null,
      hasMore: false,
      loadingMore: false,
      loadMoreError: null,
    })

    try {
      const data = await userService.getUsers(query)
      if (requestId !== listRequestSequence) return
      set({
        users: data.list,
        total: data.total,
        query: { ...query, page: data.page, pageSize: data.pageSize },
        listLoading: false,
        hasMore: data.hasMore,
      })
    } catch (error) {
      if (requestId !== listRequestSequence) return
      set({ listLoading: false, listError: getErrorMessage(error) })
    }
  },

  async loadMore() {
    const { query, hasMore, listLoading, loadingMore } = get()
    if (!hasMore || listLoading || loadingMore) return

    const nextQuery = { ...query, page: query.page + 1 }
    const requestId = ++listRequestSequence
    set({ loadingMore: true, loadMoreError: null })

    try {
      const data = await userService.getUsers(nextQuery)
      if (requestId !== listRequestSequence) return
      const currentUsers = get().users
      const existingIds = new Set(currentUsers.map((user) => user.id))
      const appendedUsers = data.list.filter((user) => !existingIds.has(user.id))
      set({
        users: [...currentUsers, ...appendedUsers],
        total: data.total,
        query: { ...nextQuery, page: data.page, pageSize: data.pageSize },
        hasMore: data.hasMore,
        loadingMore: false,
      })
    } catch (error) {
      if (requestId !== listRequestSequence) return
      set({ loadingMore: false, loadMoreError: getErrorMessage(error) })
    }
  },

  async setQuery(partialQuery) {
    const query: UserListQuery = {
      ...get().query,
      ...partialQuery,
      page: 1,
    }
    await get().fetchUsers(query)
  },

  openUserDetail(user) {
    set({ selectedUser: user, isDetailOpen: true, detailError: null })
    void get()
      .fetchUserDetail(user.id)
      .catch(() => undefined)
  },

  closeUserDetail() {
    detailRequestSequence += 1
    set({
      selectedUser: null,
      isDetailOpen: false,
      detailLoading: false,
      detailError: null,
    })
  },

  async fetchUserDetail(id) {
    const requestId = ++detailRequestSequence
    set({ detailLoading: true, detailError: null })

    try {
      const user = await userService.getUserById(id)
      if (requestId === detailRequestSequence) {
        set({ selectedUser: user, detailLoading: false })
      }
      return user
    } catch (error) {
      if (requestId === detailRequestSequence) {
        set({ detailLoading: false, detailError: getErrorMessage(error) })
      }
      throw error
    }
  },

  async createUser(input) {
    const user = await userService.createUser(input)
    const query = { ...DEFAULT_USER_QUERY }
    set({ query })
    await get().fetchUsers(query)
    return user
  },

  async updateUser(id, input) {
    const user = await userService.updateUser(id, input)
    if (get().selectedUser?.id === id) {
      set({ selectedUser: user, detailError: null })
    }
    await get().fetchUsers({ ...get().query, page: 1 })
    return user
  },

  async deleteUser(id) {
    await userService.deleteUser(id)
    const nextQuery = { ...get().query, page: 1 }

    detailRequestSequence += 1
    set({
      query: nextQuery,
      selectedUser: null,
      isDetailOpen: false,
      detailLoading: false,
      detailError: null,
    })
    await get().fetchUsers(nextQuery)
  },
}))
