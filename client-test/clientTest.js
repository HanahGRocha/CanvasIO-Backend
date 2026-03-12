import { io } from "socket.io-client";

const socket = io("http://localhost:3001");

socket.emit("join_room", {
  roomId: "room1",
  userId: "userA",
  lastSeenOrder: -1
});

socket.on("stroke_event", (data) => {
  console.log("Received stroke:", data);
});