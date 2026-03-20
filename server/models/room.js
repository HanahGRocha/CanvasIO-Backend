// room state model

class Room {
    constructor(roomId) {
        this.roomId = roomId;
        this.currentOrder = 0;
        this.strokes = [];
        this.users = [];
    }

    addStroke(event) {
        this.currentOrder += 1;
        event.serverOrder = this.currentOrder;
        this.strokes.push(event);
    }

    getMissedEvents(lastSeen) {
        return this.strokes.filter(stroke => stroke.serverOrder > lastSeen);
    }
}

module.exports = Room;