const { getRoom, addUserToRoom } = require("../services/roomManager");
const { getMissedEvents } = require("../services/eventLog");

function handleJoinRoom(io, socket) {
    return ({ roomId, userId, username, lastSeenOrder }) => {
        if (!roomId) return;

        const resolvedUserId = userId || "anon";
        const resolvedUsername = username || "Anonymous";

        socket.data.roomId = roomId;
        socket.data.userId = resolvedUserId;
        socket.data.username = resolvedUsername;

        socket.join(roomId);

        const room = getRoom(roomId);

        addUserToRoom(
            roomId,
            resolvedUserId,
            socket.id,
            resolvedUsername
        );

        const validLastSeen =
            typeof lastSeenOrder === "number" &&
            Number.isFinite(lastSeenOrder) &&
            lastSeenOrder >= 0 &&
            lastSeenOrder < room.currentOrder;

        const strokes = validLastSeen
            ? getMissedEvents(room, lastSeenOrder)
            : room.strokes;

        socket.emit("state_patch", {
            roomId,
            strokes,
            fullSync: !validLastSeen,
            currentOrder: room.currentOrder,
            game: {
                status: room.game.status,
                roundNumber: room.game.roundNumber,
                currentPrompt: room.game.currentPrompt,
                currentPromptAuthor: room.game.currentPromptAuthor,
                currentDrawingUser: room.game.currentDrawingUser,
                sectionAssignments: room.game.sectionAssignments,
                roundEndsAt: room.game.roundEndsAt
            }
        });

        socket.to(roomId).emit("user_joined", {
            userId: resolvedUserId,
            username: resolvedUsername
        });

        socket.emit("user_list", room.getUsers());
        socket.to(roomId).emit("user_list", room.getUsers());
    };
}

module.exports = handleJoinRoom;