const socket = io("https://canvasio-backend.onrender.com");

// ===== STATE =====
let lastSeenOrder = Number(localStorage.getItem("canvasio_lastSeenOrder"));
if (Number.isNaN(lastSeenOrder)) {
  lastSeenOrder = -1;
}
const roomId = "room1";
//const userId = "user-" + Math.floor(Math.random() * 1000);
const userId = localStorage.getItem("userId");
const username = localStorage.getItem("username");
/*const userId = "dev-user-1";
const username = "DevUser";*/
let currentStrokeId = null;

// ===== LOGGING =====
const logEl = document.getElementById("log");
const log = (msg) => (logEl.textContent += msg + "\n");

// ===== SOCKET EVENTS =====
socket.on("connect", () => {
  log("Connected: " + socket.id);
  socket.emit("join_room", { roomId, userId, username, lastSeenOrder });
});

socket.on("state_patch", (data) => {
  log("STATE_PATCH: " + data.strokes.length);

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
});

socket.on("stroke_event", (e) => {
  if (
    typeof e.serverOrder === "number" &&
    e.serverOrder <= lastSeenOrder
  ) {
    return;
  }

  drawStroke(e);

  if (typeof e.serverOrder === "number") {
    lastSeenOrder = Math.max(lastSeenOrder, e.serverOrder);
    localStorage.setItem("canvasio_lastSeenOrder", String(lastSeenOrder));
  }
});


const userListEl = document.getElementById("user-list");

socket.on("user_list", (users) => {
  userListEl.innerHTML = "";

  users.forEach((user) => {
    const li = document.createElement("li");
    li.textContent = user.username;
    
    if (user.userId === userId) {
      li.style.fontWeight = "bold"; // highlight yourself
    }
      userListEl.appendChild(li);
  });
});

// ============= P5 SETUP ==========
// Resize based on window size
function setup() {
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
  setTimeout(() => {
    resizeToContainer();
  }, 0);

}

function resizeToContainer() {
  const container = document.getElementById("canvas-container");

  const width = container.clientWidth;
  const height = container.clientHeight;

  resizeCanvas(width, height);
}

function windowResized() {
  resizeToContainer();
}

// ========  DRIP EFFECT TO HEADER TEXT =======
window.onload = function() {
    const header = document.getElementById('header-text');
    const container = document.getElementById('drip-container');
    
    if (header && container) {
        const text = header.innerText;
        container.innerHTML = ''; // Clear original text

        text.split('').forEach((char) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'letter-wrapper';
            
            const span = document.createElement('h1');
            span.innerText = char === ' ' ? '\u00A0' : char;
            wrapper.appendChild(span);
            
            // Add drip (skip spaces, ~70% chance)
            if (char !== ' ' && Math.random() > 0.3) {
                const drop = document.createElement('div');
                drop.className = 'drop';

                // Horizontal position (avoid edges)
                drop.style.left = `${10 + Math.random() * 80}%`;
                
                // Staggered timing (more frequent = paint feel)
                drop.style.animationDelay = `${Math.random() * 4}s`;
                
                // Different speeds (VERY important for realism)
                drop.style.animationDuration = `${6 + Math.random() * 3}s`;
                
                // Random size variation
                const scale = 0.6 + Math.random();
                drop.style.setProperty('--drop-scale', scale);

                // Slight width variation (thicker/thinner paint)
                drop.style.width = `${12 + Math.random() * 10}px`;

                wrapper.appendChild(drop);
            }

            container.appendChild(wrapper);
        });
    }
};

// ===== DRAWING EVENTS =====
function mousePressed() {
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
  const pt = {
    x: mouseX,
    y: mouseY,
    px: pmouseX,
    py: pmouseY,
    t: Date.now()
  };
  
  let selectedColor = colorPicker.value;
  const selectedWidth = parseInt(brushSize.value);

  if (currentTool === "eraser") {
    selectedColor = "#ffffff"; // erase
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
  socket.emit("stroke_event", {
    roomId,
    strokeId: currentStrokeId,
    userId,
    phase: "end",
    pointsChunk: []
  });
}

// ===== DRAW RECEIVED DATA (STROKES) =====
function drawStroke(event) {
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

// --- TOOLBAR LOGIC ---
const pencilBtn = document.getElementById("pencil");
const bucketBtn = document.getElementById("bucket");
const eraserBtn = document.getElementById("eraser");
const undoBtn = document.getElementById("undoBtn");
const clearBtn = document.getElementById("clearBtn");
const colorPicker = document.querySelector(".color-picker");
const brushSize = document.getElementById("brushSize");

// Track current tool
let currentTool = "pencil";

pencilBtn.addEventListener("click", () => {
  currentTool = "pencil";
  log("Pencil selected");
});

bucketBtn.addEventListener("click", () => {
  currentTool = "bucket";
  log("Bucket selected");
});

eraserBtn.addEventListener("click", () => {
  currentTool = "eraser";
  log("Eraser selected");

});

undoBtn.addEventListener("click", () => {
  log("Undo clicked");
  
});

clearBtn.addEventListener("click", () => {
    log("Canvas cleared");
    background(255);
});
