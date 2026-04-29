import { useEffect } from 'react'
import socket from '../lib/socket'
import { useGameStore } from '../stores/gameStore'

export function useSocketEvents() {
  const setGameState = useGameStore((s) => s.setGameState)
  const setOptions = useGameStore((s) => s.setOptions)
  const setPendingCard = useGameStore((s) => s.setPendingCard)
  const setLastDice = useGameStore((s) => s.setLastDice)
  const addTickerMessage = useGameStore((s) => s.addTickerMessage)
  const setScreen = useGameStore((s) => s.setScreen)
  const setLobbyPlayers = useGameStore((s) => s.setLobbyPlayers)
  const setGameResults = useGameStore((s) => s.setGameResults)
  const setMoving = useGameStore((s) => s.setMoving)

  useEffect(() => {
    const onState = ({ state }: any) => {
      setGameState(state)
      if (state.pendingCard) setPendingCard(state.pendingCard)
    }
    const onTurnChanged = () => {
      setOptions([])
      setPendingCard(null)
      setLastDice(null)
    }
    const onDiceRolled = ({ dice }: any) => setLastDice(dice)
    const onPlayerMoved = ({ playerId, path }: any) => setMoving(playerId, path)
    const onCellLanded = ({ options }: any) => setOptions(options)
    const onCardDrawn = ({ card }: any) => setPendingCard(card)
    const onCardRevealed = () => setPendingCard(null)
    const onTicker = ({ message }: any) => addTickerMessage(message)
    const onGameStarted = () => setScreen('game')
    const onGameOver = ({ results }: any) => setGameResults(results)
    const onRoomJoined = ({ players }: any) => setLobbyPlayers(players)

    socket.on('state:full', onState)
    socket.on('turn:changed', onTurnChanged)
    socket.on('dice:rolled', onDiceRolled)
    socket.on('player:moved', onPlayerMoved)
    socket.on('cell:landed', onCellLanded)
    socket.on('card:drawn', onCardDrawn)
    socket.on('card:revealed', onCardRevealed)
    socket.on('ticker:message', onTicker)
    socket.on('game:started', onGameStarted)
    socket.on('game:over', onGameOver)
    socket.on('room:joined', onRoomJoined)

    return () => {
      socket.off('state:full', onState)
      socket.off('turn:changed', onTurnChanged)
      socket.off('dice:rolled', onDiceRolled)
      socket.off('player:moved', onPlayerMoved)
      socket.off('cell:landed', onCellLanded)
      socket.off('card:drawn', onCardDrawn)
      socket.off('card:revealed', onCardRevealed)
      socket.off('ticker:message', onTicker)
      socket.off('game:started', onGameStarted)
      socket.off('game:over', onGameOver)
      socket.off('room:joined', onRoomJoined)
    }
  }, [])
}
