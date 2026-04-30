// room state model

class Room {
    constructor(roomId) {
        this.roomId = roomId;
        this.currentOrder = 0;
        this.strokes = [];
        this.users = {};
        this.game = {
            status: "lobby",
            roundNumber: 0,
            readyUsers: {},
            currentPromptAuthor: null,
            currentPrompt: null,
            sectionAssignments: {},
            roundDuration: 60000,
            roundEndsAt: null,
            timerHandle: null
        };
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