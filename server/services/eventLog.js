//append/retrieve stroke events

function appendEvent(room, payload) {
    const serverOrder = ++room.currentOrder;

    const event = {
        ...payload,
        serverOrder,
        serverTime: Date.now()
    };
    room.strokes.push(event);
    return event;
}

function getMissedEvents(room, lastSeenOrder) {
    const since = typeof lastSeenOrder === "number" ? lastSeenOrder : -1;
    return room.strokes.filter((event) => event.serverOrder > since);
}

module.exports = {
    appendEvent,
    getMissedEvents
};