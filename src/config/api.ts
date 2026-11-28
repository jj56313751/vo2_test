const fallbackBaseURL = 'http://127.0.0.1:3000/api/v1'

export const API_CONFIG = {
  baseURL: typeof API_BASE_URL === 'string' ? API_BASE_URL : fallbackBaseURL,
  timeout: 10_000,
  clientVersion: '1.0.0',
} as const
