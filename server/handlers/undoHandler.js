const { getRoom } = require("../services/roomManager");

function handleUndo(io, socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId) return;

        const room = getRoom(roomId);
        if (!room) return;

        const userStrokeIds = room.strokes
            .filter(e => e.userId === userId && e.strokeId)
            .map(e => e.strokeId);

        const lastStrokeId = userStrokeIds[userStrokeIds.length - 1];

        if (!lastStrokeId) return;

        room.strokes = room.strokes.filter(e => e.strokeId !== lastStrokeId);

        room.currentOrder = 0;
        room.strokes = room.strokes.map(e => ({
            ...e,
            serverOrder: ++room.currentOrder
        }));

        io.to(roomId).emit("canvas_resync", {
            roomId,
            strokes: room.strokes,
            currentOrder: room.currentOrder
        });
    };
}

module.exports = handleUndo;