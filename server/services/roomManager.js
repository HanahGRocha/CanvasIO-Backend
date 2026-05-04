//create/get rooms
const Room = require("../models/room");

const rooms = new Map();

function createRoom(roomId) {
  return new Room(roomId);
}

function getRoom(roomId) {
    if (!rooms.has(roomId)) {
        rooms.set(roomId, createRoom(roomId));
    }
    return rooms.get(roomId);
}

function resetRoom(roomId) {
    const room = createRoom(roomId);
    rooms.set(roomId, room);
    return room;
}

function getAllRooms() { return rooms; }

function addUserToRoom(roomId, userId, socketId, username = "Anonymous") {
    const room = getRoom(roomId);

    const existingUser = room.users.find(u => u.userId === userId);

    if (existingUser) {
        existingUser.socketId = socketId;
        existingUser.username = username;
    } else {
        room.users.push({ userId, username, socketId });
    }

    if (room.game.readyUsers[userId] === undefined) {
        room.game.readyUsers[userId] = false;
    }

    return room;
}

function removeUserFromRoom(roomId, userId, io = null) {
    const room = getRoom(roomId);

    room.users = room.users.filter(u => u.userId !== userId);

    delete room.game.readyUsers[userId];

    const wasPromptAuthor = room.game.currentPromptAuthor === userId;

    if (wasPromptAuthor) {
        room.game.currentPromptAuthor = null;
    }

    delete room.game.sectionAssignments[userId];

    const remainingUsers = room.users.map(u => u.userId);

    if (remainingUsers.length === 0) {
        if (room.game.timerHandle) {
            clearTimeout(room.game.timerHandle);
            room.game.timerHandle = null;
        }

        room.game.status = "lobby";
        return room;
    }

    if (room.game.status === "waiting_prompt" && wasPromptAuthor && io) {
        const randomIndex = Math.floor(Math.random() * remainingUsers.length);
        const newAuthor = remainingUsers[randomIndex];

        room.game.currentPromptAuthor = newAuthor;

        io.to(roomId).emit("prompt_request", {
            roomId,
            promptAuthor: newAuthor,
            roundNumber: room.game.roundNumber
        });
    }

    return room;
}

function markUserReady(roomId, userId) {
    const room = getRoom(roomId);
    const exists = room.users.some(u => u.userId === userId);

    if (!exists) return null;

    room.game.readyUsers[userId] = true;
    return room;
}

function markUserNotReady(roomId, userId) {
    const room = getRoom(roomId);
    const exists = room.users.some(u => u.userId === userId);

    if (!exists) return null;

    room.game.readyUsers[userId] = false;
    return room;
}

function areAllUsersReady(roomId) {
    const room = getRoom(roomId);
    const userIds = room.users.map(u => u.userId);

    if (userIds.length === 0) return false;

    return userIds.every(userId => room.game.readyUsers[userId] === true);
}

function startNextRound(roomId) {
    const room = getRoom(roomId);
    const userIds = room.users.map(u => u.userId);

    if (userIds.length === 0) return null;

    const randomIndex = Math.floor(Math.random() * userIds.length);
    const selectedUserId = userIds[randomIndex];

    room.game.status = "waiting_prompt";
    room.game.roundNumber += 1;
    room.game.currentPromptAuthor = selectedUserId;
    room.game.currentPrompt = null;
    room.game.sectionAssignments = {};
    room.game.roundEndsAt = null;

    return room;
}

function submitRoundPrompt(roomId, userId, promptText) {
    const room = getRoom(roomId);

    if (room.game.status !== "waiting_prompt") return null;
    if (room.game.currentPromptAuthor !== userId) return null;
    if (!promptText || typeof promptText !== "string") return null;

    room.game.currentPrompt = promptText;
    room.game.status = "drawing";

    return room;
}

function shuffleArray(array) {
    const copy = [...array];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function assignSections(roomId, canvasWidth = 800, canvasHeight = 600) {
    const room = getRoom(roomId);
    const userIds = room.users.map(u => u.userId);

    if (userIds.length === 0) return null;

    const shuffledUserIds = shuffleArray(userIds);

    const cols = Math.ceil(Math.sqrt(userIds.length));
    const rows = Math.ceil(userIds.length / cols);

    const cellWidth = canvasWidth / cols;
    const cellHeight = canvasHeight / rows;

    const assignments = {};

    shuffledUserIds.forEach((userId, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);

        assignments[userId] = {
            xMin: col * cellWidth,
            xMax: (col + 1) * cellWidth,
            yMin: row * cellHeight,
            yMax: (row + 1) * cellHeight
        };
    });

    room.game.sectionAssignments = assignments;
    return assignments;
}

function getUserSection(roomId, userId) {
    const room = getRoom(roomId);
    return room.game.sectionAssignments[userId] || null;
}

function isPointInSection(point, section) {
    if (!point || !section) return false;

    return (
        point.x >= section.xMin &&
        point.x <= section.xMax &&
        point.y >= section.yMin &&
        point.y <= section.yMax
    );
}

function areAllPointsInUserSection(roomId, userId, points = []) {
    const section = getUserSection(roomId, userId);
    if (!section) return false;

    if (!Array.isArray(points)) return false;

    return points.every(point => isPointInSection(point, section));
}

function beginRoundTimer (roomId, io) {
    const room = getRoom(roomId);
    if (!room) return null;

    if (room.game.timerHandle) {
        clearTimeout(room.game.timerHandle);
        room.game.timerHandle = null;
    }

    room.game.roundEndsAt = Date.now() + room.game.roundDuration;

    room.game.timerHandle = setTimeout(() => {
        endCurrentRound(roomId, io);
    }, room.game.roundDuration);

    return room;
}

function endCurrentRound(roomId, io) {
    const room = getRoom(roomId);
    if (!room) return null;

    if (room.game.timerHandle) {
        clearTimeout(room.game.timerHandle);
        room.game.timerHandle = null;
    }

    room.game.status = "round_end";
    room.game.roundEndsAt = null;

    io.to(roomId).emit("round_ended", {
        roomId,
        roundNumber: room.game.roundNumber
    });

    clearRoundDrawingState(roomId);

    io.to(roomId).emit("room_reset", {
        roomId
    });

    const nextRoom = startNextRound(roomId);
    if (!nextRoom) return null;

    io.to(roomId).emit("round_started", {
        roomId,
        roundNumber: nextRoom.game.roundNumber,
        status: nextRoom.game.status,
        currentPromptAuthor: nextRoom.game.currentPromptAuthor
    });

    io.to(roomId).emit("prompt_request", {
        roomId,
        promptAuthor: nextRoom.game.currentPromptAuthor,
        roundNumber: nextRoom.game.roundNumber
    });

    return nextRoom;
}

function clearRoundDrawingState(roomId) {
    const room = getRoom(roomId);
    if (!room) return null;

    room.strokes = [];
    room.currentOrder = 0;

    return room;
}

module.exports = {
    getRoom,
    resetRoom,
    getAllRooms,
    addUserToRoom,
    removeUserFromRoom,
    markUserReady,
    markUserNotReady,
    areAllUsersReady,
    startNextRound,
    submitRoundPrompt,
    assignSections,
    getUserSection,
    isPointInSection,
    areAllPointsInUserSection,
    beginRoundTimer,
    endCurrentRound,
    clearRoundDrawingState
};