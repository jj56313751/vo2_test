import Taro from '@tarojs/taro'

import { API_CONFIG } from '@/config/api'
import type { ApiErrorBody, ApiErrorDetails, ApiSuccess, RequestOptions } from '@/types/api'
import { appendQuery } from '@/utils/query'

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'unknown'

interface ApiErrorOptions {
  kind: ApiErrorKind
  message: string
  code?: number
  status?: number
  details?: ApiErrorDetails
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly code: number
  readonly status: number
  readonly details?: ApiErrorDetails

  constructor({ kind, message, code = 0, status = 0, details }: ApiErrorOptions) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.code = code
    this.status = status
    this.details = details
    Object.setPrototypeOf(this, ApiError.prototype)
  }
}

type RequestConfig = Taro.request.Option
type HttpResponse = Taro.request.SuccessCallbackResult<ApiSuccess<unknown> | ApiErrorBody>
export type RequestInterceptor = (config: RequestConfig) => RequestConfig
export type ResponseInterceptor = (response: HttpResponse) => HttpResponse

const requestInterceptors: RequestInterceptor[] = [
  (config) => ({
    ...config,
    header: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Client-Version': API_CONFIG.clientVersion,
      ...config.header,
    },
  }),
]

const responseInterceptors: ResponseInterceptor[] = [
  (response) => {
    const { statusCode, data } = response
    if (statusCode < 200 || statusCode >= 300) {
      const errorBody = data as Partial<ApiErrorBody>
      throw new ApiError({
        kind: 'http',
        status: statusCode,
        code: typeof errorBody.code === 'number' ? errorBody.code : statusCode,
        message: errorBody.message || `请求失败（${statusCode}）`,
        details: errorBody.details,
      })
    }

    const successBody = data as Partial<ApiSuccess<unknown>>
    if (successBody.code !== 0 || !Object.prototype.hasOwnProperty.call(successBody, 'data')) {
      throw new ApiError({ kind: 'unknown', status: statusCode, message: '服务器响应格式异常' })
    }
    return response
  },
]

export function addRequestInterceptor(interceptor: RequestInterceptor): () => void {
  requestInterceptors.push(interceptor)
  return () => {
    const index = requestInterceptors.indexOf(interceptor)
    if (index >= 0) requestInterceptors.splice(index, 1)
  }
}

export function addResponseInterceptor(interceptor: ResponseInterceptor): () => void {
  responseInterceptors.push(interceptor)
  return () => {
    const index = responseInterceptors.indexOf(interceptor)
    if (index >= 0) responseInterceptors.splice(index, 1)
  }
}

function normalizeRequestFailure(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  const message =
    typeof error === 'object' && error !== null && 'errMsg' in error
      ? String((error as { errMsg: unknown }).errMsg)
      : error instanceof Error
        ? error.message
        : String(error)
  const isTimeout = message.toLowerCase().includes('timeout')

  return new ApiError({
    kind: isTimeout ? 'timeout' : 'network',
    message: isTimeout ? '请求超时，请稍后重试' : '网络连接失败，请检查 Mock 服务或网络',
  })
}

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : '操作失败，请稍后重试'
}

export async function request<T>({
  url,
  method = 'GET',
  data,
  query,
  timeout = API_CONFIG.timeout,
  header,
}: RequestOptions): Promise<T> {
  let config: RequestConfig = {
    url: appendQuery(`${API_CONFIG.baseURL}${url}`, query),
    method,
    data,
    timeout,
    header,
  }

  try {
    for (const interceptor of requestInterceptors) {
      config = interceptor(config)
    }

    let response = (await Taro.request(config)) as HttpResponse
    for (const interceptor of responseInterceptors) {
      response = interceptor(response)
    }

    return (response.data as ApiSuccess<T>).data
  } catch (error) {
    throw normalizeRequestFailure(error)
  }
}
