//create/get rooms

const rooms = new Map();

function getRoom(roomId) {
    return{
        roomId,
        currentOrder: 0,
        strokes: []
    };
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