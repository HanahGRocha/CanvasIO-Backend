// payload validation

// join room payload
function isValidJoinRoom(payload) {
    if (!payload || typeof payload !== 'object') return false;
    const { roomId, userId, lastSeenOrder } = payload;
    return typeof roomId === 'string' && typeof userId === 'string' && typeof lastSeenOrder === 'number';
}

// point object
function isValidPoint(point) {
    if (!point || typeof point !== 'object') return false;
    const { x, y, t } = point;
    return typeof x === 'number' && typeof y === 'number' && typeof t === 'number';
}

// stroke event payload
function isValidStrokeEvent(payload) {
    if (!payload || typeof payload !== 'object') return false;
    const { roomId, userId, strokeId, color, width, phase, pointsChunk } = payload;
    if (typeof roomId !== 'string' || typeof userId !== 'string' || typeof strokeId !== 'string') return false;
    if (typeof color !== 'string' || typeof width !== 'number' || typeof phase !== 'string') return false;
    if (!Array.isArray(pointsChunk) || !pointsChunk.every(point => isValidPoint(point))) return false;
    return true;
}

module.exports = {
    isValidJoinRoom,
    isValidPoint,
    isValidStrokeEvent
};