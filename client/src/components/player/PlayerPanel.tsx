import type { Player } from 'shared/types'

interface Props {
  players: Player[]
  currentPlayerId: string
  myId: string
}

export default function PlayerPanel({ players, currentPlayerId, myId }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto py-2 px-1">
      {players.map((p) => (
        <div
          key={p.id}
          className={`
            flex-shrink-0 rounded-xl px-3 py-2 min-w-[80px] text-center transition-all
            ${p.bankrupt ? 'opacity-30' : ''}
            ${p.id === currentPlayerId
              ? 'bg-yellow-400/20 border-2 border-yellow-400 scale-105'
              : 'bg-white/5 border border-white/10'}
          `}
        >
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: p.color }}
            />
            <span className="text-xs font-bold text-white truncate max-w-[60px]">
              {p.name}
              {p.id === myId && ' (你)'}
            </span>
          </div>
          <span className="text-sm font-mono text-yellow-400">${p.cash.toLocaleString()}</span>
          {p.inJail && <span className="text-xs text-red-400 block">🔒 监狱</span>}
          {p.bankrupt && <span className="text-xs text-gray-500 block">破产</span>}
        </div>
      ))}
    </div>
  )
}
