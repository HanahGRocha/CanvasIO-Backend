const {  
    markUserReady, 
    areAllUsersReady 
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
    };
}

    module.exports = handlePlayerReady;