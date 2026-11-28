const { randomUUID } = require('node:crypto')

const allowedGenders = ['male', 'female', 'unknown']
const allowedSortFields = ['name']
const allowedSortOrders = ['asc', 'desc']
const phonePattern = /^(?:1[3-9]\d{9}|0\d{2,3}-?\d{7,8}(?:-\d{1,6})?)$/
const datePattern = /^(\d{4})-(\d{2})-(\d{2})$/

function sendError(res, status, message, details) {
  res.status(status).json({ code: status, message, ...(details ? { details } : {}) })
}

function parsePositiveInteger(value, fallback, field, errors) {
  if (value === null || value === '') return fallback
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) {
    errors[field] = ['Must be a positive integer']
    return fallback
  }
  return parsed
}

function responseBody(req, res, body) {
  const isErrorBody =
    body &&
    typeof body === 'object' &&
    typeof body.code === 'number' &&
    typeof body.message === 'string' &&
    !Object.prototype.hasOwnProperty.call(body, 'data')

  if (isErrorBody) return body

  if (res.statusCode >= 400) {
    return {
      code: res.statusCode,
      message:
        res.statusCode === 404
          ? 'User or resource not found'
          : `Request failed with status ${res.statusCode}`,
    }
  }

  if (req.method === 'GET' && req.apiMeta?.isUsersCollection && Array.isArray(body)) {
    const total = Number(res.getHeader('X-Total-Count') || body.length)
    return {
      code: 0,
      message: 'ok',
      data: {
        list: body,
        total,
        page: req.apiMeta.page,
        pageSize: req.apiMeta.pageSize,
        hasMore: req.apiMeta.page * req.apiMeta.pageSize < total,
      },
    }
  }

  return { code: 0, message: 'ok', data: req.method === 'DELETE' ? null : body }
}

function wrapResponse(req, res) {
  for (const method of ['json', 'jsonp']) {
    const original = res[method].bind(res)
    res[method] = (body) => original(responseBody(req, res, body))
  }
}

function securityHeaders(req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Cache-Control', 'no-store')
  next()
}

function createRateLimiter(options = {}) {
  const windowMs = options.windowMs || Number(process.env.MOCK_RATE_LIMIT_WINDOW_MS || 60_000)
  const max = options.max || Number(process.env.MOCK_RATE_LIMIT_MAX || 120)
  const clients = new Map()

  return (req, res, next) => {
    if (!req.url.startsWith('/api/')) {
      next()
      return
    }

    const key = req.socket.remoteAddress || 'local'
    const now = Date.now()
    const current = clients.get(key)
    const entry =
      !current || current.resetAt <= now ? { count: 0, resetAt: now + windowMs } : current
    clients.set(key, entry)

    res.setHeader('X-RateLimit-Limit', String(max))
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, max - entry.count - 1)))
    if (entry.count >= max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
      res.setHeader('Retry-After', String(retryAfter))
      sendError(res, 429, 'Too many requests, please retry later')
      return
    }

    entry.count += 1
    next()
  }
}

function prepareApiRequest(req, res, next) {
  const requestUrl = new URL(req.url, 'http://localhost')
  const isUsersCollection = requestUrl.pathname === '/api/v1/users'
  req.apiMeta = { isUsersCollection, page: 1, pageSize: 6 }
  wrapResponse(req, res)

  if (req.method !== 'GET' || !isUsersCollection) {
    next()
    return
  }

  const errors = {}
  const page = parsePositiveInteger(requestUrl.searchParams.get('page'), 1, 'page', errors)
  const pageSize = parsePositiveInteger(
    requestUrl.searchParams.get('pageSize'),
    6,
    'pageSize',
    errors,
  )
  if (pageSize > 50) errors.pageSize = ['Must not exceed 50']

  const keyword = (requestUrl.searchParams.get('keyword') || '').trim()
  const sortBy = requestUrl.searchParams.get('sortBy') || 'name'
  const sortOrder = requestUrl.searchParams.get('sortOrder') || 'asc'

  if (!allowedSortFields.includes(sortBy)) errors.sortBy = ['Unsupported sort field']
  if (!allowedSortOrders.includes(sortOrder)) errors.sortOrder = ['Unsupported sort order']

  if (Object.keys(errors).length > 0) {
    sendError(res, 400, 'Invalid user list query', errors)
    return
  }

  const mappedQuery = new URLSearchParams({
    _page: String(page),
    _limit: String(pageSize),
    _sort: sortBy,
    _order: sortOrder,
  })
  if (keyword) mappedQuery.set('q', keyword)

  req.apiMeta = { isUsersCollection, page, pageSize }
  req.url = `${requestUrl.pathname}?${mappedQuery.toString()}`
  next()
}

function isValidDate(value) {
  const match = datePattern.exec(value)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  )
}

function getToday() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function validateUserPayload(body, isCreate) {
  const values = {}
  const errors = {}
  const fields = ['name', 'avatar', 'gender', 'birthday', 'phone', 'email']

  if (!isCreate && fields.every((field) => body[field] === undefined)) {
    return { values, errors: { body: ['At least one editable field is required'] } }
  }

  for (const field of fields) {
    const value = body[field]
    if (value === undefined) {
      if (isCreate && field !== 'avatar') errors[field] = ['This field is required']
      continue
    }
    if (typeof value !== 'string') {
      errors[field] = ['Must be a string']
      continue
    }

    const normalized = value.trim()
    if (field === 'name' && (normalized.length < 1 || normalized.length > 30)) {
      errors.name = ['Name must contain 1 to 30 characters']
    }
    if (field === 'avatar' && normalized) {
      try {
        const url = new URL(normalized)
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported protocol')
      } catch {
        errors.avatar = ['Must be a valid URL']
      }
    }
    if (field === 'gender' && !allowedGenders.includes(normalized)) {
      errors.gender = ['Unsupported gender']
    }
    if (field === 'birthday' && (!isValidDate(normalized) || normalized > getToday())) {
      errors.birthday = ['Must be a valid date not later than today']
    }
    if (field === 'phone' && !phonePattern.test(normalized)) {
      errors.phone = ['Must be a valid mobile or telephone number']
    }
    if (
      field === 'email' &&
      (normalized.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))
    ) {
      errors.email = ['Must be a valid email address']
    }
    values[field] = normalized
  }

  if (isCreate && values.avatar === undefined) values.avatar = ''
  return { values, errors }
}

function createMutationMiddleware(router) {
  return (req, res, next) => {
    const pathname = req.url.split('?')[0]
    const isCreate = req.method === 'POST' && pathname === '/users'
    const detailMatch = pathname.match(/^\/users\/([^/]+)$/)
    const isUpdate = req.method === 'PATCH' && Boolean(detailMatch)

    if (!isCreate && !isUpdate) {
      next()
      return
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const { values, errors } = validateUserPayload(body, isCreate)
    if (Object.keys(errors).length > 0) {
      sendError(res, 400, 'Invalid user payload', errors)
      return
    }

    const currentId = isUpdate ? decodeURIComponent(detailMatch[1]) : null
    const duplicate = router.db
      .get('users')
      .value()
      .find(
        (user) =>
          values.email &&
          user.email.toLowerCase() === values.email.toLowerCase() &&
          user.id !== currentId,
      )
    if (duplicate) {
      sendError(res, 409, 'Email already exists', { email: ['Email already exists'] })
      return
    }

    req.body = isCreate
      ? {
          ...values,
          id: `usr_${randomUUID().replace(/-/g, '').slice(0, 12)}`,
        }
      : values
    next()
  }
}

function notFound(req, res) {
  sendError(res, 404, 'API route not found')
}

function errorHandler(error, req, res, next) {
  void req
  void next
  console.error(error)
  if (res.headersSent) return
  sendError(res, 500, 'Internal mock server error')
}

module.exports = {
  createMutationMiddleware,
  createRateLimiter,
  errorHandler,
  notFound,
  prepareApiRequest,
  securityHeaders,
}
