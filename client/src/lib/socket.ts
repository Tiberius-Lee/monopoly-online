import { io, Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from 'shared/types'

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io('/', {
  autoConnect: false,
  transports: ['websocket', 'polling'],
})

export default socket
