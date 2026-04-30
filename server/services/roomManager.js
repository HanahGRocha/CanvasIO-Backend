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

function addUserToRoom(roomId, userId, socketId) {
    const room = getRoom(roomId);
    room.users[userId] = { userId, socketId };
    room.game.readyUsers[userId] = false;
    return room;
}

function removeUserFromRoom(roomId, userId) {
    const room = getRoom(roomId);
    delete room.users[userId];
    delete room.game.readyUsers[userId];
    if (room.game.currentPromptAuthor === userId) {
        room.game.currentPromptAuthor = null;
    }
    delete room.game.sectionAssignments[userId];
    return room;
}

function markUserReady(roomId, userId) {
    const room = getRoom(roomId);
    if (!room.users[userId]) return null;
    room.game.readyUsers[userId] = true;
    return room;
}

function markUserNotReady(roomId, userId) {
    const room = getRoom(roomId);
    if (!room.users[userId]) return null;
    room.game.readyUsers[userId] = false;
    return room;
}

function areAllUsersReady(roomId) {
    const room = getRoom(roomId);
    const userIds = Object.keys(room.users);
    if (userIds.length === 0) return false;
    return userIds.every(userId => room.game.readyUsers[userId] === true);
}

module.exports = {
    getRoom,
    resetRoom,
    getAllRooms,
    addUserToRoom,
    removeUserFromRoom,
    markUserReady,
    markUserNotReady,
    areAllUsersReady
};