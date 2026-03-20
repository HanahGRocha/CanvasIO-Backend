// stroke event structure

// class that models StokeEvent 
class strokeEvent {
    // constructor takes in payload and serverOrder and sets properties
    // sets roomId, userId, strokeId, color, width, phase(start, points, end), 
    // pointsChunk, serverOrder, serverTime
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

// exports that class as a module
module.exports = strokeEvent;