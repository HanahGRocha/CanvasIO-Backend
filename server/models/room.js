// room state model

// class Room that has a constructor, 2 methods
class room {
    // constructor takes in roomId 
    // initializes roomId, currentOrder, strokes, users
    constructor(roomId) {
        this.roomId = roomId;
        this.currentOrder = 0;
        this.strokes = [];
        this.users = [];
    }

    // addStroke takes an event
    // sets and increments currentOrder
    // sets serverOrder to currentOrder
    // sets strokes to push event
    addStroke(event) {
        this.currentOrder += 1;
        event.serverOrder = this.currentOrder;
        this.strokes.push(event);
    }

    //getMissedEvents takes in lastSeen
    //returns all strokes with serverOrder greater than lastSeen
    getMissedEvents(lastSeen) {
        return this.strokes.filter(stroke => stroke.serverOrder > lastSeen);
    }
}

//exports that class as a module
module.exports = room;