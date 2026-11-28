import type { QueryParams } from '@/types/api'

export function serializeQuery(query: QueryParams = {}): string {
  return Object.entries(query)
    .filter((entry): entry is [string, string | number | boolean] => {
      const value = entry[1]
      return value !== undefined && value !== null && value !== ''
    })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')
}

export function appendQuery(url: string, query?: QueryParams): string {
  const serialized = serializeQuery(query)
  if (!serialized) return url
  return `${url}${url.includes('?') ? '&' : '?'}${serialized}`
}
