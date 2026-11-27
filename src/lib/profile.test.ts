import { afterEach, expect, it, vi } from 'vitest'
import { GET as getCalendar } from '@/app/api/u/[...segments]/route'
import { fetchContributionCalendar } from './calendar'
import { calendarStats, loadProfile } from './profile'

const fixture = '<td id="d2" data-date="2026-11-02"></td><td id="d1" data-date="2026-11-01"></td><tool-tip for="d1">1,004 contributions on November 1st.</tool-tip><tool-tip for="d2">1 contribution on November 2nd.</tool-tip>'

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks() })

it('serves the legacy data and SVG routes and reports missing users', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockImplementation((input: string) => Promise.resolve(input.includes('/absent/') ? new Response(null, { status: 404 }) : new Response(fixture))))
  const request = (segments: string[]) => getCalendar(new Request('https://example.com/api/u/test.svg?scale=major&theme=light'), { params: Promise.resolve({ segments }) })
  const data = await request(['Test', 'data'])
  expect((await data.json()).days).toEqual([{ date: '2026-11-01', count: 1004 }, { date: '2026-11-02', count: 1 }])
  const svg = await request(['Test.svg'])
  expect(svg.headers.get('content-type')).toContain('image/svg+xml')
  expect(await svg.text()).toContain('major')
  expect((await request(['absent.svg'])).status).toBe(404)
})

it('keeps the calendar when profile metadata is rate-limited', async () => {
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce(new Response(fixture))
    .mockResolvedValue(new Response(null, { status: 403 })))
  const profile = await loadProfile('MetadataTest')
  expect(profile?.user).toBeNull()
  expect(profile?.topLanguages).toEqual([])
  expect(profile?.stats).toEqual({ contributions: 1005, activeDays: 2, longest: 2, playedBars: 2 })
})

it('counts a contribution streak by date and resets it across missing days', () => {
  expect(calendarStats([
    { date: '2026-11-03', count: 4 },
    { date: '2026-11-01', count: 5 },
    { date: '2026-11-04', count: 3 },
  ]).longest).toBe(2)
})


it('shares simultaneous requests and retries a failed calendar fetch without Next caching', async () => {
  const fetcher = vi.fn().mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce(new Response(fixture))
  vi.stubGlobal('fetch', fetcher)
  const [first, second] = await Promise.all([fetchContributionCalendar('retry-test'), fetchContributionCalendar('retry-test')])
  expect(first).toEqual(second)
  expect(first?.[0].count).toBe(1004)
  expect(fetcher).toHaveBeenCalledTimes(2)
  expect(fetcher.mock.calls[1][1]).toMatchObject({ cache: 'no-store' })
  expect(await fetchContributionCalendar('retry-test')).toEqual(first)
  expect(fetcher).toHaveBeenCalledTimes(2)
})

it('serves the previous calendar after the refresh and retry both fail', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  const fetcher = vi.fn().mockResolvedValueOnce(new Response(fixture)).mockRejectedValue(new Error('network down'))
  vi.stubGlobal('fetch', fetcher)
  const first = await fetchContributionCalendar('stale-test')
  now.mockReturnValue(1_000_000 + 86_400_001)
  expect(await fetchContributionCalendar('stale-test')).toEqual(first)
  expect(await fetchContributionCalendar('stale-test')).toEqual(first)
  expect(fetcher).toHaveBeenCalledTimes(3)
})
