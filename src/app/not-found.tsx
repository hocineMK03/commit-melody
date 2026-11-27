import Link from 'next/link'

export default function NotFound() {
  return <main className="shell showcase"><h1>Profile not found.</h1><Link className="text-link" href="/">← Try another username</Link></main>
}
