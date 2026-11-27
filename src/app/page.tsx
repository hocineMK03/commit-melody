import Link from 'next/link'
import UsernameForm from '@/components/username-form'
import HeroRecord from '@/components/hero-record'

export default function Home() {
  return (
    <main className="shell home">
      <section className="hero">
        <div className="hero-copy">
          <h1>Hear your year<br />in <em>code.</em></h1>
          <p className="lede">Turn your GitHub activity into a track. Play your contribution calendar, explore your developer stats, and share your record on your README.</p>
          <UsernameForm />
          <Link className="text-link" href="/u/hocineMK03">Hear an example <span aria-hidden="true">↗</span></Link>
        </div>
        <HeroRecord />
      </section>
      <section className="home-down">
        <h2>Different calendars. Different tracks.</h2>
        <Link className="button secondary" href="/showcase">Browse profiles ↗</Link>
      </section>
    </main>
  )
}
