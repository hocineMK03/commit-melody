'use client'

import { useState } from 'react'

export default function Embed({ username }: { username: string }) {
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState('')
  const image = '/' + username + '.png'
  async function copy() {
    const { origin } = window.location
    const markdown = '[![Commit Melody for ' + username + '](' + origin + image + ')](' + origin + '/u/' + username + ')'
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
    } catch {
      setFallback(markdown)
    }
  }
  return (
    <section className="panel embed" aria-labelledby="embed-title">
      <div><span className="eyebrow">SHARE YOUR TRACK</span><h2 id="embed-title">Put it on your README.</h2></div>
      <div className="embed-actions">
        <button className="button" type="button" onClick={copy}>{copied ? '✓ Markdown copied' : 'Copy Markdown'}</button>
        <a className="button secondary" href={image} download={username + '-commit-melody.png'}>Download PNG ↓</a>
      </div>
      {fallback && <textarea aria-label="README Markdown" value={fallback} readOnly onFocus={event => event.currentTarget.select()} />}
    </section>
  )
}
