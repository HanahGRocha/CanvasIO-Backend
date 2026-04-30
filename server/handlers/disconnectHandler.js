const { removeUserFromRoom } = require("../services/roomManager");

function handleDisconnect(socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;

        if (roomId && userId) {
            removeUserFromRoom(roomId, userId);
            
            socket.to(roomId).emit("user_left", { userId });
        }*/
        if (!roomId) return;
        const room = getRoom(roomId);
        
        room.removeUser(userId);
        //UPDATED LIST
        socket.to(roomId).emit("user_list", room.getUsers());

    };
}

module.exports = handleDisconnect;