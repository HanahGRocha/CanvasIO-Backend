import { io } from "socket.io-client";

const socket = io("https://canvasio-backend.onrender.com");

socket.emit("join_room", {
  roomId: "room1",
  userId: "userA",
  lastSeenOrder: -1
});

socket.on("stroke_event", (data) => {
  console.log("Received stroke:", data);
});