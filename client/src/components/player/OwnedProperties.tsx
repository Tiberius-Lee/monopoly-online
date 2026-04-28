import socket from '../../lib/socket'
import type { Cell } from 'shared/types'

interface Props {
  properties: { index: number; name: string; mortgaged: boolean; level: number; price: number }[]
  roomCode: string
  visible: boolean
}

export default function OwnedProperties({ properties, roomCode, visible }: Props) {
  if (!visible || properties.length === 0) return null

  return (
    <div className="fixed bottom-24 left-2 right-2 z-20 max-h-40 overflow-y-auto bg-slate-800/95 backdrop-blur rounded-xl border border-white/20 p-3">
      <h3 className="text-xs text-white/60 mb-2">🏘 资产管理</h3>
      <div className="flex flex-wrap gap-2">
        {properties.map((p) => (
          <div
            key={p.index}
            className={`flex items-center gap-2 text-xs px-2 py-1.5 rounded-lg ${
              p.mortgaged ? 'bg-red-900/50 border border-red-500/30' : 'bg-white/10'
            }`}
          >
            <span className="text-white/80 truncate max-w-[60px]">{p.name}</span>
            {p.level > 0 && <span className="text-amber-400">Lv{p.level}</span>}
            {p.mortgaged ? (
              <button
                className="text-green-400 font-bold hover:text-green-300"
                onClick={() => socket.emit('turn:redeem', { roomCode, cellIndex: p.index })}
              >
                赎回
              </button>
            ) : (
              <button
                className="text-orange-400 font-bold hover:text-orange-300"
                onClick={() => socket.emit('turn:mortgage', { roomCode, cellIndex: p.index })}
                disabled={p.level > 0}
                title={p.level > 0 ? '有建筑无法抵押' : '抵押获得资金'}
              >
                抵押
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
