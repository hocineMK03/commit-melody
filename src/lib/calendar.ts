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

export async function fetchContributionCalendar(username: string): Promise<ContributionDay[] | null> {
  const url = 'https://github.com/users/' + encodeURIComponent(username) + '/contributions'
  const response = await fetch(url, {
    headers: { Accept: 'text/html', 'Accept-Language': 'en-US', 'User-Agent': 'commit-melody' },
    signal: AbortSignal.timeout(10000),
    next: { revalidate: 86400 },
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error('GitHub calendar request failed')
  return parseContributionCalendar(await response.text())
}
