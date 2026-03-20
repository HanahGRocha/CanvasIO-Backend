// stroke event structure

class StrokeEvent {
    constructor(payload, serverOrder) {
        this.roomId = payload.roomId;
        this.userId = payload.userId;
        this.strokeId = payload.strokeId;
        this.color = payload.color;
        this.width = payload.width;
        this.phase = payload.phase;
        this.pointsChunk = payload.pointsChunk;
        this.serverOrder = serverOrder;
        this.serverTime = Date.now();
    }
}

module.exports = StrokeEvent;