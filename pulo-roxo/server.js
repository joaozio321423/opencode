import http from "node:http"
import { readFile } from "node:fs/promises"
import { resolve, extname } from "node:path"
import { WebSocketServer, WebSocket } from "ws"

const port = Number(process.env.PORT || 3000)
const root = resolve(import.meta.dirname)
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
}

const rooms = new Map()
const server = http.createServer(async (request, response) => {
  const url = new URL(request.url || "/", "http://localhost")
  const path = url.pathname === "/" ? "/index.html" : url.pathname
  const file = resolve(root, `.${path}`)

  if (!file.startsWith(root)) {
    response.writeHead(403).end("Forbidden")
    return
  }

  try {
    const body = await readFile(file)
    response.writeHead(200, { "Content-Type": types[extname(file)] || "application/octet-stream" })
    response.end(body)
  } catch {
    response.writeHead(404).end("Not found")
  }
})

const wss = new WebSocketServer({ server })

function send(socket, payload) {
  if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload))
}

function broadcast(room, payload) {
  for (const socket of room.players) send(socket, payload)
}

wss.on("connection", (socket) => {
  socket.player = null
  socket.room = null

  socket.on("message", (data) => {
    let message
    try {
      message = JSON.parse(data.toString())
    } catch {
      return
    }

    if (message.type === "join") {
      const name = String(message.name || "Herói").trim().slice(0, 16) || "Herói"
      const roomId = String(message.room || "pulo").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24) || "pulo"
      const room = rooms.get(roomId) || { id: roomId, players: new Set(), stars: 0 }
      rooms.set(roomId, room)

      socket.player = { id: crypto.randomUUID(), name, x: 120, y: 300, color: message.color || "#7b2fd6", stars: 0 }
      socket.room = room
      room.players.add(socket)

      send(socket, { type: "joined", id: socket.player.id, room: roomId, stars: room.stars })
      broadcast(room, { type: "players", players: [...room.players].map((item) => item.player) })
      return
    }

    if (!socket.room || !socket.player) return
    const room = socket.room

    if (message.type === "move") {
      socket.player.x = Math.max(20, Math.min(1180, Number(message.x) || 20))
      socket.player.y = Math.max(40, Math.min(600, Number(message.y) || 40))
      broadcast(room, { type: "move", id: socket.player.id, x: socket.player.x, y: socket.player.y })
    }

    if (message.type === "star") {
      room.stars = Math.max(0, room.stars + 1)
      socket.player.stars += 1
      broadcast(room, { type: "star", stars: room.stars, player: socket.player.name })
    }

    if (message.type === "chat") {
      broadcast(room, { type: "chat", name: socket.player.name, text: String(message.text || "").slice(0, 120) })
    }
  })

  socket.on("close", () => {
    if (!socket.room) return
    socket.room.players.delete(socket)
    if (socket.room.players.size === 0) rooms.delete(socket.room.id)
    broadcast(socket.room, { type: "players", players: [...socket.room.players].map((item) => item.player) })
  })
})

server.listen(port, "0.0.0.0", () => {
  console.log(`Pulo Roxo online em http://localhost:${port}`)
})
