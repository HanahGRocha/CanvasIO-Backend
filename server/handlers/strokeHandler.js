const { getRoom, areAllPointsInUserSection } = require("../services/roomManager");
const { appendEvent } = require("../services/eventLog");
const { maybeBroadcast } = require("../services/chaosService");

function handleStrokeEvent(io, socket) {
    return (payload) => {
        const roomId = payload?.roomId || socket.data.roomId;
        if (!roomId) return;

        const room = getRoom(roomId);
        if (!room) return;

        //if (room.game.status !== "drawing") return;
        
        const normalizedPayload = {
            ...payload,
            roomId,
            userId: payload?.userId || socket.data.userId || "anon",
        };

        const isFreeDraw = room.game.status === "lobby";

        if (!isFreeDraw && room.game.currentDrawingUser !== normalizedPayload.userId) {
            return;
        }

        const points = normalizedPayload.pointsChunk || [];
        const phase = normalizedPayload.phase;

        //if (phase === "points" && !areAllPointsInUserSection(roomId, normalizedPayload.userId, points)) {
        //    return;
        //}
        
        const event = appendEvent(room, normalizedPayload);

        maybeBroadcast(() => {
            io.to(roomId).emit("stroke_event", event);
        });
    };
}

module.exports = handleStrokeEvent;