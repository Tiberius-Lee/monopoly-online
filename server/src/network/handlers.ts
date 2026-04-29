import { Server, Socket } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents } from '../../../shared/types.js'
import {
  createRoom, joinRoom, rejoinPlayer, getRoom, getRoomBySocket,
  markDisconnected, removePlayer, getRoomPlayers, type Room,
} from './rooms.js'
import { PLAYER_COLORS } from '../engine/board.js'
import { GameRoom } from '../engine/game.js'
import { placeRoadblock } from '../engine/cards.js'
import { getResults } from '../engine/settlement.js'
import { insertGame } from '../db/queries.js'

type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>
type TypedServer = Server<ClientToServerEvents, ServerToClientEvents>

const games = new Map<string, GameRoom>()

export function setupRoomHandlers(io: TypedServer) {
  io.on('connection', (socket: TypedSocket) => {
    console.log(`[连接] 玩家连接: ${socket.id}`)

    // ====== 创建房间 ======
    socket.on('room:create', (data) => {
      const { room, playerId } = createRoom(socket.id, data.playerName, data.mode, data.timeLimit)
      socket.join(room.code)
      room.players[0].player.color = PLAYER_COLORS[0]
      socket.emit('room:created', { roomCode: room.code, playerId })
      broadcastPlayers(io, room)
    })

    // ====== 加入房间 ======
    socket.on('room:join', (data) => {
      const result = joinRoom(data.roomCode, socket.id, data.playerName)
      if (!result) {
        socket.emit('room:error', { message: '房间不存在、已满或游戏已开始' })
        return
      }
      const { room, playerId } = result
      socket.join(room.code)
      const idx = room.players.findIndex(p => p.socketId === socket.id)
      room.players[idx].player.color = PLAYER_COLORS[idx % PLAYER_COLORS.length]
      socket.emit('room:joined', { players: getRoomPlayers(room), playerId })
      broadcastPlayers(io, room)
    })

    // ====== 断线重连 ======
    socket.on('room:rejoin', (data) => {
      const room = rejoinPlayer(data.roomCode, socket.id, data.playerId)
      if (!room) {
        socket.emit('room:error', { message: '重连失败：房间不存在或玩家不在房间中' })
        return
      }
      socket.join(room.code)

      // 发送当前游戏状态
      const game = games.get(room.code)
      if (game) {
        socket.emit('game:started', {})
        socket.emit('state:full', { state: game.state })
      } else {
        socket.emit('room:joined', { players: getRoomPlayers(room), playerId: data.playerId })
      }
      console.log(`[重连] 玩家 ${data.playerId} 重连到房间 ${data.roomCode}`)
    })

    // ====== 开始游戏 ======
    socket.on('game:start', (data) => {
      const room = getRoom(data.roomCode)
      if (!room) return
      const hostPlayer = room.players.find(p => p.player.id === room.hostId)
      if (!hostPlayer || hostPlayer.socketId !== socket.id) return
      if (room.players.length < 2) return

      room.started = true
      const players = getRoomPlayers(room)
      const boardSize = players.length >= 5 ? 52 : 40
      const game = new GameRoom(room.code, room.mode, room.timeLimit, players, boardSize)
      games.set(room.code, game)

      io.to(room.code).emit('game:started', {})
      io.to(room.code).emit('state:full', { state: game.state })
      io.to(room.code).emit('turn:changed', {
        playerId: game.currentPlayer.id,
        turnNumber: game.state.turnNumber,
      })
    })

    // ====== 掷骰子 ======
    socket.on('turn:roll', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (game.currentPlayer.id !== getPlayerIdFromSocket(game, socket.id)) return
      if (game.state.phase !== 'rolling') return

      const { dice, path, passedGo, rolledPlayerId } = game.rollDice()
      io.to(data.roomCode).emit('dice:rolled', { dice, playerId: rolledPlayerId })

      // 监狱提前返回：path 为空，turn 已在 rollDice() 内推进
      if (path.length === 0) {
        io.to(data.roomCode).emit('state:full', { state: game.state })
        broadcastTickers(io, data.roomCode, game)
        io.to(data.roomCode).emit('turn:changed', {
          playerId: game.currentPlayer.id,
          turnNumber: game.state.turnNumber,
        })
        return
      }

      io.to(data.roomCode).emit('player:moved', {
        playerId: rolledPlayerId,
        path,
      })

      setTimeout(() => {
        const { cell, options, rentAmount, rentTarget } = game.handleLanding()

        io.to(data.roomCode).emit('cell:landed', {
          playerId: game.currentPlayer.id,
          cellIndex: game.currentPlayer.position,
          cell,
          options,
        })

        if (rentAmount > 0 && rentTarget) {
          io.to(data.roomCode).emit('rent:charged', {
            fromId: game.currentPlayer.id,
            toId: rentTarget,
            amount: rentAmount,
          })
        }

        io.to(data.roomCode).emit('state:full', { state: game.state })
        broadcastTickers(io, data.roomCode, game)

        if (game.state.phase === 'game_over') {
          const results = game.getResults()
          io.to(data.roomCode).emit('game:over', { results })
          insertGame(
            game.state.roomCode, game.state.mode, game.state.timeLimit,
            game.state.players, game.state.board, game.state.winner
          )
          games.delete(data.roomCode)
          return
        }

        if (game.state.phase === 'rolling') {
          io.to(data.roomCode).emit('turn:changed', {
            playerId: game.currentPlayer.id,
            turnNumber: game.state.turnNumber,
          })
        }
      }, 1500)
    })

    // ====== 购买地产 ======
    socket.on('turn:buy', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      game.buyProperty()
      io.to(data.roomCode).emit('state:full', { state: game.state })
      io.to(data.roomCode).emit('turn:changed', {
        playerId: game.currentPlayer.id,
        turnNumber: game.state.turnNumber,
      })
      broadcastTickers(io, data.roomCode, game)
    })

    // ====== 跳过购买/升级 ======
    socket.on('turn:skip', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      game.skipBuy()
      io.to(data.roomCode).emit('state:full', { state: game.state })
      io.to(data.roomCode).emit('turn:changed', {
        playerId: game.currentPlayer.id,
        turnNumber: game.state.turnNumber,
      })
    })

    // ====== 升级地产 ======
    socket.on('turn:upgrade', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      const ok = game.upgradeProperty()
      if (ok) {
        const cellIndex = game.state.pendingCellIndex ?? game.currentPlayer.position
        const cell = game.state.board[cellIndex]
        io.to(data.roomCode).emit('building:upgraded', {
          playerId: game.currentPlayer.id,
          cellIndex,
          level: cell.type === 'property' ? cell.level : 0,
        })
      }
      io.to(data.roomCode).emit('state:full', { state: game.state })
      io.to(data.roomCode).emit('turn:changed', {
        playerId: game.currentPlayer.id,
        turnNumber: game.state.turnNumber,
      })
      broadcastTickers(io, data.roomCode, game)
    })

    // ====== 支付罚金出狱 ======
    socket.on('turn:pay_jail', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      game.payJail()
      io.to(data.roomCode).emit('state:full', { state: game.state })
      broadcastTickers(io, data.roomCode, game)
    })

    // ====== 使用出狱卡 ======
    socket.on('turn:use_jail_card', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      game.useJailCard()
      io.to(data.roomCode).emit('state:full', { state: game.state })
      broadcastTickers(io, data.roomCode, game)
    })

    // ====== 抵押地产 ======
    socket.on('turn:mortgage', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      game.mortgageProperty(data.cellIndex)
      io.to(data.roomCode).emit('state:full', { state: game.state })
      broadcastTickers(io, data.roomCode, game)
    })

    // ====== 赎回地产 ======
    socket.on('turn:redeem', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      game.redeemProperty(data.cellIndex)
      io.to(data.roomCode).emit('state:full', { state: game.state })
      broadcastTickers(io, data.roomCode, game)
    })

    // ====== 翻卡 ======
    socket.on('card:flip', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return

      const { card, effects } = game.executeCard()
      io.to(data.roomCode).emit('card:revealed', { card })

      setTimeout(() => {
        io.to(data.roomCode).emit('state:full', { state: game.state })
        broadcastTickers(io, data.roomCode, game)

        if (game.state.phase === 'game_over') {
          const results = game.getResults()
          io.to(data.roomCode).emit('game:over', { results })
          insertGame(
            game.state.roomCode, game.state.mode, game.state.timeLimit,
            game.state.players, game.state.board, game.state.winner
          )
          games.delete(data.roomCode)
          return
        }

        if (game.state.phase === 'rolling') {
          io.to(data.roomCode).emit('turn:changed', {
            playerId: game.currentPlayer.id,
            turnNumber: game.state.turnNumber,
          })
        }
      }, 2000)
    })

    // ====== 放置路障 ======
    socket.on('card:place_roadblock', (data) => {
      const game = games.get(data.roomCode)
      if (!game) return
      if (!isCurrentPlayer(game, socket.id)) return
      const err = placeRoadblock(game.state, data.targetIndex)
      if (err) {
        socket.emit('room:error', { message: err })
        return
      }
      game.addTicker(`${game.currentPlayer.name} 放置了路障在 ${game.state.board[data.targetIndex].name}！`)
      game.state.phase = 'rolling'
      io.to(data.roomCode).emit('state:full', { state: game.state })
      broadcastTickers(io, data.roomCode, game)
      game.nextTurn()
      io.to(data.roomCode).emit('turn:changed', {
        playerId: game.currentPlayer.id,
        turnNumber: game.state.turnNumber,
      })
    })

    // ====== 断开连接 (标记而非删除) ======
    socket.on('disconnect', () => {
      const room = markDisconnected(socket.id)
      if (room) {
        // 广播玩家列表更新
        io.to(room.code).emit('room:joined', { players: getRoomPlayers(room) })
        console.log(`[断开] 玩家断线 (等待重连): ${socket.id}`)
      }
    })
  })
}

// 通过 socketId 找到当前 game 中的 playerId
function getPlayerIdFromSocket(game: GameRoom, socketId: string): string | null {
  const room = getRoom(game.state.roomCode)
  if (!room) return null
  const rp = room.players.find(p => p.socketId === socketId)
  return rp?.player.id ?? null
}

// 检查是否是当前玩家的回合
function isCurrentPlayer(game: GameRoom, socketId: string): boolean {
  const pid = getPlayerIdFromSocket(game, socketId)
  return pid !== null && pid === game.currentPlayer.id
}

function broadcastPlayers(io: TypedServer, room: Room) {
  io.to(room.code).emit('room:joined', { players: getRoomPlayers(room) })
}

function broadcastTickers(io: TypedServer, roomCode: string, game: GameRoom) {
  const msgs = game.state.tickerMessages
  const latest = msgs.slice(-3)
  latest.forEach(msg => {
    io.to(roomCode).emit('ticker:message', { message: msg })
  })
}
