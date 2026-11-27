import { FFT, getContext } from 'tone'

const lowHz = 55
const highHz = 8000
const barCount = 64
const fftSize = 2048

export function createSpectrum(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d')!
  const gradient = context.createLinearGradient(0, canvas.height, 0, 0)
  gradient.addColorStop(0, '#457c66')
  gradient.addColorStop(1, '#d8ff98')
  let frame = 0
  let analyser: FFT | undefined

  function draw(active = false) {
    const bins = active ? analyser?.getValue() as Float32Array | undefined : undefined
    const binHz = getContext().sampleRate / (2 * fftSize)
    const width = canvas.width / barCount
    context.clearRect(0, 0, canvas.width, canvas.height)
    context.fillStyle = gradient
    for (let i = 0; i < barCount; i++) {
      const from = Math.round(lowHz * (highHz / lowHz) ** (i / barCount) / binHz)
      const to = Math.round(lowHz * (highHz / lowHz) ** ((i + 1) / barCount) / binHz)
      let peak = -90
      for (let bin = from; bins && bin < Math.max(from + 1, to); bin++) {
        peak = Math.max(peak, bins[bin] ?? -90)
      }
      const level = Math.min(1, (peak + 90) / 75)
      const height = 3 + level * (canvas.height - 8)
      context.fillRect(i * width + 2, canvas.height - height - 2, width - 4, height)
    }
  }

  function animate() {
    draw(true)
    frame = requestAnimationFrame(animate)
  }

  draw()
  return {
    start() {
      analyser ??= new FFT({ size: fftSize, smoothing: 0.75 })
      cancelAnimationFrame(frame)
      animate()
      return analyser
    },
    dispose() { analyser?.dispose() },
    stop() {
      cancelAnimationFrame(frame)
      draw()
    },
  }
}



