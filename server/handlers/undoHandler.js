const { getRoom } = require("../services/roomManager");

function handleUndo(io, socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        console.log("UNDO received", { roomId, userId });

        if (!roomId || !userId) return;

        const room = getRoom(roomId);
        if (!room) return;

        let lastStrokeId = null;

        for (let i = room.strokes.length - 1; i >= 0; i--) {
            const event = room.strokes[i];

            if (event.userId === userId && event.strokeId) {
                lastStrokeId = event.strokeId;
                break;
            }
        }

        console.log("UNDO lastStrokeId", lastStrokeId);

        if (!lastStrokeId) return;

        room.strokes = room.strokes.filter(event => {
            return event.strokeId !== lastStrokeId;
        });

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
            currentOrder: room.currentOrder
        });
    };
}

module.exports = handleUndo;