// payload structure definitions

class JoinRoom {
    constructor(roomId, userId, lastSeenOrder) {
        this.roomId = roomId;
        this.userId = userId;
        this.lastSeenOrder = lastSeenOrder;
    }
}

class StrokeEvent {
    constructor(roomId, userId, strokeId, color, width, phase, pointsChunk) {
        this.roomId = roomId;
        this.userId = userId;
        this.strokeId = strokeId;
        this.color = color;
        this.width = width;
        this.phase = phase;
        this.pointsChunk = pointsChunk;
    }
}

module.exports = {
    JoinRoom,
    StrokeEvent
};