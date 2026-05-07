const { getRoom } = require("../services/roomManager");

function handleClearUserStrokes(io, socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId) return;

        const room = getRoom(roomId);
        if (!room) return;

        const isFreeDraw = room.game.status === "lobby";

        if (!isFreeDraw && room.game.currentDrawingUser !== userId) return;

        // Remove only this user's stroke events
        room.strokes = room.strokes.filter(event => event.userId !== userId);

        // Keep order simple by rebuilding serverOrder
        room.currentOrder = 0;

        room.strokes = room.strokes.map(event => {
            room.currentOrder += 1;
            return {
                ...event,
                serverOrder: room.currentOrder
            };
        });

        io.to(roomId).emit("canvas_resync", {
            roomId,
            strokes: room.strokes,
            currentOrder: room.currentOrder,
            clearedUserId: userId
        });
    };
}

module.exports = handleClearUserStrokes;