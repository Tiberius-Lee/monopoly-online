import { useEffect } from 'react'
import socket from './lib/socket'
import { useGameStore } from './stores/gameStore'
import LobbyScreen from './components/lobby/LobbyScreen'
import GameScreen from './components/game/GameScreen'

export default function App() {
  const screen = useGameStore((s) => s.screen)
  const setScreen = useGameStore((s) => s.setScreen)
  const setLobbyPlayers = useGameStore((s) => s.setLobbyPlayers)
  const setRoomCode = useGameStore((s) => s.setRoomCode)
  const setMyId = useGameStore((s) => s.setMyId)
  const connected = useGameStore((s) => s.connected)
  const setConnected = useGameStore((s) => s.setConnected)

  // 连接管理 + 自动重连
  useEffect(() => {
    if (!socket.connected) {
      socket.connect()
    }

    const onConnect = () => {
      setConnected(true)
      // 尝试重连
      const saved = localStorage.getItem('monopoly_session')
      if (saved) {
        try {
          const { roomCode, playerId } = JSON.parse(saved)
          if (roomCode && playerId) {
            socket.emit('room:rejoin', { roomCode, playerId })
            setRoomCode(roomCode)
            setMyId(playerId)
            console.log('[重连] 尝试重连...', roomCode)
          }
        } catch {
          localStorage.removeItem('monopoly_session')
        }
      }
    }

    const onDisconnect = () => {
      setConnected(false)
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('room:joined', ({ players }) => {
      setLobbyPlayers(players)
    })
    socket.on('room:error', ({ message }) => {
      console.warn('[错误]', message)
      localStorage.removeItem('monopoly_session')
    })

    if (socket.connected) {
      setConnected(true)
      onConnect()
    }

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('room:joined')
      socket.off('room:error')
    }
  }, [])

  if (screen === 'lobby') return <LobbyScreen />
  return <GameScreen />
}
