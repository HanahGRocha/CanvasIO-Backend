const { getRoom, addUserToRoom } = require("../services/roomManager");
const { getMissedEvents } = require("../services/eventLog");

function handleJoinRoom(socket){
    return ({ roomId, userId, username, lastSeenOrder }) => {
        if (!roomId) return;

        const resolvedUserId = userId || "anon";

        socket.data.roomId = roomId;
        socket.data.userId = resolvedUserId;
        
        socket.join(roomId);
        addUserToRoom(roomId, resolvedUserId, socket.id);

        const room = getRoom(roomId);

        // Add user to room
        /*if (!room.users.includes(socket.data.userId)) {
            room.users.push(socket.data.userId);
        }*/
        room.addUser({
            userId: socket.data.userId,
            username: socket.data.username
        });

        const missed = getMissedEvents(room, lastSeenOrder);

        socket.emit("state_patch", {
            roomId,
            strokes: missed,
            currentOrder: room.currentOrder
        });
        
        io.to(roomId).emit("user_list", room.getUsers());

        /*socket.to(roomId).emit("user_joined", { 
            userId: socket.data.userId,
            username: socket.data.username 
        });*/
    };
}

module.exports = handleJoinRoom;