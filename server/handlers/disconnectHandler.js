function handleDisconnect(socket) {
    return () => {
        const roomId = socket.data.roomId;
        const userId = socket.data.userId;
        if (roomId) {
            socket.to(roomId).emit("user_left", { userId });
        }
    };
}

module.exports = handleDisconnect;