const { getRoom, addUserToRoom } = require("../services/roomManager");
const { getMissedEvents } = require("../services/eventLog");

function handleJoinRoom(socket){
    return ({ roomId, userId, lastSeenOrder }) => {
        if (!roomId) return;

        const resolvedUserId = userId || "anon";

        socket.data.roomId = roomId;
        socket.data.userId = resolvedUserId;
        
        socket.join(roomId);
        addUserToRoom(roomId, resolvedUserId, socket.id);

        const room = getRoom(roomId);
        const missed = getMissedEvents(room, lastSeenOrder);

        socket.emit("state_patch", {
            roomId,
            strokes: missed,
            currentOrder: room.currentOrder
        });

        socket.to(roomId).emit("user_joined", { 
            userId: socket.data.userId 
        });
    };
}

module.exports = handleJoinRoom;