const { getRoom } = require("../services/roomManager");
const { appendEvent } = require("../services/eventLog");
const { maybeBroadcast } = require("../services/chaosManager");

function handleStrokeEvent(io, socket) {
    return (payload) => {
        const roomId = payload?.roomId || socket.data.roomId;
        if (!roomId) return;

        const room = getRoom(roomId);
        
        const normalizePayload = {
            ...payload,
            roomId,
            userId: payload.userId || socket.data.userId || "anon",
        };
        
        const event = appendEvent(room, normalizePayload);

        maybeBroadcast(() => {
            io.to(roomId).emit("stroke_event", payload);
        });
    };
}

module.exports = handleStrokeEvent;