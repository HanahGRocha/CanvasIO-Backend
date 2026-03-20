// Event names (join_room, stroke_event...)

// string constants for socket event names server -> client (backend)
const join_room = "join_room";
const stroke_event = "stroke_event";
const state_patch = "state_patch";
const user_joined = "user_joined";
const user_left = "user_left";
const room_reset = "room_reset";

// string constants for socket event names are client -> server (frontend)
const undo_event = "undo_event";
const redo_event = "redo_event";
const clear_room = "clear_room";

module.exports = {
    join_room,
    stroke_event,
    state_patch,
    user_joined,
    user_left,
    room_reset,
    undo_event,
    redo_event,
    clear_room
};