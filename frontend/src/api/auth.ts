import type { TokenResponse, User } from '@/types'
import client from './client'

export const authApi = {
  register: (email: string, password: string, display_name?: string) =>
    client.post<TokenResponse>('/auth/register', { email, password, display_name }),

  login: (email: string, password: string) =>
    client.post<TokenResponse>('/auth/login', { email, password }),

  refresh: (refresh_token: string) =>
    client.post<TokenResponse>('/auth/refresh', { refresh_token }),

  me: () =>
    client.get<User>('/auth/me'),
}
