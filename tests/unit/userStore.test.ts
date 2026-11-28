import { userService } from '@/services/userService'
import { DEFAULT_USER_QUERY, useUserStore } from '@/store/userStore'
import type { UserListData, UserListQuery, UserRecord } from '@/types/user'

jest.mock('@/services/userService', () => ({
  userService: {
    getUsers: jest.fn(),
    getUserById: jest.fn(),
    createUser: jest.fn(),
    updateUser: jest.fn(),
    deleteUser: jest.fn(),
  },
}))

const mockedService = userService as jest.Mocked<typeof userService>

function deferred<T>() {
  let resolve!: (value: T) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise
    reject = rejectPromise
  })
  return { promise, resolve, reject }
}

function makeUser(id: string, name = id): UserRecord {
  return {
    id,
    name,
    avatar: '',
    gender: 'male',
    birthday: '1990-01-01',
    phone: '13800000001',
    email: `${id}@example.com`,
  }
}

function listData(
  query: UserListQuery,
  users: UserRecord[],
  total = users.length,
  hasMore = false,
): UserListData {
  return { list: users, total, page: query.page, pageSize: query.pageSize, hasMore }
}

beforeEach(() => {
  jest.resetAllMocks()
  useUserStore.setState({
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
  })
})

test('an older list response cannot overwrite a newer search query', async () => {
  const first = deferred<UserListData>()
  const second = deferred<UserListData>()
  const firstQuery = { ...DEFAULT_USER_QUERY, keyword: 'old' }
  const secondQuery = { ...DEFAULT_USER_QUERY, keyword: 'new' }
  mockedService.getUsers
    .mockImplementationOnce(() => first.promise)
    .mockImplementationOnce(() => second.promise)

  const firstRequest = useUserStore.getState().fetchUsers(firstQuery)
  const secondRequest = useUserStore.getState().fetchUsers(secondQuery)
  expect(useUserStore.getState().users).toEqual([])
  second.resolve(listData(secondQuery, [makeUser('new-user')], 18, true))
  await secondRequest
  first.resolve(listData(firstQuery, [makeUser('stale-user')], 18, true))
  await firstRequest

  expect(useUserStore.getState().users[0]?.id).toBe('new-user')
  expect(useUserStore.getState().query).toMatchObject({ page: 1, keyword: 'new' })
  expect(useUserStore.getState().hasMore).toBe(true)
  expect(useUserStore.getState().listLoading).toBe(false)
})

test('loadMore appends every page until the API reports no more data', async () => {
  const allUsers = Array.from({ length: 13 }, (_, index) =>
    makeUser(`usr_${String(index + 1).padStart(3, '0')}`),
  )
  mockedService.getUsers.mockImplementation(async (query) => {
    if (query.page === 1) return listData(query, allUsers.slice(0, 6), 13, true)
    if (query.page === 2) return listData(query, allUsers.slice(6, 12), 13, true)
    return listData(query, allUsers.slice(12), 13, false)
  })

  await useUserStore.getState().fetchUsers()
  await useUserStore.getState().loadMore()
  await useUserStore.getState().loadMore()

  expect(mockedService.getUsers.mock.calls.map(([query]) => query.page)).toEqual([1, 2, 3])
  expect(useUserStore.getState().users).toHaveLength(13)
  expect(useUserStore.getState().query.page).toBe(3)
  expect(useUserStore.getState().hasMore).toBe(false)
  expect(useUserStore.getState().loadingMore).toBe(false)

  await useUserStore.getState().loadMore()
  expect(mockedService.getUsers).toHaveBeenCalledTimes(3)
})

test('loadMore prevents duplicate requests and deduplicates appended records', async () => {
  const firstUser = makeUser('usr_001')
  const secondUser = makeUser('usr_002')
  const nextPage = deferred<UserListData>()
  const nextQuery = { ...DEFAULT_USER_QUERY, page: 2 }
  useUserStore.setState({
    users: [firstUser],
    total: 2,
    query: { ...DEFAULT_USER_QUERY },
    hasMore: true,
  })
  mockedService.getUsers.mockImplementation(() => nextPage.promise)

  const request = useUserStore.getState().loadMore()
  await useUserStore.getState().loadMore()
  expect(mockedService.getUsers).toHaveBeenCalledTimes(1)
  expect(useUserStore.getState().loadingMore).toBe(true)

  nextPage.resolve(listData(nextQuery, [firstUser, secondUser], 2, false))
  await request

  expect(useUserStore.getState().users.map((user) => user.id)).toEqual(['usr_001', 'usr_002'])
  expect(useUserStore.getState().query.page).toBe(2)
  expect(useUserStore.getState().loadingMore).toBe(false)
})

test('a failed append preserves users and retries the same page', async () => {
  const firstUser = makeUser('usr_001')
  const secondUser = makeUser('usr_002')
  useUserStore.setState({
    users: [firstUser],
    total: 2,
    query: { ...DEFAULT_USER_QUERY },
    hasMore: true,
  })
  mockedService.getUsers
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementationOnce(async (query) => listData(query, [secondUser], 2, false))

  await useUserStore.getState().loadMore()
  expect(useUserStore.getState().users).toEqual([firstUser])
  expect(useUserStore.getState().query.page).toBe(1)
  expect(useUserStore.getState().loadMoreError).toBe('操作失败，请稍后重试')

  await useUserStore.getState().loadMore()
  expect(mockedService.getUsers.mock.calls.map(([query]) => query.page)).toEqual([2, 2])
  expect(useUserStore.getState().users).toEqual([firstUser, secondUser])
  expect(useUserStore.getState().loadMoreError).toBeNull()
  expect(useUserStore.getState().hasMore).toBe(false)
})

test('creating a user refreshes the default first page', async () => {
  const created = makeUser('usr_020', '新用户')
  const input = {
    name: created.name,
    avatar: created.avatar,
    gender: created.gender,
    birthday: created.birthday,
    phone: created.phone,
    email: created.email,
  }
  useUserStore.setState({
    query: { ...DEFAULT_USER_QUERY, page: 3, keyword: 'old', sortOrder: 'desc' },
  })
  mockedService.createUser.mockResolvedValue(created)
  mockedService.getUsers.mockImplementation(async (query) => listData(query, [created], 19, true))

  await useUserStore.getState().createUser(input)

  expect(mockedService.getUsers).toHaveBeenCalledWith({ ...DEFAULT_USER_QUERY })
  expect(useUserStore.getState().query).toMatchObject({ page: 1, sortOrder: 'asc' })
  expect(useUserStore.getState().query.keyword).toBeUndefined()
})

test('updating a selected user refreshes detail and the first list page', async () => {
  const original = makeUser('usr_001', '旧姓名')
  const updated = { ...original, name: '新姓名' }
  const query = { ...DEFAULT_USER_QUERY, page: 2 }
  useUserStore.setState({ selectedUser: original, query })
  mockedService.updateUser.mockResolvedValue(updated)
  mockedService.getUsers.mockImplementation(async (nextQuery) => listData(nextQuery, [updated], 18))

  const result = await useUserStore.getState().updateUser(original.id, { name: '新姓名' })

  expect(result).toEqual(updated)
  expect(useUserStore.getState().selectedUser).toEqual(updated)
  expect(mockedService.getUsers).toHaveBeenCalledWith({ ...query, page: 1 })
  expect(useUserStore.getState().query.page).toBe(1)
})

test('deleting a user closes detail and refreshes the first page', async () => {
  const query = { ...DEFAULT_USER_QUERY, page: 3, pageSize: 6 }
  useUserStore.setState({
    query,
    total: 13,
    selectedUser: makeUser('usr_013'),
    isDetailOpen: true,
  })
  mockedService.deleteUser.mockResolvedValue(null)
  mockedService.getUsers.mockImplementation(async (nextQuery) =>
    listData(nextQuery, [makeUser('usr_001')], 12, true),
  )

  await useUserStore.getState().deleteUser('usr_013')

  expect(mockedService.getUsers).toHaveBeenCalledWith({ ...query, page: 1 })
  expect(useUserStore.getState().query.page).toBe(1)
  expect(useUserStore.getState().isDetailOpen).toBe(false)
  expect(useUserStore.getState().selectedUser).toBeNull()
})
