import {
  addHours,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns'
import { ja } from 'date-fns/locale'

export {
  addHours,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
  ja,
}

export function formatMonth(date: Date): string {
  return format(date, 'yyyy年M月', { locale: ja })
}

export function formatDisplay(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'M月d日', { locale: ja })
}

export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'HH:mm')
}

export function toLocalDatetimeInput(iso: string): string {
  // Treat naive ISO strings (no timezone) as UTC
  const hasTimezone = /[Zz]|[+-]\d{2}:?\d{2}$/.test(iso)
  const normalized = hasTimezone ? iso : iso + 'Z'
  const d = parseISO(normalized)
  return format(d, "yyyy-MM-dd'T'HH:mm")
}
