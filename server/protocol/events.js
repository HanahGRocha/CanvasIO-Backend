// Event names (join_room, stroke_event...)

// string constants for socket event names server -> client (backend)
const join_room = "join_room";
const stroke_event = "stroke_event";
const state_patch = "state_patch";
const user_joined = "user_joined";
const user_left = "user_left";
const room_reset = "room_reset";
const room_ready = "room_ready";
const room_players_updated = "room_players_updated";
const game_started = "game_started";
const round_started = "round_started";
const prompt_request = "prompt_request";
const prompt_submitted = "prompt_submitted";
const sections_assigned = "sections_assigned";
const round_timer_started = "round_timer_started";
const round_ended = "round_ended";
const game_state = "game_state";
// optional: action_rejected

// string constants for socket event names are client -> server (frontend)
const undo_event = "undo_event";
const redo_event = "redo_event";
const clear_room = "clear_room";
const clear_user_strokes = "clear_user_strokes";
const player_ready = "player_ready";
const player_unready = "player_unready";
const submit_prompt = "submit_prompt";
// optional: start_game, end_game, start_round, end_round 

module.exports = {
    join_room,
    stroke_event,
    state_patch,
    user_joined,
    user_left,
    room_reset,
    undo_event,
    redo_event,
    clear_room,
    room_ready,
    room_players_updated,
    game_started,
    round_started,
    prompt_request,
    prompt_submitted,
    sections_assigned,
    round_timer_started,
    round_ended,
    game_state,
    player_ready,
    player_unready,
    submit_prompt
};