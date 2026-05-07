const socket = window.socket;

//==== ROUNDS ======
let gameState = {
  status: "lobby",
  roundNumber: 0,
  currentPrompt: null,
  currentPromptAuthor: null,
  currentDrawingUser: null,
  sectionAssignments: {},
  mySection: null,
  roundEndsAt: null
};

// ===== STATE =====
let lastSeenOrder = Number(localStorage.getItem("canvasio_lastSeenOrder"));
if (Number.isNaN(lastSeenOrder)) {
  lastSeenOrder = -1;
}
const roomId = "room1";
//const userId = "user-" + Math.floor(Math.random() * 1000);
let userId = localStorage.getItem("userId");

if (!userId) {
  userId = "user-" + Math.floor(Math.random() * 100000);
  localStorage.setItem("userId", userId);
}

const username = localStorage.getItem("username");
let currentStrokeId = null;
let usersById = {};

// ===== LOGGING =====
const logEl = document.getElementById("log");
const log = (msg) => (logEl.textContent += msg + "\n");

//===== PROMPTS ======
const promptBox = document.getElementById("prompt-box");
const promptInput = document.getElementById("prompt-input");
const submitPromptBtn = document.getElementById("submit-prompt-btn");

function showPromptInput() {
  promptBox.style.display = "block";
}

function hidePromptInput() {
  promptBox.style.display = "none";
}

function canDraw() {
  if (gameState.status === "lobby") return true;
  if (gameState.status === "drawing") {
    return gameState.currentDrawingUser === userId;
  }
  return false;
}

function updateToolAccess() {
  const enabled = canDraw();

  pencilBtn.disabled = !enabled;
  bucketBtn.disabled = !enabled;
  eraserBtn.disabled = !enabled;
  //undoBtn.disabled = !enabled;
  clearBtn.disabled = !enabled;

  if (enabled) {
    if (currentTool === "viewer") {
      currentTool = "pencil";
      setActiveButton(pencilBtn);
    }
  } else {
    currentTool = "viewer";
  }

  updateCursor();
  log(enabled ? "Drawing enabled" : "Viewing only");
}

submitPromptBtn.addEventListener("click", () => {
  const promptText = promptInput.value.trim();
  if (!promptText) return;
  const canvasContainer = document.getElementById("canvas-container");
  socket.emit("submit_prompt", {
      promptText,
      canvasWidth: canvasContainer.clientWidth,
      canvasHeight: canvasContainer.clientHeight
  });

  hidePromptInput();
});

const readyBtn = document.getElementById("readyBtn");

readyBtn.addEventListener("click", () => {
  socket.emit("player_ready");
  log("You are ready");
});

socket.on("room_ready", (data) => {
  log("Ready users: " + Object.keys(data.readyUsers).length);

  if (data.allReady) {
    log("All players ready");
  }
});

socket.on("room_reset", () => {
  log("Canvas reset");
  background(255); // clears canvas
  lastSeenOrder = -1;
  localStorage.setItem("canvasio_lastSeenOrder", "-1");
});

// ===== SOCKET EVENTS =====
socket.on("connect", () => {
  log("Connected: " + socket.id);
  socket.emit("join_room", { roomId, userId, username, lastSeenOrder });
});

socket.on("state_patch", (data) => {
  log("STATE_PATCH: " + data.strokes.length);

   if (data.game) {
    gameState = {
      ...gameState,
      ...data.game,
      currentDrawingUser: data.game.currentDrawingUser
    };
    console.log("STATE PATCH DRAWER", data.game?.currentDrawingUser);
  }

  if (data.fullSync) {
    background(255);
  }

  data.strokes.forEach((e) => {
    drawStroke(e);

    if (typeof e.serverOrder === "number") {
      lastSeenOrder = Math.max(lastSeenOrder, e.serverOrder);
    }
  });

  if (typeof data.currentOrder === "number") {
    lastSeenOrder = Math.max(lastSeenOrder, data.currentOrder);
  }

  localStorage.setItem("canvasio_lastSeenOrder", String(lastSeenOrder));
  //if (gameState.mySection) {
  //  drawSectionOverlay();
  //}
  updateToolAccess();
  updateTurnStatus();
});

socket.on("stroke_event", (e) => {
  drawStroke(e);

  if (typeof e.serverOrder === "number") {
    lastSeenOrder = Math.max(lastSeenOrder, e.serverOrder);
    localStorage.setItem("canvasio_lastSeenOrder", String(lastSeenOrder));
  }
});

socket.on("game_started", (data) => {
  gameState.status = data.status;
  gameState.roundNumber = data.roundNumber;
  gameState.currentPromptAuthor = data.currentPromptAuthor;
  gameState.currentDrawingUser = data.currentDrawingUser;

  console.log("DRAW CHECK", {
    myUserId: userId,
    currentDrawingUser: gameState.currentDrawingUser,
    equal: userId === gameState.currentDrawingUser
  });

  log(`Game started - Round ${data.roundNumber}`);
  updateToolAccess();
  updateTurnStatus();
});

socket.on("round_started", (data) => {
  gameState.status = data.status;
  gameState.roundNumber = data.roundNumber;
  gameState.currentPromptAuthor = data.currentPromptAuthor;
  gameState.currentDrawingUser = data.currentDrawingUser;

  if (data.status === "waiting_prompt") {
    hideRoundInfo();
  }

  if (data.currentPrompt) {
    gameState.currentPrompt = data.currentPrompt;
    showRoundInfo(data.currentPrompt);
  }

  log(`Round ${data.roundNumber} started`);  
  updateToolAccess();
  updateTurnStatus();
});

socket.on("prompt_request", (data) => {
  gameState.currentPromptAuthor = data.promptAuthor;
  gameState.roundNumber = data.roundNumber;

  if (data.promptAuthor === userId) {
    log("You need to submit the prompt!");
    showPromptInput();
  } else {
    log("Waiting for another player to submit prompt...");
  }
  updateTurnStatus();
});

socket.on("prompt_submitted", (data) => {
  gameState.currentPrompt = data.promptText;
  gameState.roundNumber = data.roundNumber;

  promptInput.value = "";
  hidePromptInput();

  showRoundInfo(data.promptText);
  updateTurnStatus();
  log("Prompt: " + data.promptText);
});

const roundInfo = document.getElementById("round-info");
const roundPrompt = document.getElementById("round-prompt");
const roundTimer = document.getElementById("round-timer");

let timerInterval = null;

function showRoundInfo(promptText) {
  roundPrompt.textContent = promptText;
  roundInfo.style.display = "block";
}

function hideRoundInfo() {
  roundInfo.style.display = "none";
  roundPrompt.textContent = "";
  roundTimer.textContent = "";

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTurnStatus() {
  const turnStatus = document.getElementById("turn-status");
  if (!turnStatus) return;

  if (gameState.status === "lobby") {
    turnStatus.textContent = "Free draw mode";
    return;
  }

  if (gameState.status === "waiting_prompt") {
    if (gameState.currentPromptAuthor === userId) {
      turnStatus.textContent = "Your turn to enter a prompt";
    } else {
      const name = usersById[gameState.currentPromptAuthor] || "Another player";
      turnStatus.textContent = `Waiting for ${name} to enter a prompt`;
    }
    return;
  }

  if (gameState.status === "drawing") {
    if (gameState.currentDrawingUser === userId) {
      turnStatus.textContent = "🎨 Your turn to draw!";
    } else {
      const name = usersById[gameState.currentDrawingUser] || "Another player";
      turnStatus.textContent = `${name} is drawing`;
    }
    return;
  }

  turnStatus.textContent = "Round changing...";
}

function startRoundCountdown(roundEndsAt) {
  if (timerInterval) {
    clearInterval(timerInterval);
  }

  timerInterval = setInterval(() => {
    const msLeft = new Date(roundEndsAt).getTime() - Date.now();
    const secondsLeft = Math.max(0, Math.ceil(msLeft / 1000));

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;

    roundTimer.textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;

    if (secondsLeft <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }, 250);
}

/*socket.on("sections_assigned", (data) => {
  gameState.sectionAssignments = data.sections;
  gameState.roundNumber = data.roundNumber;
  gameState.mySection = data.sections[userId];

  log("Your section: " + JSON.stringify(gameState.mySection));

  drawSectionOverlay();
});*/

socket.on("round_timer_started", (data) => {
  gameState.roundEndsAt = data.roundEndsAt;
  if (gameState.currentPrompt) {
    showRoundInfo(gameState.currentPrompt);
  }
  startRoundCountdown(data.roundEndsAt);
  updateTurnStatus();
  log("Timer started");
});

socket.on("round_ended", (data) => {
  gameState.status = "round_end";
  hideRoundInfo();
  updateToolAccess();
  updateTurnStatus();
  log(`Round ${data.roundNumber} ended`);
});


const userListEl = document.getElementById("user-list");

socket.on("user_list", (users) => {
  userListEl.innerHTML = "";
  usersById = {};

  users.forEach((user) => {
    usersById[user.userId] = user.username;
    
    const li = document.createElement("li");
    li.textContent = user.username;
    
    if (user.userId === userId) {
      li.style.fontWeight = "bold"; // highlight yourself
    }

    if (user.userId === gameState.currentDrawingUser) {
      li.textContent += " 🎨 drawing";
      li.style.color = "#ffd700";
    }
      userListEl.appendChild(li);
  });
  updateTurnStatus();
});

socket.on("canvas_resync", (data) => {
  console.log("CANVAS RESYNC RECEIVED", data);
  log("Canvas cleared");
  
  clear();
  background(255);

  data.strokes.forEach((event) => {
    drawStroke(event);
  });

  lastSeenOrder = data.currentOrder ?? -1;
  localStorage.setItem("canvasio_lastSeenOrder", String(lastSeenOrder));
});

function applyCanvasCursor() {
  const canvas = document.querySelector("canvas");
  if (!canvas) return;
  canvas.style.cursor = getCursor();
}

// ============= P5 SETUP ==========
// Resize based on window size
function setup() {
  pixelDensity(1);
  const canvasContainer = document.getElementById("canvas-container");

  const width = canvasContainer.clientWidth;
  let height = canvasContainer.clientHeight;

  if (height === 0) {
    height = 500;
  }

  const canvas = createCanvas(width, height);
  canvas.parent("canvas-container");

  background(255);

// Forces correct size after render
/*setTimeout(() => {
    resizeToContainer();
    updateCursor();
  }, 100);*/
   applyCanvasCursor();

}

function resizeToContainer() {
  const container = document.getElementById("canvas-container");

  const width = container.clientWidth;
  const height = container.clientHeight;

  resizeCanvas(width, height);
}

function windowResized() {
  resizeToContainer();
  updateCursor();
}

// ========  DRIP EFFECT TO HEADER TEXT =======
function buildDripEffect() {
    const header = document.getElementById('header-text');
    const container = document.getElementById('drip-container');

    if (!header || !container) return;

    const text = header.innerText;
    container.innerHTML = '';

    text.split('').forEach((char) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'letter-wrapper';

        const span = document.createElement('h1');
        span.innerText = char === ' ' ? '\u00A0' : char;
        wrapper.appendChild(span);

        // add drip
        if (char !== ' ' && Math.random() > 0.3) {
            const drop = document.createElement('div');
            drop.className = 'drop';

            drop.style.left = `${10 + Math.random() * 80}%`;
            drop.style.animationDelay = `${Math.random() * 4}s`;
            drop.style.animationDuration = `${6 + Math.random() * 3}s`;

            wrapper.appendChild(drop);
        }

        container.appendChild(wrapper);
    });
}
window.addEventListener("load", buildDripEffect);
let resizeTimeout;

window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);

    resizeTimeout = setTimeout(() => {
        buildDripEffect();
    }, 150);
});

// helper to prevent users from drawing outside their section. (backend does this, extra security)
function pointInMySection(x, y) {
  const section = gameState.mySection;

  if (!section) return true; // allow free draw before section mode

  return (
    x >= section.xMin &&
    x <= section.xMax &&
    y >= section.yMin &&
    y <= section.yMax
  );
}
//helper to show section assigned to users. for testing only
function drawSectionOverlay() {
  const overlay = document.getElementById("section-overlay");
  const canvasEl = document.querySelector("#canvas-container canvas");
  const section = gameState.mySection;

  if (!overlay || !section || !canvasEl) return;

  overlay.innerHTML = "";

  const rect = canvasEl.getBoundingClientRect();

  const scaleX = rect.width / canvasEl.width;
  const scaleY = rect.height / canvasEl.height;

  const box = document.createElement("div");
  box.className = "section-box";

  box.style.left = section.xMin * scaleX + "px";
  box.style.top = section.yMin * scaleY + "px";
  box.style.width = (section.xMax - section.xMin) * scaleX + "px";
  box.style.height = (section.yMax - section.yMin) * scaleY + "px";

  overlay.appendChild(box);
}

//bucket handler helper
function bucketFillMySection() {
  const selectedColor = colorPicker.value;

  socket.emit("bucket_fill", {
    color: selectedColor
  });
}
//helpers for selective bucket fill
function floodFill(startX, startY, fillColor, section = null) {
  startX = Math.floor(startX);
  startY = Math.floor(startY);

  loadPixels();

  const target = getPixelColor(startX, startY);
  const replacement = colorToRGBA(fillColor);

  if (colorsMatch(target, replacement)) return;

  const stack = [[startX, startY]];

  while (stack.length > 0) {
    const [x, y] = stack.pop();

    if (x < 0 || y < 0 || x >= width || y >= height) continue;

    if (section) {
      if (
        x < section.xMin ||
        x > section.xMax ||
        y < section.yMin ||
        y > section.yMax
      ) {
        continue;
      }
    }

    const current = getPixelColor(x, y);

    if (!colorsMatch(current, target)) continue;

    setPixelColor(x, y, replacement);

    stack.push([x + 1, y]);
    stack.push([x - 1, y]);
    stack.push([x, y + 1]);
    stack.push([x, y - 1]);
  }

  updatePixels();
}

function getPixelColor(x, y) {
  const index = 4 * (y * width + x);

  return [
    pixels[index],
    pixels[index + 1],
    pixels[index + 2],
    pixels[index + 3]
  ];
}

function setPixelColor(x, y, rgba) {
  const index = 4 * (y * width + x);

  pixels[index] = rgba[0];
  pixels[index + 1] = rgba[1];
  pixels[index + 2] = rgba[2];
  pixels[index + 3] = rgba[3];
}

function colorsMatch(a, b, tolerance = 20) {
  return (
    Math.abs(a[0] - b[0]) <= tolerance &&
    Math.abs(a[1] - b[1]) <= tolerance &&
    Math.abs(a[2] - b[2]) <= tolerance &&
    Math.abs(a[3] - b[3]) <= tolerance
  );
}

function colorToRGBA(hex) {
  const c = color(hex);
  return [red(c), green(c), blue(c), alpha(c)];
}

// ===== DRAWING EVENTS =====
function mousePressed() {
    if (!canDraw()) return;
    if (currentTool === "bucket") {
    //if (!pointInMySection(mouseX, mouseY)) return;

    socket.emit("bucket_fill", {
      x: mouseX,
      y: mouseY,
      color: colorPicker.value
    });

    return;
  }

  currentStrokeId = userId + "-" + Date.now();

  socket.emit("stroke_event", {
    roomId,
    strokeId: currentStrokeId,
    userId,
    color: "rgb(255, 255, 255)",
    width: 3,
    phase: "start",
    pointsChunk: []
  });
}

function mouseDragged() {
  if (!canDraw()) return;
  if (!currentStrokeId) return;
  // Check to make sure no two users draw at same time at the same spot.
  //if (!pointInMySection(mouseX, mouseY)) {
  //  return;
  //}

  const pt = {
    x: mouseX,
    y: mouseY,
    px: pmouseX,
    py: pmouseY,
    t: Date.now()
  };
  
  let selectedColor = colorPicker.value;
  let selectedWidth = parseInt(brushSize.value);

  if (currentTool === "eraser") {
    selectedColor = "#ffffff"; // erase
    selectedWidth = Math.max(selectedWidth, 15);

  } else {
    selectedColor = colorPicker.value;
  }

  socket.emit("stroke_event", {
    roomId,
    strokeId: currentStrokeId,
    userId,
    //color: "#ffffff",
    color: selectedColor,
    //width: 3,
    width: selectedWidth,
    phase: "points",
    pointsChunk: [pt]
  });

  // local draw
  stroke(selectedColor);
  strokeWeight(selectedWidth);
  line(pmouseX, pmouseY, mouseX, mouseY);
}

function mouseReleased() {
  if (!canDraw()) return;
  if (currentTool === "bucket") return;
  if (!currentStrokeId) return;
  socket.emit("stroke_event", {
    roomId,
    strokeId: currentStrokeId,
    userId,
    phase: "end",
    pointsChunk: []
  });
  currentStrokeId = null;
}

// ===== DRAW RECEIVED DATA (STROKES) =====
function drawStroke(event) {
  if (event.phase === "bucket") {
    floodFill(event.x, event.y, event.color || "#000000", event.section);
    return;
  }

  if (!event.pointsChunk) return;

  //stroke(255);
  stroke(event.color || "#ffffff")
  strokeWeight(event.width || 3);

  event.pointsChunk.forEach(p => {
    if (p.px !== undefined && p.py !== undefined) {
      line(p.px, p.py, p.x, p.y);
    }
  });
}

// --- BUTTON INTERACTIVITY ---
document.querySelectorAll('button').forEach(button => {
  // Glow following mouse
  button.addEventListener('mousemove', (e) => {
    const rect = button.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    button.style.setProperty('--mouseX', `${x}px`);
    button.style.setProperty('--mouseY', `${y}px`);
  });
});

function setActiveButton(activeBtn) {
  document.querySelectorAll("button").forEach(btn => {
    btn.classList.remove("active");
  });

  activeBtn.classList.add("active");
}

// --- TOOLBAR LOGIC ---
const pencilBtn = document.getElementById("pencil");
const bucketBtn = document.getElementById("bucket");
const eraserBtn = document.getElementById("eraser");
//const undoBtn = document.getElementById("undoBtn");
const clearBtn = document.getElementById("clearBtn");
const colorPicker = document.querySelector(".color-picker");
const brushSize = document.getElementById("brushSize");

setActiveButton(pencilBtn);

// ===== CHANGE CURSOR PER BUTTON =====
function getCursor() {
  switch (currentTool) {
    case "pencil":
      return "url('/buttonIMGs/brush.png') 0 0, auto";
    case "bucket":
      return "url('/buttonIMGs/paint-bucket.png') 0 0, auto";
    case "eraser":
      return "url('/buttonIMGs/rubber.png') 0 0, auto";
    default:
      return "auto";
  }
}

function applyCanvasCursor() {
  const canvas = document.querySelector("canvas");
  if (canvas) canvas.style.cursor = getCursor();
}

function updateCursor() {
  applyCanvasCursor();
}

// Track current tool
let currentTool = "pencil";

pencilBtn.addEventListener("click", () => {
  if (!canDraw()) return;
  currentTool = "pencil";
  setActiveButton(pencilBtn);
  updateCursor();
  log("Pencil selected");
});

bucketBtn.addEventListener("click", () => {
  if (!canDraw()) return;
  currentTool = "bucket";
  setActiveButton(bucketBtn);
  updateCursor();
  log("Bucket selected");
});

eraserBtn.addEventListener("click", () => {
  if (!canDraw()) return;
  currentTool = "eraser";
  setActiveButton(eraserBtn);
  updateCursor();
  log("Eraser selected");

});

//undoBtn.addEventListener("click", () => {
//  log("Undo clicked");
/*socket.emit("undo_event");*/
//  socket.emit("undo");
//});

clearBtn.addEventListener("click", () => {
  if (!canDraw()) return;  
  log("Clearing your strokes...");
  socket.emit("clear_user_strokes");
});