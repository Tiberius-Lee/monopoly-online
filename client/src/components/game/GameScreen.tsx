import { useState, useCallback, useMemo } from 'react'
import socket from '../../lib/socket'
import { useGameStore } from '../../stores/gameStore'
import { useSocketEvents } from '../../hooks/useSocket'
import BoardView from '../board/BoardView'
import PlayerPanel from '../player/PlayerPanel'
import DiceView from './DiceView'
import ActionBar from './ActionBar'
import TimerBar from './TimerBar'
import TickerBar from '../ticker/TickerBar'
import CardFlipModal from '../cards/CardFlipModal'
import RoadblockPicker from '../cards/RoadblockPicker'
import BuildingUpgrade from '../effects/BuildingUpgrade'
import GameOverModal from '../gameover/GameOverModal'
import OwnedProperties from '../player/OwnedProperties'

export default function GameScreen() {
  const roomCode = useGameStore((s) => s.roomCode)
  const gameState = useGameStore((s) => s.gameState)
  const options = useGameStore((s) => s.options)
  const lobbyPlayers = useGameStore((s) => s.lobbyPlayers)
  const pendingCard = useGameStore((s) => s.pendingCard)
  const lastDice = useGameStore((s) => s.lastDice)
  const gameResults = useGameStore((s) => s.gameResults)
  const setGameResults = useGameStore((s) => s.setGameResults)
  const myId = useGameStore((s) => s.myId)

  const [rolling, setRolling] = useState(false)
  const [showUpgrade, setShowUpgrade] = useState(false)

  useSocketEvents()

  const currentPlayer = gameState?.players[gameState.currentPlayerIndex]
  const canRoll = gameState
    ? gameState.phase === 'rolling'
      && currentPlayer?.id === myId
      && !currentPlayer?.inJail
    : false

  const isMyTurn = gameState
    ? gameState.players[gameState.currentPlayerIndex]?.id === myId
    : false

  const handleRoll = useCallback(() => {
    if (!roomCode || !canRoll) return
    setRolling(true)
    socket.emit('turn:roll', { roomCode })
    setTimeout(() => setRolling(false), 500)
  }, [roomCode, canRoll])

  const handleBuy = useCallback(() => {
    if (!roomCode) return
    socket.emit('turn:buy', { roomCode })
  }, [roomCode])

  const handleSkip = useCallback(() => {
    if (!roomCode) return
    socket.emit('turn:skip', { roomCode })
  }, [roomCode])

  const handleUpgrade = useCallback(() => {
    if (!roomCode) return
    setShowUpgrade(true)
    socket.emit('turn:upgrade', { roomCode })
    setTimeout(() => setShowUpgrade(false), 2000)
  }, [roomCode])

  const handlePayJail = useCallback(() => {
    if (!roomCode) return
    socket.emit('turn:pay_jail', { roomCode })
  }, [roomCode])

  const handleFlipCard = useCallback(() => {
    if (!roomCode) return
    socket.emit('card:flip', { roomCode })
  }, [roomCode])

  const handleUseJailCard = useCallback(() => {
    if (!roomCode) return
    socket.emit('turn:use_jail_card', { roomCode })
  }, [roomCode])

  const myPlayer = gameState?.players.find(p => p.id === myId)
  const showJailCardBtn = myPlayer?.inJail && myPlayer?.hasJailCard && isMyTurn

  const ownedProperties = useMemo(() => {
    if (!gameState || !myId) return []
    const player = gameState.players.find(p => p.id === myId)
    if (!player) return []
    return player.properties
      .map(idx => {
        const cell = gameState.board[idx]
        if (!cell) return null
        if (cell.type === 'functional' || cell.type === 'event' || cell.type === 'item' || cell.type === 'tax') return null
        return {
          index: idx,
          name: cell.name,
          mortgaged: cell.mortgaged,
          level: cell.type === 'property' ? cell.level : 0,
          price: 'price' in cell ? (cell as any).price : 0,
        }
      })
      .filter(Boolean) as { index: number; name: string; mortgaged: boolean; level: number; price: number }[]
  }, [gameState, myId])

  // 等待开始界面
  if (!gameState) {
    return (
      <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center p-4">
        <div className="bg-white/5 rounded-xl p-8 border border-white/10 text-center max-w-sm w-full">
          <h2 className="text-2xl font-bold text-yellow-400 mb-2">房间 {roomCode}</h2>
          <p className="text-gray-400 mb-4">{lobbyPlayers.length} 位玩家已加入</p>
          <div className="space-y-2 mb-6">
            {lobbyPlayers.map((p) => (
              <div key={p.id} className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                <span className="text-white text-sm">{p.name}</span>
                {p.id === myId && <span className="text-yellow-400 text-xs">(你)</span>}
              </div>
            ))}
          </div>
          {lobbyPlayers.length >= 2 && lobbyPlayers[0]?.id === myId && (
            <button
              className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-8 py-3 rounded-xl transition"
              onClick={() => socket.emit('game:start', { roomCode: roomCode! })}
            >
              开始游戏
            </button>
          )}
          {lobbyPlayers.length < 2 && (
            <p className="text-gray-500 text-sm">等待至少 2 位玩家...</p>
          )}
          {lobbyPlayers.length >= 2 && lobbyPlayers[0]?.id !== myId && (
            <p className="text-gray-500 text-sm">等待房主开始游戏...</p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col">
      <TickerBar />

      {/* 计时器 */}
      <div className="absolute top-8 right-4 z-20">
        <TimerBar remaining={gameState.remainingTime} />
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-2 pt-10 pb-4 gap-3">
        <div className="relative w-full max-w-[600px]">
          <BoardView board={gameState.board} players={gameState.players} />
          {gameState.phase === 'roadblock_place' && isMyTurn && (
            <RoadblockPicker gameState={gameState} roomCode={roomCode!} />
          )}
        </div>

        <DiceView
          dice={lastDice}
          rolling={rolling}
          onRoll={handleRoll}
          canRoll={canRoll}
        />

        <ActionBar
          options={options}
          onBuy={handleBuy}
          onSkip={handleSkip}
          onUpgrade={handleUpgrade}
          onPayJail={handlePayJail}
        />

        {showJailCardBtn && (
          <button
            className="bg-purple-500 hover:bg-purple-400 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition animate-pulse"
            onClick={handleUseJailCard}
          >
            🎫 使用出狱卡
          </button>
        )}

        {options.includes('flip_card') && pendingCard && gameState.phase !== 'roadblock_place' && (
          <button
            className="bg-amber-500 hover:bg-amber-400 text-white font-bold px-8 py-3 rounded-xl animate-pulse"
            onClick={handleFlipCard}
          >
            点击翻开卡片！
          </button>
        )}

        <div className="text-xs text-white/40">
          {isMyTurn
            ? '轮到你了！'
            : gameState.players[gameState.currentPlayerIndex]
              ? `等待 ${gameState.players[gameState.currentPlayerIndex].name} 操作...`
              : ''}
        </div>
      </div>

      <div className="bg-black/30 border-t border-white/10 p-2">
        <PlayerPanel
          players={gameState.players}
          currentPlayerId={gameState.players[gameState.currentPlayerIndex]?.id || ''}
          myId={myId || ''}
        />
      </div>

      <CardFlipModal
        card={pendingCard}
        onFlip={handleFlipCard}
      />

      {showUpgrade && <BuildingUpgrade />}

      <OwnedProperties
        properties={ownedProperties}
        roomCode={roomCode || ''}
        visible={isMyTurn}
      />

      {gameResults && (
        <GameOverModal
          results={gameResults}
          onClose={() => {
            setGameResults(null)
            window.location.reload()
          }}
        />
      )}
    </div>
  )
}
