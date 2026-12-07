import Holidays from 'date-holidays'

const hd = new Holidays('JP')

export function useHolidays() {
  function getHolidayMap(year: number): Map<string, string> {
    const map = new Map<string, string>()
    for (const h of hd.getHolidays(year) as any[]) {
      if (h.type === 'public') {
        map.set(h.date.substring(0, 10), h.name as string)
      }
    }
    return map
  }
  return { getHolidayMap }
}