import { calendarCounts, playbackWeeks, songMetadata } from '@/core'
import { cacheHeaders, loadCalendar } from '@/lib/profile'

const cors = { 'Access-Control-Allow-Origin': '*' }
const svgHeaders = { ...cors, ...cacheHeaders, 'Content-Type': 'image/svg+xml; charset=utf-8' }

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, OPTIONS' } })
}

export async function GET(request: Request, { params }: { params: Promise<{ segments: string[] }> }) {
  const { segments } = await params
  const svg = segments.length === 1 && segments[0].endsWith('.svg')
  if (!svg && !(segments.length === 2 && segments[1] === 'data')) return new Response(null, { status: 404 })
  const username = svg ? segments[0].slice(0, -4) : segments[0]
  try {
    const days = await loadCalendar(username)
    if (!days) {
      return svg
        ? new Response('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="32"><text x="8" y="21">user not found</text></svg>', { status: 404, headers: svgHeaders })
        : Response.json({ error: 'User not found' }, { status: 404, headers: cors })
    }
    if (!svg) return Response.json({ days }, { headers: { ...cors, ...cacheHeaders } })

    const query = new URL(request.url).searchParams
    const light = query.get('theme') === 'light'
    const value = query.get('scale')
    const scale = value === 'major' || value === 'pentatonic' ? value : 'minor'
    const song = songMetadata(username, days, { scale })
    const counts = calendarCounts(days)
    const weeks = playbackWeeks(counts)
    const sweep = weeks.map((week, bar) =>
      (100 * bar / weeks.length) + '%{transform:translateX(' + (10 * week) + 'px)}').join('')
    const cells = counts.map((count, day) =>
      '<rect x="' + (8 + Math.floor(day / 7) * 10) + '" y="' + (32 + day % 7 * 10) + '" width="8" height="8" rx="2" fill="' +
      (count ? '#7dad49' : light ? '#dce1d3' : '#333d30') + '"/>').join('')
    const duration = weeks.length * 240 / song.bpm
    const last = weeks.at(-1)! * 10
    return new Response(
      '<svg xmlns="http://www.w3.org/2000/svg" width="546" height="110" viewBox="0 0 546 110"><title>' + song.title +
      '</title><style>@keyframes sweep{' + sweep + '100%{transform:translateX(' + last + 'px)}}.head{animation:sweep ' +
      duration + 's steps(1,end) infinite}@media(prefers-reduced-motion:reduce){.head{animation:none}}</style><rect width="100%" height="100%" rx="8" fill="' +
      (light ? '#f1f0e5' : '#191e18') + '"/><path d="M9 9v14l12-7z" fill="#7dad49"/><text x="28" y="22" font-family="sans-serif" fill="' +
      (light ? '#191e18' : '#f1f0e5') + '">' + song.title + '</text>' + cells +
      '<rect class="head" x="8" y="32" width="8" height="68" fill="#dcff9a" opacity=".55"/></svg>', { headers: svgHeaders },
    )
  } catch {
    return Response.json({ error: 'Contribution service unavailable' }, { status: 502, headers: cors })
  }
}

