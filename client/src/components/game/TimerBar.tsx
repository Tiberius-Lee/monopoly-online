interface Props {
  remaining: number | null
}

export default function TimerBar({ remaining }: Props) {
  if (remaining === null) return null

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const isLow = remaining < 60

  return (
    <div className={`text-sm font-mono ${isLow ? 'text-red-400 animate-pulse' : 'text-white/60'}`}>
      ⏱ {minutes}:{seconds.toString().padStart(2, '0')}
    </div>
  )
}
