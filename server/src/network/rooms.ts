import type { Player, GameMode } from '../../../shared/types.js'
import crypto from 'crypto'

function genRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

function genPlayerId(): string {
  return crypto.randomUUID().slice(0, 8)
}

interface RoomPlayer {
  socketId: string
  player: Player
  disconnected: boolean
  disconnectedAt: number
}

export interface Room {
  code: string
  hostId: string
  mode: GameMode
  timeLimit: number | null
  players: RoomPlayer[]
  started: boolean
}

const rooms = new Map<string, Room>()
const RECONNECT_TIMEOUT = 60000 // 60秒超时

export function createRoom(socketId: string, playerName: string, mode: GameMode, timeLimit?: number): { room: Room; playerId: string } {
  const code = genRoomCode()
  const playerId = genPlayerId()
  const player: Player = {
    id: playerId,
    name: playerName,
    color: '',
    cash: 0,
    position: 0,
    properties: [],
    inJail: false,
    jailTurns: 0,
    direction: 1,
    bankrupt: false,
    hasJailCard: false,
    nextRollOverride: null,
  }
  const room: Room = {
    code,
    hostId: playerId,
    mode,
    timeLimit: timeLimit ?? null,
    players: [{ socketId, player, disconnected: false, disconnectedAt: 0 }],
    started: false,
  }
  rooms.set(code, room)
  return { room, playerId }
}

export function joinRoom(roomCode: string, socketId: string, playerName: string): { room: Room; playerId: string } | null {
  const room = rooms.get(roomCode)
  if (!room || room.started) return null
  if (room.players.length >= 6) return null

  const playerId = genPlayerId()
  const player: Player = {
    id: playerId,
    name: playerName,
    color: '',
    cash: 0,
    position: 0,
    properties: [],
    inJail: false,
    jailTurns: 0,
    direction: 1,
    bankrupt: false,
    hasJailCard: false,
    nextRollOverride: null,
  }
  room.players.push({ socketId, player, disconnected: false, disconnectedAt: 0 })
  return { room, playerId }
}

// 断线重连
export function rejoinPlayer(roomCode: string, socketId: string, playerId: string): Room | null {
  const room = rooms.get(roomCode)
  if (!room) return null
  const rp = room.players.find(p => p.player.id === playerId)
  if (!rp || !rp.disconnected) return null

  rp.socketId = socketId
  rp.disconnected = false
  rp.disconnectedAt = 0
  return room
}

export function getRoom(roomCode: string): Room | undefined {
  return rooms.get(roomCode)
}

export function getRoomBySocket(socketId: string): Room | undefined {
  for (const room of rooms.values()) {
    if (room.players.some(p => p.socketId === socketId && !p.disconnected)) return room
  }
  return undefined
}

// 标记断线 (不删除)
export function markDisconnected(socketId: string): Room | undefined {
  for (const room of rooms.values()) {
    const rp = room.players.find(p => p.socketId === socketId)
    if (rp) {
      rp.disconnected = true
      rp.disconnectedAt = Date.now()
      return room
    }
  }
  return undefined
}

// 清理超时断线玩家
export function cleanupDisconnected(): void {
  const now = Date.now()
  for (const [code, room] of rooms) {
    room.players = room.players.filter(rp => {
      if (rp.disconnected && now - rp.disconnectedAt > RECONNECT_TIMEOUT) {
        return false
      }
      return true
    })
    if (room.players.length === 0) {
      rooms.delete(code)
    }
  }
}

// 每30秒清理一次
setInterval(cleanupDisconnected, 30000)

export function removePlayer(socketId: string): Room | undefined {
  for (const [code, room] of rooms) {
    const idx = room.players.findIndex(p => p.socketId === socketId)
    if (idx >= 0) {
      room.players.splice(idx, 1)
      if (room.players.length === 0) {
        rooms.delete(code)
        return undefined
      }
      if (room.hostId === room.players[idx]?.player.id || room.hostId === '') {
        room.hostId = room.players[0]?.player.id || ''
      }
      return room
    }
  }
  return undefined
}

export function getRoomPlayers(room: Room): Player[] {
  return room.players.map(p => p.player)
}
