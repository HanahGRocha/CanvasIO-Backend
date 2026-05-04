const { getRoom } = require("../services/roomManager");
const { getMissedEvents } = require("../services/eventLog");

function handleJoinRoom(io,socket){
    return ({ roomId, userId, username, lastSeenOrder }) => {
        if (!roomId) return;

        socket.data.roomId = roomId;
        socket.data.userId = userId || "anon";
        socket.data.username = username || "anon";
        socket.join(roomId);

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