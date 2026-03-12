const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

// --- In-memory state (fine for class demo) ---
let globalOrder = 0;
// rooms: roomId -> { strokes: Array<{serverOrder, ...stroke}> }
const rooms = new Map();

// --- "Chaos mode" toggles (for  demo) ---
const chaos = {
  enabled: false,
  dropRate: 0.0,      // 0.2 = drop 20% messages
  delayMs: 0          // 300 = add 300ms delay
};

function getRoom(roomId) {
  if (!rooms.has(roomId)) rooms.set(roomId, { strokes: [] });
  return rooms.get(roomId);
}

function maybeSend(fn) {
  // drop
  if (chaos.enabled && Math.random() < chaos.dropRate) return;
  // delay
  const delay = chaos.enabled ? chaos.delayMs : 0;
  if (delay > 0) setTimeout(fn, delay);
  else fn();
}

// Simple health endpoint
app.get("/health", (_, res) => res.json({ ok: true }));

// Update chaos settings from bruno
app.post("/chaos", (req, res) => {
  const { enabled, dropRate, delayMs } = req.body;
  if (typeof enabled === "boolean") chaos.enabled = enabled;
  if (typeof dropRate === "number") chaos.dropRate = Math.max(0, Math.min(1, dropRate));
  if (typeof delayMs === "number") chaos.delayMs = Math.max(0, delayMs);
  res.json({ chaos });
});

io.on("connection", (socket) => {
  // client should send: join_room { roomId, userId, lastSeenOrder }
  socket.on("join_room", ({ roomId, userId, lastSeenOrder }) => {
    if (!roomId) return;
    socket.data.roomId = roomId;
    socket.data.userId = userId || "anon";
    socket.join(roomId);

    const room = getRoom(roomId);

    // Recovery: send strokes the client missed
    const since = typeof lastSeenOrder === "number" ? lastSeenOrder : -1;
    const missed = room.strokes.filter(s => s.serverOrder > since);

    //for now just send missed strokes instead of snapshots
    maybeSend(() => {
      socket.emit("state_patch", { roomId, strokes: missed, currentOrder: globalOrder });
      socket.to(roomId).emit("user_joined", { userId: socket.data.userId });
    });
  });

  // client sends: stroke_event { roomId, strokeId, userId, color, width, pointsChunk, phase }
  // phase: "start" or "points" or "end"
  socket.on("stroke_event", (payload) => {
    const roomId = payload?.roomId || socket.data.roomId;
    if (!roomId) return;

    const room = getRoom(roomId);

    // Assign authoritative order (simple global monotonic counter)
    const serverOrder = ++globalOrder;

    const event = {
      ...payload,
      serverOrder,
      serverTime: Date.now()
    };

    // Store in log (append-only)
    room.strokes.push(event);

    // Broadcast to everyone in the room (including sender is optional)
    maybeSend(() => {
      io.to(roomId).emit("stroke_event", event);
    });
  });

  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;
    if (roomId) {
      socket.to(roomId).emit("user_left", { userId: socket.data.userId });
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));
app.get("/", (_, res) => res.send("Drawing server up"));