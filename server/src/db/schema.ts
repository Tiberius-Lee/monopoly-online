import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = path.resolve('data', 'monopoly.db')

let db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!db) {
    // 确保 data 目录存在
    const fs = require('fs')
    const dir = path.dirname(DB_PATH)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
    initSchema(db)
  }
  return db
}

function initSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      room_code TEXT NOT NULL,
      mode TEXT NOT NULL,
      time_limit INTEGER,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      ended_at TEXT,
      winner_id TEXT
    );

    CREATE TABLE IF NOT EXISTS game_players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game_id INTEGER NOT NULL REFERENCES games(id),
      player_id TEXT NOT NULL,
      player_name TEXT NOT NULL,
      color TEXT NOT NULL,
      final_cash INTEGER NOT NULL DEFAULT 0,
      final_assets INTEGER NOT NULL DEFAULT 0,
      bankrupt INTEGER NOT NULL DEFAULT 0,
      rank INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS game_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game_id INTEGER NOT NULL REFERENCES games(id),
      event_type TEXT NOT NULL,
      player_id TEXT,
      data TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_game_players_game ON game_players(game_id);
    CREATE INDEX IF NOT EXISTS idx_game_events_game ON game_events(game_id);
    CREATE INDEX IF NOT EXISTS idx_games_room ON games(room_code);
  `)
}
