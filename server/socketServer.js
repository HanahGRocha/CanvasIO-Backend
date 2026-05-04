//socket.io setup to handle real-time drawing events and room management.

const { Server } = require("socket.io");
const handleJoinRoom = require("./handlers/joinHandler");
const handleStrokeEvent = require("./handlers/strokeHandler");
const handleDisconnect = require("./handlers/disconnectHandler");
const handlePlayerReady = require("./handlers/readyHandler");
const handleSubmitPrompt = require("./handlers/promptHandler");
const handleClearUserStrokes = require("./handlers/clearHandler");
const handleUndo = require("./handlers/undoHandler");
const handleBucketFill = require("./handlers/bucketHandler");

function setupSocketServer(server) {
    const io = new Server(server, {
        cors: { origin: "*" }
    });

    io.on("connection", (socket) => {
        socket.on("join_room", handleJoinRoom(io, socket));
        socket.on("stroke_event", handleStrokeEvent(io, socket));
        socket.on("player_ready", handlePlayerReady(io, socket));
        socket.on("submit_prompt", handleSubmitPrompt(io, socket));
        socket.on("disconnect", handleDisconnect(io, socket));
        socket.on("undo_event", handleUndo(io, socket));
        socket.on("clear_user_strokes", handleClearUserStrokes(io, socket));
        socket.on("bucket_fill", handleBucketFill(io, socket));
    });
    return io;
}

module.exports = setupSocketServer;