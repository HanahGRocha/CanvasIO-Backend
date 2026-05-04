//socket.io setup to handle real-time drawing events and room management.

const { Server } = require("socket.io");
const handleJoinRoom = require("./handlers/joinHandler");
const handleStrokeEvent = require("./handlers/strokeHandler");
const handleDisconnect = require("./handlers/disconnectHandler");

function setupSocketServer(server) {
    const io = new Server(server, {
        cors: { origin: "*" }
    });

    io.on("connection", (socket) => {
        socket.on("join_room", handleJoinRoom(io, socket));
        socket.on("stroke_event", handleStrokeEvent(io, socket));
        socket.on("disconnect", handleDisconnect(socket));
    });
    return io;
}

module.exports = setupSocketServer;