import { ImageResponse } from 'next/og'
import { calendarCounts, songMetadata } from '@/core'
import { cacheHeaders, loadProfile } from '@/lib/profile'

async function avatarData(url?: string) {
  if (!url?.startsWith('https://avatars.githubusercontent.com/')) return
  try {
    const avatar = new URL(url)
    avatar.searchParams.set('s', '96')
    const response = await fetch(avatar, {
      redirect: 'error',
      signal: AbortSignal.timeout(2500),
      next: { revalidate: 86400 },
    })
    const type = response.headers.get('content-type')
    if (!response.ok || (type !== 'image/png' && type !== 'image/jpeg')) return
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length <= 128_000) return 'data:' + type + ';base64,' + bytes.toString('base64')
  } catch {
    return
  }
}

export async function GET(_: Request, { params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  let profile
  try {
    profile = await loadProfile(username)
  } catch {
    return new Response('GitHub calendar unavailable', { status: 502 })
  }
  if (!profile) return new Response('User not found', { status: 404 })

  const avatar = await avatarData(profile.user?.avatar_url)
  const song = songMetadata(profile.username, profile.days)
  const values = calendarCounts(profile.days)
  const stats = [
    [profile.stats.contributions.toLocaleString('en-US'), 'Contributions'],
    [String(profile.stats.activeDays), 'Active days'],
    [profile.stats.longest + 'd', 'Longest streak'],
    profile.user ? [profile.user.public_repos.toLocaleString('en-US'), 'Public repos'] : [String(profile.stats.playedBars), 'Song bars'],
  ]
  if (profile.user) stats.push([profile.user.followers.toLocaleString('en-US'), 'Followers'])
  const colors = ['#33382f', '#4e6b3f', '#6d994a', '#a7cb66', '#d8fa9e']

  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', background: '#1b211a', color: '#f4f0de', padding: 36, flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dcff9a', fontSize: 18 }}>
        <span>COMMIT MELODY</span><span>GITHUB SESSION</span>
      </div>
      {avatar && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatar} alt="" width={82} height={82} style={{ position: 'absolute', right: 36, top: 68, borderRadius: 41, border: '2px solid #97ae71' }} />
      )}
      <div style={{ display: 'flex', fontSize: Math.min(54, 1100 / profile.username.length), fontWeight: 700, marginTop: 13 }}>@{profile.username}</div>
      <div style={{ display: 'flex', color: '#d0d8bb', fontSize: 21 }}>{song.key} · {song.bpm} BPM{profile.topLanguages.length ? ' · ' + profile.topLanguages.slice(0, 2).join(' / ') : ''}</div>
      <div style={{ display: 'flex', marginTop: 23, gap: 3 }}>
        {Array.from({ length: 53 }, (_, column) => (
          <div key={column} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {values.slice(column * 7, column * 7 + 7).map((count, day) => (
              <span key={day} style={{ width: 12, height: 10, borderRadius: 2, background: colors[Math.min(4, Math.ceil(Math.log2(count + 1) / 2))] }} />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 23, borderTop: '1px solid #515848', paddingTop: 17 }}>
        {stats.map(([value, label]) => (
          <div key={label} style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 30, fontWeight: 700 }}>{value}</span>
            <span style={{ fontSize: 16, color: '#d0d8bb' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>,
    { width: 880, height: 400, headers: cacheHeaders },
  )
}


