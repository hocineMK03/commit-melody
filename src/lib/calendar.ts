import type { ContributionDay } from '@/core'

export function parseContributionCalendar(html: string): ContributionDay[] {
  const counts = new Map<string, number>()
  for (const [, id, label] of html.matchAll(/<tool-tip\b[^>]*\sfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on\b/gi)) {
    counts.set(id, label.toLowerCase() === 'no' ? 0 : Number(label.replaceAll(',', '')))
  }
  const days: ContributionDay[] = []
  for (const [cell] of html.matchAll(/<td\b[^>]*\sdata-date="\d{4}-\d{2}-\d{2}"[^>]*>/gi)) {
    const date = /\sdata-date="([^"]+)"/i.exec(cell)?.[1]
    const id = /\sid="([^"]+)"/i.exec(cell)?.[1]
    const count = id === undefined ? undefined : counts.get(id)
    if (!date || count === undefined || !Number.isSafeInteger(count)) {
      throw new Error('Unrecognized GitHub contribution cell')
    }
    days.push({ date, count })
  }
  if (!days.length) throw new Error('GitHub contribution calendar missing')
  return days.sort((a, b) => a.date.localeCompare(b.date))
}

const day = 86_400_000
type CacheEntry = { days: ContributionDay[]; freshUntil: number; staleUntil: number }
const calendars = new Map<string, CacheEntry>()
const pending = new Map<string, Promise<ContributionDay[] | null>>()

async function requestCalendar(username: string, retry: boolean): Promise<ContributionDay[] | null> {
  const url = 'https://github.com/users/' + encodeURIComponent(username) + '/contributions'
  const response = await fetch(url, {
    headers: { Accept: 'text/html', 'Accept-Language': 'en-US', 'User-Agent': 'commit-melody' },
    signal: AbortSignal.timeout(retry ? 7000 : 5000),
    ...(retry ? { cache: 'no-store' } : { next: { revalidate: 86400 } }),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('GitHub contribution calendar returned HTTP ' + response.status)
  return parseContributionCalendar(await response.text())
}

async function refreshCalendar(username: string, cached?: CacheEntry) {
  let days: ContributionDay[] | null
  try {
    days = await requestCalendar(username, false)
  } catch {
    try {
      days = await requestCalendar(username, true)
    } catch (error) {
      if (cached && cached.staleUntil > Date.now()) {
        cached.freshUntil = Math.min(cached.staleUntil, Date.now() + 30_000)
        return cached.days
      }
      console.warn('Could not load public contribution calendar for', username, error)
      throw error
    }
  }

  if (days === null) {
    calendars.delete(username)
  } else {
    if (!calendars.has(username) && calendars.size >= 1000) {
      const oldest = calendars.keys().next()
      if (!oldest.done) calendars.delete(oldest.value)
    }
    const now = Date.now()
    calendars.set(username, { days, freshUntil: now + day, staleUntil: now + 7 * day })
  }
  return days
}

export function fetchContributionCalendar(username: string): Promise<ContributionDay[] | null> {
  const cached = calendars.get(username)
  if (cached && cached.freshUntil > Date.now()) return Promise.resolve(cached.days)

  const existing = pending.get(username)
  if (existing) return existing
  const refresh = refreshCalendar(username, cached).finally(() => pending.delete(username))
  pending.set(username, refresh)
  return refresh
}
