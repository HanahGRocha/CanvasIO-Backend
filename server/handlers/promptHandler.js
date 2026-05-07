const { 
    submitRoundPrompt, 
    assignSections, 
    beginRoundTimer 
} = require('../services/roomManager');

function handleSubmitPrompt(io, socket) {
    return ({ promptText, canvasWidth, canvasHeight }) => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId) return;

        const room = submitRoundPrompt(roomId, userId, promptText);
        if (!room) return;

        room.strokes = [];
        room.currentOrder = 0;

        io.to(roomId).emit("canvas_resync", {
            roomId,
            strokes: [],
            currentOrder: 0
        });

        //const sections = assignSections(roomId, canvasWidth, canvasHeight);
        //if (!sections) return;

        const timedRoom = beginRoundTimer(roomId, io);
        if (!timedRoom) return;
        
        io.to(roomId).emit("prompt_submitted", {
            roomId,
            promptText: room.game.currentPrompt,
            roundNumber: room.game.roundNumber,
        });

        io.to(roomId).emit("game_started", {
            roomId,
            status: room.game.status,
            roundNumber: room.game.roundNumber,
            currentPromptAuthor: room.game.currentPromptAuthor,
            currentDrawingUser: room.game.currentDrawingUser
        });

        /*io.to(roomId).emit("sections_assigned", {
            roomId,
            sections,
            roundNumber: room.game.roundNumber
        });*/

        io.to(roomId).emit("round_timer_started", {
            roomId,
            roundNumber: room.game.roundNumber,
            roundDuration: room.game.roundDuration,
            roundEndsAt: room.game.roundEndsAt
        });
    };
}

module.exports = handleSubmitPrompt;