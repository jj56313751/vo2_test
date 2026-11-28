import { ApiError, request } from '@/services/http'
import { mockRequest } from '../mocks/taro'

describe('http request', () => {
  beforeEach(() => mockRequest.mockReset())

  it('applies defaults and unwraps a successful envelope', async () => {
    mockRequest.mockResolvedValue({
      statusCode: 200,
      data: { code: 0, message: 'ok', data: { id: 'usr_001' } },
    })

    await expect(request<{ id: string }>({ url: '/users/usr_001' })).resolves.toEqual({
      id: 'usr_001',
    })
    expect(mockRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'http://127.0.0.1:3000/api/v1/users/usr_001',
        method: 'GET',
        timeout: 10_000,
        header: expect.objectContaining({ Accept: 'application/json' }),
      }),
    )
  })

  it('normalizes HTTP errors and field details', async () => {
    mockRequest.mockResolvedValue({
      statusCode: 409,
      data: { code: 409, message: 'Email already exists', details: { email: ['Duplicate'] } },
    })

    const error = await request({ url: '/users', method: 'POST' }).catch((reason) => reason)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ kind: 'http', status: 409, details: { email: ['Duplicate'] } })
  })

  it('normalizes timeouts and malformed success responses', async () => {
    mockRequest.mockRejectedValueOnce({ errMsg: 'request:fail timeout' })
    await expect(request({ url: '/users' })).rejects.toMatchObject({ kind: 'timeout' })

    mockRequest.mockResolvedValueOnce({ statusCode: 200, data: { unexpected: true } })
    await expect(request({ url: '/users' })).rejects.toMatchObject({
      kind: 'unknown',
      message: '服务器响应格式异常',
    })
  })
})
