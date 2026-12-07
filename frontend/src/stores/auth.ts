import { defineStore } from 'pinia'
import { ref } from 'vue'
import { authApi } from '@/api/auth'
import type { User } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const initialized = ref(false)

  async function init() {
    if (localStorage.getItem('access_token')) {
      try {
        const { data } = await authApi.me()
        user.value = data
      } catch {
        user.value = null
      }
    }
    initialized.value = true
  }

  async function login(email: string, password: string) {
    const { data } = await authApi.login(email, password)
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    const { data: me } = await authApi.me()
    user.value = me
  }

  async function register(email: string, password: string, display_name?: string) {
    const { data } = await authApi.register(email, password, display_name)
    localStorage.setItem('access_token', data.access_token)
    localStorage.setItem('refresh_token', data.refresh_token)
    const { data: me } = await authApi.me()
    user.value = me
  }

  function logout() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    user.value = null
  }

  return { user, initialized, init, login, register, logout }
})
