import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Player from '@/components/player'
import Embed from '@/components/embed'
import RetryProfile from '@/components/retry-profile'
import { isUsername, loadProfile } from '@/lib/profile'

type Params = { params: Promise<{ username: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params
  return { title: isUsername(username) ? '@' + username : 'Profile', description: 'Listen to a GitHub contribution calendar.' }
}

export default async function ProfilePage({ params }: Params) {
  const { username } = await params
  let profile
  try {
    profile = await loadProfile(username)
  } catch {
    return (
      <main className="shell showcase">
        <header className="page-heading"><h1>Couldn’t load the calendar.</h1><p>GitHub didn’t return a usable contribution calendar for this profile.</p></header>
        <div className="embed-actions"><RetryProfile /><Link href="/" className="button secondary">Back to home</Link></div>
      </main>
    )
  }
  if (!profile) notFound()
  const { user, stats } = profile
  const numbers = [
    [stats.contributions.toLocaleString('en-US'), 'Contributions'],
    [String(stats.activeDays), 'Active days'],
    [stats.longest + 'd', 'Longest streak'],
    [String(stats.playedBars), 'Song bars'],
  ]
  if (user) numbers.push([user.public_repos.toLocaleString('en-US'), 'Public repos'], [user.followers.toLocaleString('en-US'), 'Followers'])

  return (
    <main className="shell profile">
      <Link className="text-link back" href="/showcase">← Showcase</Link>
      <header className="profile-heading">
        {user?.avatar_url && <Image src={user.avatar_url} width={76} height={76} alt="" unoptimized className="avatar" />}
        <div><p className="eyebrow">GITHUB SESSION</p><h1>@{profile.username}</h1><p>{user?.name && user.name !== profile.username ? user.name + ' · ' : ''}{user?.created_at ? 'On GitHub since ' + user.created_at.slice(0, 4) : 'Public contribution calendar'}</p></div>
        <a className="button secondary" href={'https://github.com/' + profile.username}>GitHub profile ↗</a>
      </header>
      <div className="profile-grid">
        <Player username={profile.username} days={profile.days} />
        <section className="panel profile-stats" aria-labelledby="stats-title">
          <span className="eyebrow">PUBLIC GITHUB DATA</span>
          <h2 id="stats-title">Track notes</h2>
          {user?.bio && <p className="bio">{user.bio}</p>}
          <dl className="stats-grid">{numbers.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          {profile.topLanguages.length > 0 && <div className="language-group"><h3>Languages in recent repos</h3><ul>{profile.topLanguages.map(language => <li key={language}>{language}</li>)}</ul></div>}
          {profile.bestRepo && <div className="featured"><h3>Featured recent repo</h3><a href={'https://github.com/' + profile.username + '/' + encodeURIComponent(profile.bestRepo.name)}>{profile.bestRepo.name} ↗</a><span>★ {profile.bestRepo.stargazers_count.toLocaleString('en-US')}</span></div>}
        </section>
      </div>
      <Embed username={profile.username} />
    </main>
  )
}

