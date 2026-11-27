import Link from 'next/link'
import UsernameForm from '@/components/username-form'

export default function Home() {
  return (
    <main className="shell home">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow hero-label"><span aria-hidden="true" /> GITHUB → MUSIC</p>
          <h1>Hear your year<br />in <em>code.</em></h1>
          <p className="lede">Turn your GitHub activity into a track. Play your contribution calendar, explore your developer stats, and share your record on your README.</p>
          <UsernameForm />
          <Link className="text-link" href="/u/hocineMK03">Hear an example <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="sleeve">
            <div className="sleeve-top"><span>COMMIT<br />MELODY</span><span>33⅓<br />RPM</span></div>
            <div className="record"><div className="record-label"><span>CM</span><i /></div></div>
            <div className="sleeve-bottom"><span>PUBLIC CONTRIBUTIONS</span><span>STEREO</span></div>
          </div>
        </div>
      </section>
      <section className="home-down">
        <div><p className="eyebrow">THE SHOWCASE</p><h2>Different calendars. Different tracks.</h2></div>
        <Link className="button secondary" href="/showcase">Browse profiles ↗</Link>
      </section>
    </main>
  )
}
