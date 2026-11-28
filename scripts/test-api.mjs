import assert from 'node:assert/strict'

const baseURL = process.env.API_BASE_URL || 'http://127.0.0.1:3000/api/v1'
const userFields = ['avatar', 'birthday', 'email', 'gender', 'id', 'name', 'phone']
let createdId

async function api(path, options = {}) {
  const response = await fetch(`${baseURL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const body = await response.json()
  return { status: response.status, body }
}

function assertUserShape(user) {
  assert.deepEqual(Object.keys(user).sort(), userFields)
}

try {
  const suffix = Date.now()
  const firstPage = await api('/users?page=1&pageSize=6&sortBy=name&sortOrder=asc')
  assert.equal(firstPage.status, 200)
  assert.equal(firstPage.body.data.list.length, 6)
  assert.equal(firstPage.body.data.total, 18)
  assert.equal(firstPage.body.data.hasMore, true)
  assertUserShape(firstPage.body.data.list[0])

  const lastPage = await api('/users?page=3&pageSize=6&sortBy=name&sortOrder=asc')
  assert.equal(lastPage.body.data.hasMore, false)

  const created = await api('/users', {
    method: 'POST',
    body: JSON.stringify({
      name: '测试用户',
      avatar: '',
      gender: 'male',
      birthday: '1995-06-18',
      phone: '13900001111',
      email: `api-smoke-${suffix}@example.com`,
    }),
  })
  assert.equal(created.status, 201)
  assert.equal(created.body.code, 0)
  assert.ok(created.body.data.id)
  assertUserShape(created.body.data)
  createdId = created.body.data.id

  const detail = await api(`/users/${createdId}`)
  assert.equal(detail.status, 200)
  assert.equal(detail.body.data.email, `api-smoke-${suffix}@example.com`)
  assertUserShape(detail.body.data)

  const updated = await api(`/users/${createdId}`, {
    method: 'PATCH',
    body: JSON.stringify({ name: '测试用户已更新', gender: 'female', phone: '010-12345678' }),
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.data.name, '测试用户已更新')
  assert.equal(updated.body.data.gender, 'female')
  assert.equal(updated.body.data.phone, '010-12345678')
  assertUserShape(updated.body.data)

  const conflict = await api('/users', {
    method: 'POST',
    body: JSON.stringify({
      name: '冲突用户',
      avatar: '',
      gender: 'female',
      birthday: '1992-03-15',
      phone: '13900001112',
      email: `api-smoke-${suffix}@example.com`,
    }),
  })
  assert.equal(conflict.status, 409)
  assert.ok(conflict.body.details.email)

  const removed = await api(`/users/${createdId}`, { method: 'DELETE' })
  assert.equal(removed.status, 200)
  assert.equal(removed.body.data, null)
  createdId = undefined

  const missing = await api(`/users/${created.body.data.id}`)
  assert.equal(missing.status, 404)
  assert.equal(missing.body.code, 404)

  console.log('API pagination, six-field CRUD, conflict and 404 smoke tests passed.')
} finally {
  if (createdId) {
    await api(`/users/${createdId}`, { method: 'DELETE' })
  }
}
