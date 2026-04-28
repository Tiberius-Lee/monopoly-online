import { createServer } from 'http'
import express from 'express'
import cors from 'cors'
import { Server } from 'socket.io'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import { setupRoomHandlers } from './network/handlers.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.use(cors())

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
})

setupRoomHandlers(io)

// 检测是否在生产模式（client/dist 存在则自动托管静态文件）
const clientDistCandidates = [
  path.resolve(__dirname, '../../client/dist'),     // 扁平输出 dist/index.js
  path.resolve(__dirname, '../../../../client/dist'), // 嵌套输出 dist/server/src/index.js
]
const clientDist = clientDistCandidates.find(p => fs.existsSync(p))
if (clientDist) {
  app.use(express.static(clientDist))
  app.get(/^\/(?!socket\.io).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'))
  })
  console.log('[Server] 生产模式：托管前端静态文件 →', clientDist)
} else {
  console.log('[Server] 开发模式：前端由 Vite 代理')
}

const PORT = parseInt(process.env.PORT || '3001')
httpServer.listen(PORT, () => {
  console.log(`[Server] 大富翁联机服务端已启动 → http://0.0.0.0:${PORT}`)
})
