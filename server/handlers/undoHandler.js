const { getRoom } = require("../services/roomManager");

function handleUndo(io, socket) {
  return () => {
    const roomId = socket.data.roomId;
    const userId = socket.data.userId;

    const room = getRoom(roomId);
    if (!room) return;

    if (room.game.currentDrawingUser !== userId) return;

    // find last stroke index
    let indexToRemove = -1;
    let strokeIdToRemove = null;

    for (let i = room.strokes.length - 1; i >= 0; i--) {
      const event = room.strokes[i];

      if (event.userId === userId && event.strokeId) {
        indexToRemove = i;
        strokeIdToRemove = event.strokeId;
        break;
      }
    }

    if (indexToRemove === -1) return;

    // remove full stroke group
    room.strokes = room.strokes.filter(
      s => s.strokeId !== strokeIdToRemove
    );

    io.to(roomId).emit("canvas_resync", {
      roomId,
      strokes: room.strokes,
      currentOrder: room.currentOrder
    });
  };
}

module.exports = handleUndo;