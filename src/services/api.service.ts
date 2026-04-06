import config from '@/config/app.config'

function getAccessToken(): string | null {
  try {
    const pinia = (window as any).__pinia
    return pinia?.state?.value?.['auth']?.accessToken ?? null
  } catch {
    return null
  }
}

function buildHeaders(withUserAuth = true): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-API-Token': config.api.token,
  }
  if (withUserAuth) {
    const token = getAccessToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Error desconocido' }))
    throw new Error(err.detail || `Error ${res.status}`)
  }
  if (res.status === 204) return null as T
  return res.json()
}

class ApiService {
  private readonly base = config.api.baseUrl

  async get<T>(path: string, withUserAuth = true): Promise<T> {
    const res = await fetch(`${this.base}${path}`, {
      method: 'GET',
      headers: buildHeaders(withUserAuth),
    })
    return handleResponse<T>(res)
  }

  async post<T>(path: string, body: unknown, withUserAuth = true): Promise<T> {
    const res = await fetch(`${this.base}${path}`, {
      method: 'POST',
      headers: buildHeaders(withUserAuth),
      body: JSON.stringify(body),
    })
    return handleResponse<T>(res)
  }

  async put<T>(path: string, body: unknown, withUserAuth = true): Promise<T> {
    const res = await fetch(`${this.base}${path}`, {
      method: 'PUT',
      headers: buildHeaders(withUserAuth),
      body: JSON.stringify(body),
    })
    return handleResponse<T>(res)
  }
}

export const apiService = new ApiService()