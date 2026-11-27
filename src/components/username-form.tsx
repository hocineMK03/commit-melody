'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

export default function UsernameForm({ compact = false }: { compact?: boolean }) {
  const router = useRouter()
  const [username, setUsername] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = username.trim()
    if (value) router.push('/u/' + encodeURIComponent(value))
  }
  return (
    <form className={'username-form' + (compact ? ' compact' : '')} onSubmit={submit}>
      <label className="sr-only" htmlFor="github-username">GitHub username</label>
      <div className="username-input">
        <span aria-hidden="true">@</span>
        <input id="github-username" required pattern={'[A-Za-z0-9][A-Za-z0-9\\-]{0,38}'} value={username}
          onChange={event => setUsername(event.target.value)} placeholder="GitHub username" autoCapitalize="none" spellCheck={false} />
      </div>
      <button className="button" type="submit">Make my track <span aria-hidden="true">↗</span></button>
    </form>
  )
}
