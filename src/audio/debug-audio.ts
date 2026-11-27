import * as Tone from 'tone'
import { buildSong, calendarSteps, type Arrangement, type ContributionDay } from '@/core'
import { createEngine } from './engine'

export async function debugAudio(arrangement: Arrangement = 'lofi') {
  const patterns = {
    sparse: (step: number) => step % 20 === 0 ? 1 + step % 3 : 0,
    dense: (step: number) => 20 + (83 * step) % 281,
    bursty: (step: number) => step % 55 < 6 ? 500 * (step % 6 + 1) : 0,
  }

  const results = []
  for (const [name, countAt] of Object.entries(patterns)) {
    const days: ContributionDay[] = Array.from({ length: calendarSteps }, (_, step) => ({
      date: new Date(Date.UTC(2026, 0, 4 + step)).toISOString().slice(0, 10),
      count: countAt(step),
    }))
    const song = buildSong('debug-' + name, days, { arrangement })
    const seconds = 30 / song.bpm
    const previewSteps = Math.min(12 * 8, song.steps)
    const duration = previewSteps * seconds
    const live = Tone.getContext()
    const offline = new Tone.OfflineContext(2, duration + 3.1, 22050)
    let engine: ReturnType<typeof createEngine>
    try {
      Tone.setContext(offline)
      engine = createEngine(song.bpm, arrangement)
    } finally {
      Tone.setContext(live)
    }
    await engine.ready
    for (const note of song.notes) {
      if (note.step < previewSteps) engine.trigger(note, 0.025 + note.step * seconds)
    }
    const buffer = await offline.render(false)
    let peak = 0
    let finite = true
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      for (const sample of buffer.getChannelData(channel)) {
        if (!Number.isFinite(sample)) finite = false
        peak = Math.max(peak, Math.abs(sample))
      }
    }
    results.push({ name, bpm: song.bpm, peakDbFS: 20 * Math.log10(peak), passes: finite && peak > 0 && peak <= Tone.dbToGain(-3) })
  }
  return results
}
