import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { Store } from '@tauri-apps/plugin-store'
import { authService } from '@/services/auth.service'
import config from '@/config/app.config'
import type { AuthTokens } from '@/types'

let _store: Store | null = null

async function getStore(): Promise<Store | null> {
  if (typeof window === 'undefined' || !(window as any).__TAURI__) return null
  if (!_store) {
    _store = await Store.load(config.auth.storeFile, { autoSave: true })
  }
  return _store
}

export const useAuthStore = defineStore('auth', () => {
  const accessToken  = ref<string | null>(null)
  const refreshToken = ref<string | null>(null)
  const userId       = ref<string | null>(null)
  const username     = ref<string | null>(null)
  const uniqueId     = ref<string | null>(null)

  const isAuthenticated = computed(() => !!accessToken.value)

  async function loadFromStorage() {
    const s = await getStore()
    if (!s) return
    accessToken.value  = await s.get<string>('access_token')  ?? null
    refreshToken.value = await s.get<string>('refresh_token') ?? null
    userId.value       = await s.get<string>('user_id')       ?? null
    username.value     = await s.get<string>('username')      ?? null
    uniqueId.value     = await s.get<string>('unique_id')     ?? null
  }

  async function _persist(tokens: AuthTokens) {
    const s = await getStore()
    if (!s) return
    await s.set('access_token',  tokens.access_token)
    await s.set('refresh_token', tokens.refresh_token)
    await s.set('user_id',       tokens.user_id)
    await s.set('username',      tokens.username)
    await s.set('unique_id',     tokens.unique_id)
  }

  function _applyTokens(tokens: AuthTokens) {
    accessToken.value  = tokens.access_token
    refreshToken.value = tokens.refresh_token
    userId.value       = tokens.user_id
    username.value     = tokens.username
    uniqueId.value     = tokens.unique_id
  }

  async function register(u: string, email: string, password: string) {
    const tokens = await authService.register(u, email, password)
    _applyTokens(tokens)
    await _persist(tokens)
  }

  async function login(email: string, password: string) {
    const tokens = await authService.login(email, password)
    _applyTokens(tokens)
    await _persist(tokens)
  }

  async function logout() {
    try { await authService.logout() } catch { /* ignorar */ }
    accessToken.value  = null
    refreshToken.value = null
    userId.value       = null
    username.value     = null
    uniqueId.value     = null
    const s = await getStore()
    if (s) await s.clear()
  }

  return {
    accessToken, refreshToken, userId, username, uniqueId,
    isAuthenticated,
    loadFromStorage, register, login, logout,
  }
})