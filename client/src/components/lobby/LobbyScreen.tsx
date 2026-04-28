import { useEffect } from 'react'
import socket from '../../lib/socket'
import { useGameStore } from '../../stores/gameStore'
import CreateRoom from './CreateRoom'
import JoinRoom from './JoinRoom'

export default function LobbyScreen() {
  const connected = useGameStore((s) => s.connected)
  const setConnected = useGameStore((s) => s.setConnected)

  useEffect(() => {
    if (!socket.connected) {
      socket.connect()
    }
    const onConnect = () => setConnected(true)
    const onDisconnect = () => setConnected(false)

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)

    if (socket.connected) setConnected(true)

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
    }
  }, [])

  return (
    <div className="min-h-screen bg-[#1a1a2e] flex flex-col items-center justify-center p-4">
      <div className="text-center mb-10">
        <h1 className="text-5xl font-black text-yellow-400 tracking-wider mb-2">
          国际大富翁
        </h1>
        <p className="text-gray-400 text-lg">联机版 · Stay-to-Upgrade</p>
        <div className="flex items-center justify-center gap-2 mt-3">
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`} />
          <span className="text-xs text-gray-500">
            {connected ? '已连接服务器' : '连接中...'}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 w-full justify-center items-start">
        <CreateRoom />
        <div className="hidden sm:block w-px h-64 bg-white/10 self-center" />
        <div className="text-center text-gray-500 text-sm sm:hidden">— 或 —</div>
        <JoinRoom />
      </div>
    </div>
  )
}
