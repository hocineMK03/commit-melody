import { calendarCounts, playbackWeeks, type ContributionDay } from '@/core'
import { fetchContributionCalendar } from './calendar'

export const isUsername = (value: string) => /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(value)
export const cacheHeaders = { 'Cache-Control': 'public, max-age=86400, s-maxage=86400, stale-while-revalidate=86400' }

interface GitHubUser {
  login: string
  name: string | null
  bio: string | null
  avatar_url: string
  followers: number
  public_repos: number
  created_at: string
}
interface Repository {
  name: string
  language: string | null
  stargazers_count: number
  fork: boolean
}

export async function loadCalendar(username: string) {
  return isUsername(username) ? fetchContributionCalendar(username.toLowerCase()) : null
}

async function github<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch('https://api.github.com/users/' + path, {
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'commit-melody' },
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 86400 },
    })
    return response.ok ? await response.json() as T : null
  } catch {
    return null
  }
}

export function calendarStats(days: ContributionDay[]) {
  let streak = 0
  let longest = 0
  let previous = -Infinity
  for (const { date, count } of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    if (count <= 0) continue
    const timestamp = Date.parse(date)
    streak = timestamp - previous === 86400000 ? streak + 1 : 1
    longest = Math.max(longest, streak)
    previous = timestamp
  }
  return {
    contributions: days.reduce((total, day) => total + day.count, 0),
    activeDays: days.filter(day => day.count > 0).length,
    longest,
    playedBars: playbackWeeks(calendarCounts(days)).length,
  }
}

export async function loadProfile(username: string) {
  const days = await loadCalendar(username)
  if (!days) return null
  const login = username.toLowerCase()
  const [user, repos] = await Promise.all([
    github<GitHubUser>(login),
    github<Repository[]>(login + '/repos?sort=pushed&per_page=30&type=owner'),
  ])
  const languages = new Map<string, number>()
  for (const repo of repos ?? []) {
    if (!repo.fork && repo.language) languages.set(repo.language, (languages.get(repo.language) ?? 0) + 1)
  }
  const topLanguages = [...languages].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4).map(([name]) => name)
  const bestRepo = (repos ?? []).filter(repo => !repo.fork && repo.stargazers_count > 0)
    .sort((a, b) => b.stargazers_count - a.stargazers_count)[0]
  return { username: user?.login ?? login, days, user, topLanguages, bestRepo, stats: calendarStats(days) }
}

export type Profile = NonNullable<Awaited<ReturnType<typeof loadProfile>>>

