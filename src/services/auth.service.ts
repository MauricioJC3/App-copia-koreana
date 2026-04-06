import { apiService } from './api.service'
import type { AuthTokens } from '@/types'

export const authService = {
  register(username: string, email: string, password: string): Promise<AuthTokens> {
    // false = no JWT aún (usuario no logueado), pero X-API-Token siempre va
    return apiService.post<AuthTokens>('/auth/register', { username, email, password }, false)
  },

  login(email: string, password: string): Promise<AuthTokens> {
    return apiService.post<AuthTokens>('/auth/login', { email, password }, false)
  },

  refresh(refresh_token: string): Promise<AuthTokens> {
    return apiService.post<AuthTokens>('/auth/refresh', { refresh_token }, false)
  },

  logout(): Promise<void> {
    return apiService.post('/auth/logout', {}, true)
  },
}