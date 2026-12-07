import type { Category } from '@/types'
import client from './client'

export const categoriesApi = {
  list: () =>
    client.get<Category[]>('/categories'),

  create: (name: string, color: string) =>
    client.post<Category>('/categories', { name, color }),

  update: (id: number, data: { name?: string; color?: string }) =>
    client.put<Category>(`/categories/${id}`, data),

  delete: (id: number) =>
    client.delete(`/categories/${id}`),
}
