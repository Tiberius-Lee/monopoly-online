import { useGameStore } from '../../stores/gameStore'

export default function TickerBar() {
  const messages = useGameStore((s) => s.tickerMessages)

  if (messages.length === 0) return null

  const latest = messages[messages.length - 1]

  return (
    <div className="fixed top-0 left-0 right-0 z-30 bg-black/40 backdrop-blur-sm border-b border-white/10 h-7 overflow-hidden">
      <div className="animate-marquee whitespace-nowrap py-1">
        <span className="text-yellow-400/80 text-xs font-medium">
          {latest}
        </span>
      </div>
    </div>
  )
}
