import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import UsernameForm from '@/components/username-form'

export const metadata: Metadata = { title: 'Showcase' }

const profiles = ['hocineMK03', 'torvalds', 'sindresorhus']

export default function Showcase() {
  return (
    <main className="shell showcase">
      <header className="page-heading"><p className="eyebrow">THE SHOWCASE</p><h1>Developer tracks.</h1><p>Pick a profile to play its calendar and see the GitHub activity behind the track.</p></header>
      <div className="showcase-grid">
        {profiles.map(username => (
          <Link className="showcase-card" key={username} href={'/u/' + username}>
            <Image src={'/' + username + '.png'} width={880} height={400} alt="" unoptimized />
            <span><strong>@{username}</strong><span aria-hidden="true">▶</span></span>
          </Link>
        ))}
      </div>
      <section className="panel showcase-form"><h2>Find your track.</h2><UsernameForm compact /></section>
    </main>
  )
}

