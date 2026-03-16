const { getRoom } = require("../services/roomManager");
const { getMissedEvents } = require("../services/eventLog");

function handleJoinRoom(socket){
    return ({ roomId, userId, lastSeenOrder }) => {
        if (!roomId) return;

        socket.data.roomId = roomId;
        socket.data.userId = userId || "anon";
        socket.join(roomId);

        const room = getRoom(roomId);
        const missed = getMissedEvents(roomId, lastSeenOrder);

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