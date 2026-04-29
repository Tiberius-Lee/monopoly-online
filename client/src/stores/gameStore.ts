import { create } from 'zustand'
import type { GameState, Player, GameMode, CardDef, Cell } from 'shared/types'

interface GameStore {
  // 连接状态
  connected: boolean
  setConnected: (v: boolean) => void

  // 房间
  roomCode: string | null
  setRoomCode: (code: string | null) => void

  // 大厅玩家列表 (加入房间后、游戏开始前)
  lobbyPlayers: Player[]
  setLobbyPlayers: (players: Player[]) => void

  // 当前用户
  myId: string | null
  setMyId: (id: string | null) => void

  // 完整游戏状态
  gameState: GameState | null
  setGameState: (state: GameState) => void
  updateCell: (index: number, updater: (cell: Cell) => Cell) => void
  updatePlayer: (playerId: string, updater: (p: Player) => Player) => void

  // 当前可执行操作
  options: string[]
  setOptions: (opts: string[]) => void

  // 翻卡
  pendingCard: CardDef | null
  setPendingCard: (card: CardDef | null) => void

  // 骰子
  lastDice: [number, number] | null
  setLastDice: (dice: [number, number] | null) => void

  // 跑马灯
  tickerMessages: string[]
  addTickerMessage: (msg: string) => void

  // UI 状态
  screen: 'lobby' | 'game'
  setScreen: (s: 'lobby' | 'game') => void

  // 结算
  gameResults: any[] | null
  setGameResults: (results: any[] | null) => void

  // 移动动画
  movingPlayerId: string | null
  movingPath: number[]
  setMoving: (playerId: string, path: number[]) => void
  clearMoving: () => void
}

interface GameResult {
  playerId: string
  name: string
  color: string
  assets: number
  rank: number
  bankrupt: boolean
}

export const useGameStore = create<GameStore>((set) => ({
  connected: false,
  setConnected: (v) => set({ connected: v }),

  roomCode: null,
  setRoomCode: (code) => set({ roomCode: code }),

  lobbyPlayers: [],
  setLobbyPlayers: (players) => set({ lobbyPlayers: players }),

  myId: null,
  setMyId: (id) => set({ myId: id }),

  gameState: null,
  setGameState: (state) => set({ gameState: state }),
  updateCell: (index, updater) =>
    set((s) => {
      if (!s.gameState) return s
      const board = [...s.gameState.board]
      board[index] = updater(board[index])
      return { gameState: { ...s.gameState, board } }
    }),
  updatePlayer: (playerId, updater) =>
    set((s) => {
      if (!s.gameState) return s
      const players = s.gameState.players.map((p) =>
        p.id === playerId ? updater(p) : p
      )
      return { gameState: { ...s.gameState, players } }
    }),

  options: [],
  setOptions: (opts) => set({ options: opts }),

  pendingCard: null,
  setPendingCard: (card) => set({ pendingCard: card }),

  lastDice: null,
  setLastDice: (dice) => set({ lastDice: dice }),

  tickerMessages: [],
  addTickerMessage: (msg) =>
    set((s) => ({
      tickerMessages: [...s.tickerMessages.slice(-19), msg],
    })),

  screen: 'lobby',
  setScreen: (screen) => set({ screen }),

  gameResults: null as any[] | null,
  setGameResults: (results) => set({ gameResults: results }),

  movingPlayerId: null,
  movingPath: [],
  setMoving: (playerId, path) => set({ movingPlayerId: playerId, movingPath: path }),
  clearMoving: () => set({ movingPlayerId: null, movingPath: [] }),
}))
