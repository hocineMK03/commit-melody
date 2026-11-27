import { calendarWeeks } from '@/core'

const spacing = 20
const width = calendarWeeks * spacing
const gridHeight = 7 * spacing

export default function ContributionGraph({ levels, label, week = -1, cell = -1, sequencer = false }: {
  levels: readonly number[]
  label: string
  week?: number
  cell?: number
  sequencer?: boolean
}) {
  const top = sequencer ? 10 : 0
  return (
    <svg className="contribution-graph" viewBox={`0 0 ${width} ${gridHeight + top}`} role="img" aria-label={label}>
      {week >= 0 && sequencer && <rect className="graph-week" x={week * spacing} y={top} width={spacing} height={gridHeight} />}
      {levels.map((level, index) => (
        <rect key={index} className={`grid-${level}`} x={Math.floor(index / 7) * spacing + 2}
          y={index % 7 * spacing + top + 2} width={16} height={16} rx={2} />
      ))}
      {week >= 0 && sequencer && (
        <g className="graph-playhead" aria-hidden="true">
          <path d={`M${week * spacing + 5} 0 h10 l-5 7z`} />
          <rect x={week * spacing} y={top} width={1.5} height={gridHeight} />
        </g>
      )}
      {cell >= 0 && levels[cell] > 0 && (
        <rect key={cell} className="note-pulse" x={Math.floor(cell / 7) * spacing + 4}
          y={cell % 7 * spacing + top + 4} width={12} height={12} rx={1} aria-hidden="true" />
      )}
    </svg>
  )
}
