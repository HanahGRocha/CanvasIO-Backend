const { removeUserFromRoom, getRoom } = require("../services/roomManager");

function handleDisconnect(io, socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (!roomId || !userId) return;

        removeUserFromRoom(roomId, userId, io);

        const room = getRoom(roomId);

        socket.to(roomId).emit("user_left", { userId });

        io.to(roomId).emit("user_list", room.getUsers());
    };
}

module.exports = handleDisconnect;