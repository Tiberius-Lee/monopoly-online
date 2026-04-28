import { useState } from 'react'
import socket from '../../lib/socket'
import { useGameStore } from '../../stores/gameStore'
import type { GameMode } from 'shared/types'

export default function CreateRoom() {
  const [playerName, setPlayerName] = useState('')
  const [mode, setMode] = useState<GameMode>('survival')
  const [timeLimit, setTimeLimit] = useState(30)
  const [loading, setLoading] = useState(false)
  const setRoomCode = useGameStore((s) => s.setRoomCode)
  const setScreen = useGameStore((s) => s.setScreen)

  const handleCreate = () => {
    if (!playerName.trim() || !socket.connected) return
    setLoading(true)
    socket.emit('room:create', {
      playerName: playerName.trim(),
      mode,
      timeLimit: mode === 'timed' ? timeLimit * 60 : undefined,
    })
    socket.once('room:created', ({ roomCode, playerId }) => {
      setRoomCode(roomCode)
      useGameStore.getState().setMyId(playerId)
      localStorage.setItem('monopoly_session', JSON.stringify({ roomCode, playerId }))
      setScreen('game')
    })
  }

  return (
    <div className="bg-white/5 rounded-xl p-6 backdrop-blur border border-white/10 w-full max-w-sm">
      <h2 className="text-xl font-bold text-yellow-400 mb-4">创建房间</h2>

      <input
        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 mb-4 focus:outline-none focus:border-yellow-400"
        placeholder="输入你的昵称"
        value={playerName}
        onChange={(e) => setPlayerName(e.target.value)}
        maxLength={8}
      />

      <div className="flex gap-2 mb-4">
        <button
          className={`flex-1 py-2 rounded-lg font-medium transition ${mode === 'survival' ? 'bg-red-500 text-white' : 'bg-white/10 text-gray-400'}`}
          onClick={() => setMode('survival')}
        >
          生存赛
        </button>
        <button
          className={`flex-1 py-2 rounded-lg font-medium transition ${mode === 'timed' ? 'bg-blue-500 text-white' : 'bg-white/10 text-gray-400'}`}
          onClick={() => setMode('timed')}
        >
          限时赛
        </button>
      </div>

      {mode === 'timed' && (
        <div className="flex gap-2 mb-4">
          {[15, 30, 60].map((t) => (
            <button
              key={t}
              className={`flex-1 py-2 rounded-lg text-sm transition ${timeLimit === t ? 'bg-yellow-400 text-black font-bold' : 'bg-white/10 text-gray-300'}`}
              onClick={() => setTimeLimit(t)}
            >
              {t} 分钟
            </button>
          ))}
        </div>
      )}

      <button
        className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold py-3 rounded-xl transition disabled:opacity-50"
        disabled={!playerName.trim() || loading}
        onClick={handleCreate}
      >
        {loading ? '创建中...' : '创建房间'}
      </button>
    </div>
  )
}
