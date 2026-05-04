const { getRoom, getUserSection } = require("../services/roomManager");
const { appendEvent } = require("../services/eventLog");

function handleBucketFill(io, socket) {
    return ({ color }) => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId || !color) return;

        const room = getRoom(roomId);
        const section = getUserSection(roomId, userId);

        if (!room || !section) return;

        const event = appendEvent(room, {
            roomId,
            userId,
            strokeId: `${userId}-bucket-${Date.now()}`,
            color,
            width: 1,
            phase: "bucket",
            section,
            pointsChunk: []
        });

        io.to(roomId).emit("stroke_event", event);
    };
}

module.exports = handleBucketFill;