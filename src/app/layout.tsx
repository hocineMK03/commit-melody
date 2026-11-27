import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Commit Melody', template: '%s | Commit Melody' },
  description: 'Turn your public GitHub activity into a track and a shareable profile card.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header shell">
          <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">▮▮▮</span> Commit Melody</Link>
          <nav aria-label="Main navigation"><Link href="/showcase">Showcase <span aria-hidden="true">↗</span></Link></nav>
        </header>
        {children}
        <footer className="site-footer shell"><span>Commit Melody</span><span>Made from public GitHub activity.</span></footer>
      </body>
    </html>
  )
}
