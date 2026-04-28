import { getDb } from './schema.js'
import type { Player, GameMode } from '../../../shared/types.js'
import { calcAssets } from '../engine/settlement.js'
import type { Cell } from '../../../shared/types.js'

// ====== 游戏记录 ======
export function insertGame(
  roomCode: string,
  mode: GameMode,
  timeLimit: number | null,
  players: Player[],
  board: Cell[],
  winnerId: string | null
): number {
  const db = getDb()
  const result = db.prepare(`
    INSERT INTO games (room_code, mode, time_limit, ended_at, winner_id)
    VALUES (?, ?, ?, datetime('now'), ?)
  `).run(roomCode, mode, timeLimit, winnerId)

  const gameId = result.lastInsertRowid as number

  const insertPlayer = db.prepare(`
    INSERT INTO game_players (game_id, player_id, player_name, color, final_cash, final_assets, bankrupt, rank)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // 计算排名
  const results = players.map(p => ({
    playerId: p.id,
    assets: p.bankrupt ? 0 : calcAssets(p, board),
  }))
  results.sort((a, b) => b.assets - a.assets)

  for (const p of players) {
    const rank = p.bankrupt
      ? players.length
      : results.findIndex(r => r.playerId === p.id) + 1
    insertPlayer.run(
      gameId, p.id, p.name, p.color,
      p.cash, calcAssets(p, board),
      p.bankrupt ? 1 : 0, rank
    )
  }

  return gameId
}

// ====== 游戏事件记录 ======
export function insertEvent(
  gameId: number,
  eventType: string,
  playerId: string | null,
  data: string
): void {
  const db = getDb()
  db.prepare(`
    INSERT INTO game_events (game_id, event_type, player_id, data)
    VALUES (?, ?, ?, ?)
  `).run(gameId, eventType, playerId, data)
}

// ====== 回放查询 ======
export function getGameEvents(gameId: number) {
  const db = getDb()
  return db.prepare(`
    SELECT * FROM game_events WHERE game_id = ? ORDER BY id ASC
  `).all(gameId)
}

// ====== 玩家统计 ======
export function getPlayerStats(playerName: string) {
  const db = getDb()
  return db.prepare(`
    SELECT
      COUNT(*) as total_games,
      SUM(CASE WHEN rank = 1 THEN 1 ELSE 0 END) as wins,
      AVG(final_assets) as avg_assets,
      MAX(final_assets) as max_assets
    FROM game_players
    WHERE player_name = ?
  `).get(playerName)
}

// ====== 最近战绩 ======
export function getRecentGames(limit = 20) {
  const db = getDb()
  return db.prepare(`
    SELECT g.*, gp.player_name as winner_name
    FROM games g
    LEFT JOIN game_players gp ON gp.game_id = g.id AND gp.player_id = g.winner_id
    ORDER BY g.ended_at DESC
    LIMIT ?
  `).all(limit)
}
