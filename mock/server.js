const path = require('node:path')
const jsonServer = require('json-server')

const routes = require('./routes.json')
const { ensureDatabase } = require('./seed')
const {
  createMutationMiddleware,
  createRateLimiter,
  errorHandler,
  notFound,
  prepareApiRequest,
  securityHeaders,
} = require('./middleware')

ensureDatabase()

const port = Number(process.env.MOCK_PORT || 3000)
const server = jsonServer.create()
const router = jsonServer.router(path.join(__dirname, 'db.json'))

server.use(jsonServer.defaults())
server.use(securityHeaders)
server.use(createRateLimiter())
server.use(jsonServer.bodyParser)
server.use(prepareApiRequest)
server.use(jsonServer.rewriter(routes))
server.use(createMutationMiddleware(router))
server.use(router)
server.use(notFound)
server.use(errorHandler)

server.listen(port, '0.0.0.0', () => {
  console.log(`Mock API listening on http://127.0.0.1:${port}/api/v1`)
  console.log('Run npm run mock:seed to restore deterministic seed data.')
})
