const { getRoom } = require("../services/roomManager");
const { appendEvent } = require("../services/eventLog");

function handleBucketFill(io, socket) {
    return ({ x, y, color }) => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId || x === undefined || y === undefined || !color) return;

        const room = getRoom(roomId);
        if (!room) return;

        const isFreeDraw = room.game.status === "lobby";
        
        if (!isFreeDraw && room.game.currentDrawingUser !== userId) return;

        const event = appendEvent(room, {
            roomId,
            userId,
            strokeId: `${userId}-bucket-${Date.now()}`,
            color,
            phase: "bucket",
            x,
            y,
            section: null,
            pointsChunk: []
        });

        io.to(roomId).emit("stroke_event", event);
    };
}

module.exports = handleBucketFill;