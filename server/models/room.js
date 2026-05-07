// room state model

class Room {
    constructor(roomId) {
        this.roomId = roomId;
        this.currentOrder = 0;
        this.strokes = [];
        this.users = [];
        this.game = {
            status: "lobby",
            roundNumber: 0,
            readyUsers: {},
            currentPromptAuthor: null,
            currentDrawingUser: null,
            currentPrompt: null,
            drawingQueue: [],
            usedPromptAuthors: [],
            roundDuration:40000,
            sectionAssignments: {},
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
    
    addUser(user) {
        const exists = this.users.find(u => u.userId === user.userId);
        if (!exists) {
            this.users.push(user);
        }
    }
    
    removeUser(userId) {
        this.users = this.users.filter(u => u.userId !== userId);
    }
    
    getUsers() {
        return this.users;
    }
}

module.exports = Room;