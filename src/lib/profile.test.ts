import { afterEach, expect, it, vi } from 'vitest'
import { GET as getCalendar } from '@/app/api/u/[...segments]/route'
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
