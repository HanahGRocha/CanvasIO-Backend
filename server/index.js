//Start server with Express and Socket.IO to handle real-time drawing events in rooms.

const express = require("express");
const http = require("http");
const cors = require("cors");

const setupSocketServer = require("./socketServer");
const { setChaos, getChaos } = require("./services/chaosService");
const { resetRoom } = require("./services/roomManager");
const { createUser } = require("./services/userService");

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());
const path = require("path");

const server = http.createServer(app);
const io = setupSocketServer(server);

app.use(express.static(path.join(__dirname, "../client")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client", "index.html"));
});

app.get("/health", (_, res) => {
  res.json({ ok: true });
});

app.post("/register", (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ error: "Invalid username" });
  }

  const user = createUser(username);
  res.json(user);
});

app.get("/chaos", (_, res) => {
  res.json({ chaos: getChaos() });
});

app.post("/chaos", (req, res) => {
  const updated = setChaos(req.body);
  res.json({ chaos: updated });
});

app.post("/reset/:roomId", (req, res) => {
  const { roomId } = req.params;
  resetRoom(roomId);
  io.to(roomId).emit("room_reset", { roomId });
  res.json({ ok: true, roomId });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
