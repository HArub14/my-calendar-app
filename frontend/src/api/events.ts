import type { Event, EventCreate, EventUpdate } from '@/types'
import client from './client'

export const eventsApi = {
  list: (start: string, end: string) =>
    client.get<Event[]>('/events', { params: { start, end } }),

  get: (id: number) =>
    client.get<Event>(`/events/${id}`),

  create: (data: EventCreate) =>
    client.post<Event>('/events', data),

  update: (id: number, data: EventUpdate) =>
    client.patch<Event>(`/events/${id}`, data),

  delete: (id: number) =>
    client.delete(`/events/${id}`),
}
