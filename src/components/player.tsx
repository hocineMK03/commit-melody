'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { arrangements, buildSong, calendarCounts, calendarSteps, stepSeconds, type Arrangement, type ContributionDay, type Options } from '@/core'

type Session = { stop: () => void }

export default function Player({ username, days }: { username: string; days: ContributionDay[] }) {
  const [arrangement, setArrangement] = useState<Arrangement>('lofi')
  const [scale, setScale] = useState<NonNullable<Options['scale']>>('minor')
  const [state, setState] = useState<'idle' | 'starting' | 'playing'>('idle')
  const [error, setError] = useState(false)
  const [audioReady, setAudioReady] = useState(false)
  const toneModule = useRef<typeof import('tone') | null>(null)
  const spectrumCanvas = useRef<HTMLCanvasElement>(null)
  const calendarCanvas = useRef<HTMLCanvasElement>(null)
  const session = useRef<Session | null>(null)
  const sequence = useRef(0)
  const song = useMemo(() => buildSong(username, days, { scale: scale === 'minor' ? undefined : scale, arrangement }), [username, days, scale, arrangement])
  const counts = useMemo(() => calendarCounts(days), [days])

  const draw = useCallback((cell = -1, week = -1) => {
    const context = calendarCanvas.current?.getContext('2d')
    if (!context) return
    context.clearRect(0, 0, context.canvas.width, context.canvas.height)
    for (let i = 0; i < calendarSteps; i++) {
      const column = Math.floor(i / 7)
      const count = counts[i]
      context.fillStyle = i === cell ? '#edffbc' : column === week ? '#93a67d' : count
        ? 'hsl(83 48% ' + Math.min(76, 35 + 6 * Math.log2(count + 1)) + '%)' : '#32392e'
      context.fillRect(column * 20, i % 7 * 20, 17, 17)
    }
  }, [counts])

  const disposeSession = useCallback(() => {
    sequence.current++
    session.current?.stop()
    session.current = null
  }, [])

  const stop = useCallback(() => {
    disposeSession()
    setState('idle')
    draw()
  }, [disposeSession, draw])

  useEffect(() => {
    draw()
    return disposeSession
  }, [disposeSession, draw])

  useEffect(() => {
    let mounted = true
    void import('tone').then(Tone => {
      if (!mounted) return
      toneModule.current = Tone
      setAudioReady(true)
    }).catch(() => { if (mounted) setError(true) })
    return () => { mounted = false }
  }, [])

  async function play() {
    if (state === 'playing') {
      stop()
      return
    }
    const Tone = toneModule.current
    if (!spectrumCanvas.current || !Tone) return
    const id = ++sequence.current
    const canvas = spectrumCanvas.current
    setState('starting')
    setError(false)
    let pending: Session | undefined
    try {
      await Tone.start()
      const [{ createEngine }, { createSpectrum }] = await Promise.all([
        import('@/audio/engine'), import('@/audio/spectrum'),
      ])
      if (id !== sequence.current) return
      const engine = createEngine(song.bpm, song.arrangement, song.leadVariant)
      pending = { stop: engine.stop }
      await engine.ready
      if (id !== sequence.current) {
        pending.stop()
        return
      }
      const transport = Tone.getTransport()
      const scheduler = Tone.getDraw()
      const spectrum = createSpectrum(canvas)
      session.current = {
        stop() {
          scheduler.cancel(0)
          transport.stop()
          transport.cancel()
          transport.position = 0
          spectrum.stop()
          spectrum.dispose()
          engine.stop()
        },
      }
      engine.connectAnalyser(spectrum.start())
      const timeAt = (step: number) => stepSeconds(step, song.bpm, song.feel)
      const lead = 0.025
      transport.bpm.value = song.bpm
      for (const event of song.automation) {
        transport.schedule(time => engine.automate(event, time), lead - 0.01 + timeAt(event.step))
      }
      for (const note of song.notes) {
        transport.schedule(time => engine.trigger(note, time), lead + timeAt(note.step))
      }
      for (let step = 0; step < song.steps; step++) {
        const day = step % 8
        const week = song.weeks[Math.floor(step / 8)]
        transport.schedule(time => scheduler.schedule(() => draw(day === 7 ? -1 : week * 7 + day, week), time), lead + timeAt(step))
      }
      transport.schedule(time => scheduler.schedule(stop, time), lead + timeAt(song.steps))
      transport.start()
      setState('playing')
    } catch {
      if (id !== sequence.current) {
        pending?.stop()
        return
      }
      if (!session.current) pending?.stop()
      stop()
      setError(true)
    }
  }

  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return
    const debugAudio = async (genre?: Arrangement, full?: boolean) => (await import('@/audio/debug-audio')).debugAudio(genre, full)
    Object.assign(window, { debugAudio })
  }, [])

  return (
    <section className="player panel" aria-labelledby="player-title">
      <div className="player-head">
        <div><span className="eyebrow">THE TRACK</span><h2 id="player-title">{song.key} <span>·</span> {song.bpm} BPM</h2></div>
        <button className="button play" type="button" onClick={play} disabled={!audioReady || state === 'starting'}>
          {state === 'playing' ? '■ Stop' : state === 'starting' ? 'Starting…' : '▶ Play track'}
        </button>
      </div>
      {error && <p role="alert">Audio could not start. Try pressing Play again.</p>}
      <canvas className="spectrum" ref={spectrumCanvas} width={1060} height={200} aria-label="Live audio frequency spectrum" />
      <div className="axis" aria-hidden="true"><span>25 Hz</span><span>12 kHz</span></div>
      <canvas className="calendar" ref={calendarCanvas} width={1060} height={140} aria-label="53-week contribution calendar and synced playhead" />
      <div className="player-settings">
        <label>Scale<select value={scale} onChange={event => { stop(); setScale(event.target.value as typeof scale) }}>
          <option value="minor">Minor</option><option value="major">Major</option><option value="pentatonic">Pentatonic</option>
        </select></label>
        <label>Arrangement<select value={arrangement} onChange={event => { stop(); setArrangement(event.target.value as Arrangement) }}>
          {Object.entries(arrangements).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select></label>
      </div>
    </section>
  )
}
