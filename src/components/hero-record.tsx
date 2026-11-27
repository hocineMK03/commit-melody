'use client'

import { useState } from 'react'

export default function HeroRecord() {
  const [paused, setPaused] = useState(false)

  return (
    <div className="hero-art">
      <div className="sleeve">
        <div className="sleeve-top" aria-hidden="true"><span>COMMIT<br />MELODY</span><span>33⅓<br />RPM</span></div>
        <div className="record" data-paused={paused} aria-hidden="true">
          <div className="record-label"><span>CM</span><i /></div>
        </div>
        <div className="sleeve-bottom">
          <span aria-hidden="true">PUBLIC CONTRIBUTIONS</span>
          <button className="record-motion" type="button" onClick={() => setPaused(value => !value)}>
            {paused ? 'Resume spin' : 'Pause spin'}
          </button>
        </div>
      </div>
    </div>
  )
}
