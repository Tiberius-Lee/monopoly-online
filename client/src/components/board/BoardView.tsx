import { useMemo } from 'react'
import type { Cell, Player } from 'shared/types'
import BoardCell from './BoardCell'

interface Props {
  board: Cell[]
  players: Player[]
}

// 将格子索引映射到网格坐标
// 40格: 11x11, 52格: 14x14
function getGridPosition(index: number, boardSize: number): { row: number; col: number } {
  if (boardSize === 52) {
    const N = 13 // 最大坐标索引 (14x14 网格, 0-13)
    if (index <= 13) return { row: N, col: index }
    if (index <= 26) return { row: N - (index - 13), col: N }
    if (index <= 39) return { row: 0, col: N - (index - 27) }
    return { row: index - 39, col: 0 }
  }
  // 40格: 11x11
  if (index <= 10) return { row: 10, col: index }
  if (index <= 19) return { row: 10 - (index - 10), col: 10 }
  if (index <= 29) return { row: 0, col: 10 - (index - 20) }
  return { row: index - 30, col: 0 }
}

export default function BoardView({ board, players }: Props) {
  const boardSize = board.length
  const gridSize = boardSize === 52 ? 14 : 11

  const cellPositions = useMemo(() => {
    const map = new Map<number, { row: number; col: number }>()
    board.forEach(cell => {
      map.set(cell.index, getGridPosition(cell.index, boardSize))
    })
    return map
  }, [board, boardSize])

  return (
    <div className="w-full max-w-[600px] aspect-square mx-auto">
      <div
        className="grid w-full h-full gap-[1px]"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gridTemplateRows: `repeat(${gridSize}, 1fr)`,
        }}
      >
        {Array.from({ length: gridSize }, (_, row) =>
          Array.from({ length: gridSize }, (_, col) => {
            const cell = board.find(
              c => {
                const pos = cellPositions.get(c.index)
                return pos && pos.row === row && pos.col === col
              }
            )

            if (cell) {
              return (
                <div
                  key={`cell-${cell.index}`}
                  style={{ gridRow: row + 1, gridColumn: col + 1 }}
                >
                  <BoardCell cell={cell} players={players} />
                </div>
              )
            }

            // 中心区域
            const innerStart = 1
            const innerEnd = gridSize - 2
            if (row >= innerStart && row <= innerEnd && col >= innerStart && col <= innerEnd) {
              if (row === Math.floor(gridSize / 2) && col === Math.floor(gridSize / 2)) {
                return (
                  <div
                    key="center"
                    className="bg-slate-900/60 rounded-xl flex flex-col items-center justify-center"
                    style={{
                      gridRow: `${innerStart + 1} / ${innerEnd + 2}`,
                      gridColumn: `${innerStart + 1} / ${innerEnd + 2}`,
                    }}
                  >
                    <span className="text-4xl mb-2">🎲</span>
                    <span className="text-white/50 text-xs">国际大富翁</span>
                  </div>
                )
              }
              return null
            }

            return <div key={`empty-${row}-${col}`} className="bg-transparent" />
          })
        )}
      </div>
    </div>
  )
}
