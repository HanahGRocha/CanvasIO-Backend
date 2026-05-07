const {  
    markUserReady, 
    areAllUsersReady,
    startNextRound 
} = require("../services/roomManager");

function handlePlayerReady(io, socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId) return;

        const updatedRoom = markUserReady(roomId, userId);
        if (!updatedRoom) return;

        const allReady = areAllUsersReady(roomId);

        io.to(roomId).emit("room_ready", {
            roomId,
            readyUsers: updatedRoom.game.readyUsers,
            allReady
        });

        if (!allReady) return;

        updatedRoom.strokes = [];
        updatedRoom.currentOrder = 0;

        io.to(roomId).emit("canvas_resync", {
            roomId,
            strokes: [],
            currentOrder: 0
        });
        const room = startNextRound(roomId);
        if (!room) return;

        io.to(roomId).emit("round_started", {
            roomId,
            roundNumber: room.game.roundNumber,
            status: room.game.status,
            currentPromptAuthor: room.game.currentPromptAuthor,
            currentDrawingUser: room.game.currentDrawingUser
        });

        io.to(roomId).emit("prompt_request", {
            roomId,
            promptAuthor: room.game.currentPromptAuthor,
            roundNumber: room.game.roundNumber
        });
    };
}

    module.exports = handlePlayerReady;