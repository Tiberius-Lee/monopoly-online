import type { Player, Cell } from '../../../shared/types.js'

export interface PlayerResult {
  playerId: string
  name: string
  color: string
  assets: number
  rank: number
  bankrupt: boolean
}

export function calcAssets(player: Player, board: Cell[]): number {
  let assets = player.cash
  for (const idx of player.properties) {
    const cell = board[idx]
    if (!cell) continue
    if (cell.type === 'property') {
      assets += cell.price + cell.level * cell.upgradeCost
    } else if (cell.type === 'airport' || cell.type === 'utility') {
      assets += cell.price
    }
  }
  return assets
}

export function getResults(players: Player[], board: Cell[]): PlayerResult[] {
  const results: PlayerResult[] = players.map(p => ({
    playerId: p.id,
    name: p.name,
    color: p.color,
    assets: p.bankrupt ? 0 : calcAssets(p, board),
    rank: 0,
    bankrupt: p.bankrupt,
  }))

  // 非破产的按资产排序
  results.sort((a, b) => {
    if (a.bankrupt && !b.bankrupt) return 1
    if (!a.bankrupt && b.bankrupt) return -1
    return b.assets - a.assets
  })

  results.forEach((r, i) => (r.rank = i + 1))
  return results
}
