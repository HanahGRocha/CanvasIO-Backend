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

module.exports = {
    getRoom,
    resetRoom,
    getAllRooms
};