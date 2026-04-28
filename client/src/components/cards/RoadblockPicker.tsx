import { useMemo } from 'react'
import type { GameState } from 'shared/types'
import socket from '../../lib/socket'

interface Props {
  gameState: GameState
  roomCode: string
}

function getGridPosition(index: number, boardSize: number): { row: number; col: number } {
  if (boardSize === 52) {
    const N = 13
    if (index <= 13) return { row: N, col: index }
    if (index <= 26) return { row: N - (index - 13), col: N }
    if (index <= 39) return { row: 0, col: N - (index - 27) }
    return { row: index - 39, col: 0 }
  }
  if (index <= 10) return { row: 10, col: index }
  if (index <= 19) return { row: 10 - (index - 10), col: 10 }
  if (index <= 29) return { row: 0, col: 10 - (index - 20) }
  return { row: index - 30, col: 0 }
}

export default function RoadblockPicker({ gameState, roomCode }: Props) {
  const player = gameState.players[gameState.currentPlayerIndex]
  const pos = player.position
  const boardSize = gameState.board.length
  const gridSize = boardSize === 52 ? 14 : 11

  const validCells = useMemo(() => {
    const cells: number[] = []
    for (let i = 0; i < boardSize; i++) {
      const dist = Math.abs(i - pos)
      const wrappedDist = Math.min(dist, boardSize - dist)
      if (wrappedDist <= 8 && wrappedDist > 0 && i !== pos) {
        cells.push(i)
      }
    }
    return cells
  }, [boardSize, pos])

  const validSet = new Set(validCells)

  const handlePlace = (index: number) => {
    socket.emit('card:place_roadblock', { roomCode, targetIndex: index })
  }

  return (
    <div className="absolute inset-0 z-30 bg-black/50 rounded-xl flex flex-col items-center justify-center">
      <p className="text-yellow-400 font-bold text-sm mb-2 drop-shadow-lg">
        选择路障放置位置 (前后8格内)
      </p>

      <div
        className="grid gap-[1px]"
        style={{
          width: 'min(90vw, 340px)',
          height: 'min(90vw, 340px)',
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gridTemplateRows: `repeat(${gridSize}, 1fr)`,
        }}
      >
        {Array.from({ length: gridSize }, (_, row) =>
          Array.from({ length: gridSize }, (_, col) => {
            const cell = gameState.board.find(c => {
              const gp = getGridPosition(c.index, boardSize)
              return gp && gp.row === row && gp.col === col
            })

            if (!cell) return <div key={`e-${row}-${col}`} />

            if (validSet.has(cell.index)) {
              return (
                <button
                  key={`rb-${cell.index}`}
                  onClick={() => handlePlace(cell.index)}
                  className="bg-yellow-400/40 hover:bg-yellow-400/70 border border-yellow-300/60 rounded transition-all flex items-center justify-center text-[8px] text-white font-bold"
                  style={{ gridRow: row + 1, gridColumn: col + 1 }}
                  title={cell.name}
                >
                  🚧
                </button>
              )
            }

            return (
              <div
                key={`nb-${cell.index}`}
                className="bg-white/5 rounded"
                style={{ gridRow: row + 1, gridColumn: col + 1 }}
              />
            )
          })
        )}
      </div>
    </div>
  )
}
