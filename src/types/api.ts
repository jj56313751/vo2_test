export type QueryValue = string | number | boolean | null | undefined

export type QueryParams = Record<string, QueryValue>

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface ApiSuccess<T> {
  code: 0
  message: 'ok'
  data: T
}

export type ApiErrorDetails = Record<string, string[]>

export interface ApiErrorBody {
  code: number
  message: string
  details?: ApiErrorDetails
}

export interface RequestOptions {
  url: string
  method?: HttpMethod
  data?: unknown
  query?: QueryParams
  timeout?: number
  header?: Record<string, string>
}
