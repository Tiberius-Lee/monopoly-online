import type { Cell, PropertyCell } from 'shared/types'

const GROUP_COLORS: Record<string, string> = {
  '东南亚': '#8d6e63',
  '非洲组': '#4dd0e1',
  '南美组': '#f06292',
  '东欧组': '#ffb74d',
  '南欧组': '#ef5350',
  '东亚组': '#fff176',
  '西欧组': '#42a5f5',
  '北美组': '#66bb6a',
  '顶级组': '#ab47bc',
  '大洋洲组': '#ff8a65',
  '中东组': '#ce93d8',
}

const LEVEL_NAMES = ['', '🏠', '🏘️', '🏰', '🏙️']

interface Props {
  cell: Cell
  players: { id: string; name: string; color: string; position: number }[]
}

function isOwnable(cell: Cell): cell is { type: 'property' | 'airport' | 'utility' } & Cell {
  return cell.type === 'property' || cell.type === 'airport' || cell.type === 'utility'
}

export default function BoardCell({ cell, players }: Props) {
  const tokensHere = players.filter(p => p.position === cell.index)

  return (
    <div
      className={`
        relative border border-white/10 text-[8px] sm:text-[10px] flex flex-col items-center justify-start
        overflow-hidden transition-colors
        ${getCellBg(cell)}
      `}
      style={{ padding: '2px' }}
    >
      {/* 色组条 */}
      {cell.type === 'property' && (
        <div
          className="w-full h-[3px] shrink-0 rounded-t"
          style={{ backgroundColor: GROUP_COLORS[cell.group] || '#666' }}
        />
      )}

      {/* 名称 */}
      <span className="font-medium text-center leading-tight mt-0.5 px-0.5 text-white/90">
        {cell.name}
      </span>

      {/* 价格/税务 */}
      {cell.type === 'property' && (
        <span className="text-[7px] sm:text-[8px] text-white/60">${cell.price}</span>
      )}
      {cell.type === 'airport' && (
        <span className="text-[7px] sm:text-[8px] text-white/60">$2,000</span>
      )}
      {cell.type === 'utility' && (
        <span className="text-[7px] sm:text-[8px] text-white/60">$1,500</span>
      )}
      {cell.type === 'tax' && (
        <span className="text-[7px] sm:text-[8px] text-white/60">
          {cell.taxType === 'income' ? '10%' : `$${cell.amount}`}
        </span>
      )}

      {/* 等级 */}
      {cell.type === 'property' && cell.level > 0 && (
        <span className="text-[10px] sm:text-xs">{LEVEL_NAMES[cell.level]}</span>
      )}

      {/* 所有者标记 */}
      {(cell.type === 'property' || cell.type === 'airport' || cell.type === 'utility') && cell.ownerId && (
        <div
          className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: players.find(p => p.id === cell.ownerId)?.color || '#fff' }}
        />
      )}

      {/* 抵押标记 */}
      {isOwnable(cell) && cell.mortgaged && (
        <span className="absolute top-0 right-0 text-[7px] text-red-400 font-bold bg-black/40 px-0.5 rounded">押</span>
      )}

      {/* 玩家棋子 */}
      {tokensHere.length > 0 && (
        <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
          {tokensHere.map(p => (
            <div
              key={p.id}
              className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border border-white/50 shadow-sm"
              style={{ backgroundColor: p.color }}
              title={p.name}
            />
          ))}
        </div>
      )}

      {/* 路障标记 */}
      {/* 功能格图标 */}
      {cell.type === 'functional' && (
        <span className="text-xs sm:text-sm mt-0.5">
          {cell.funcType === 'go' && '🚀'}
          {cell.funcType === 'jail' && '🔒'}
          {cell.funcType === 'parking' && '🅿️'}
          {cell.funcType === 'go_to_jail' && '👮'}
        </span>
      )}
      {cell.type === 'event' && <span className="text-xs sm:text-sm mt-0.5">❓</span>}
      {cell.type === 'item' && <span className="text-xs sm:text-sm mt-0.5">🎁</span>}
    </div>
  )
}

function getCellBg(cell: Cell): string {
  switch (cell.type) {
    case 'property': return 'bg-slate-800/80'
    case 'airport': return 'bg-blue-900/50'
    case 'utility': return 'bg-teal-900/50'
    case 'event': return 'bg-purple-900/40'
    case 'item': return 'bg-amber-900/40'
    case 'tax': return 'bg-red-900/30'
    case 'functional': return 'bg-emerald-900/50'
  }
}
