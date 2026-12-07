export interface User {
  id: number
  email: string
  display_name: string | null
  timezone: string
  created_at: string
}

export interface Category {
  id: number
  name: string
  color: string
  created_at: string
}

export interface Event {
  id: number
  title: string
  description: string | null
  start_at: string
  end_at: string
  all_day: boolean
  location: string | null
  category: Category | null
  recurring_rule: string | null
  created_at: string
  updated_at: string
}

export interface EventCreate {
  title: string
  description?: string
  start_at: string
  end_at: string
  all_day?: boolean
  location?: string
  category_id?: number
  recurring_rule?: string
}

export type EventUpdate = Partial<EventCreate>

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}
