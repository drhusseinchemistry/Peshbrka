import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer);
  const PORT = 3000;

  // Game State Management
  // roomId -> { players: [{id, name, team}], ropePosition: 50, status: 'waiting'|'playing' }
  const rooms = new Map(); 

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("create-room", ({ playerName }) => {
      const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
      rooms.set(roomId, {
        id: roomId,
        players: [{ id: socket.id, name: playerName, team: 'blue' }], // Host is Blue (Right)
        ropePosition: 50,
        status: 'waiting'
      });
      socket.join(roomId);
      socket.emit("room-created", { roomId, team: 'blue' });
      console.log(`Room created: ${roomId} by ${playerName}`);
    });

    socket.on("join-room", ({ roomId, playerName }) => {
      const room = rooms.get(roomId);
      if (room && room.players.length < 2) {
        const newPlayer = { id: socket.id, name: playerName, team: 'red' }; // Joiner is Red (Left)
        room.players.push(newPlayer);
        socket.join(roomId);
        
        // Notify everyone in room
        io.to(roomId).emit("player-joined", { players: room.players });
        
        // Notify the joiner of their team
        socket.emit("joined-room-success", { roomId, team: 'red', players: room.players });

        // If 2 players, ready to start
        if (room.players.length === 2) {
           io.to(roomId).emit("game-ready", { players: room.players });
        }
      } else {
        socket.emit("error", "Room full or not found");
      }
    });

    socket.on("start-game", ({ roomId }) => {
        const room = rooms.get(roomId);
        if (room) {
            room.status = 'playing';
            io.to(roomId).emit("game-started");
        }
    });

    socket.on("update-rope", ({ roomId, newPosition }) => {
        const room = rooms.get(roomId);
        if (room) {
            room.ropePosition = newPosition;
            // Broadcast to everyone in room including sender (to keep sync) or just others?
            // Better to broadcast to others.
            socket.to(roomId).emit("rope-updated", { newPosition });
        }
    });

    socket.on("game-over", ({ roomId, winner }) => {
        io.to(roomId).emit("game-finished", { winner });
    });

    // WebRTC Signaling
    socket.on("offer", (payload) => {
        socket.to(payload.target).emit("offer", payload);
    });

    socket.on("answer", (payload) => {
        socket.to(payload.target).emit("answer", payload);
    });

    socket.on("ice-candidate", (payload) => {
        socket.to(payload.target).emit("ice-candidate", payload);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
        // Find room and cleanup
        for (const [roomId, room] of rooms.entries()) {
            const playerIndex = room.players.findIndex((p: any) => p.id === socket.id);
            if (playerIndex !== -1) {
                room.players.splice(playerIndex, 1);
                io.to(roomId).emit("player-left");
                if (room.players.length === 0) {
                    rooms.delete(roomId);
                }
                break;
            }
        }
    });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
