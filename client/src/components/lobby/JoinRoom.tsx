import { useState } from 'react'
import socket from '../../lib/socket'
import { useGameStore } from '../../stores/gameStore'

export default function JoinRoom() {
  const [playerName, setPlayerName] = useState('')
  const [roomCode, setRoomCodeInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const setStoreRoomCode = useGameStore((s) => s.setRoomCode)
  const setScreen = useGameStore((s) => s.setScreen)

  const handleJoin = () => {
    if (!playerName.trim() || !roomCode.trim() || !socket.connected) return
    setLoading(true)
    setError('')
    const code = roomCode.trim().toUpperCase()
    socket.emit('room:join', { roomCode: code, playerName: playerName.trim() })

    socket.once('room:joined', ({ players, playerId }) => {
      setStoreRoomCode(code)
      if (playerId) {
        useGameStore.getState().setMyId(playerId)
        localStorage.setItem('monopoly_session', JSON.stringify({ roomCode: code, playerId }))
      }
      setScreen('game')
    })
    socket.once('room:error', ({ message }) => {
      setError(message)
      setLoading(false)
    })
  }

  return (
    <div className="bg-white/5 rounded-xl p-6 backdrop-blur border border-white/10 w-full max-w-sm">
      <h2 className="text-xl font-bold text-blue-400 mb-4">加入房间</h2>

      <input
        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 mb-3 focus:outline-none focus:border-blue-400"
        placeholder="输入你的昵称"
        value={playerName}
        onChange={(e) => setPlayerName(e.target.value)}
        maxLength={8}
      />

      <input
        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 mb-4 focus:outline-none focus:border-blue-400 uppercase"
        placeholder="输入房间号 (如: ABCD)"
        value={roomCode}
        onChange={(e) => { setRoomCodeInput(e.target.value.toUpperCase()); setError('') }}
        maxLength={4}
      />

      {error && <p className="text-red-400 text-sm mb-3">{error}</p>}

      <button
        className="w-full bg-blue-500 hover:bg-blue-400 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
        disabled={!playerName.trim() || !roomCode.trim() || loading}
        onClick={handleJoin}
      >
        {loading ? '加入中...' : '加入房间'}
      </button>
    </div>
  )
}
