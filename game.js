(() => {
  const GAME_WIDTH = 800;
  const GAME_HEIGHT = 500;

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const stateLabelEl = document.getElementById("state-label");
  const overlayEl = document.getElementById("overlay");
  const overlayTitleEl = document.getElementById("overlay-title");
  const overlaySubtitleEl = document.getElementById("overlay-subtitle");
  const startBtn = document.getElementById("start-btn");

  const GameStatus = Object.freeze({
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "gameover",
  });

  function createInitialState() {
    return {
      status: GameStatus.MENU,
      score: 0,
      elapsedTime: 0,
    };
  }

  let state = createInitialState();
  let lastFrameTime = 0;

  function configureCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = GAME_WIDTH * dpr;
    canvas.height = GAME_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateUI() {
    scoreEl.textContent = String(state.score);

    const statusLabels = {
      [GameStatus.MENU]: "Ready",
      [GameStatus.PLAYING]: "Playing",
      [GameStatus.PAUSED]: "Paused",
      [GameStatus.GAME_OVER]: "Game Over",
    };
    stateLabelEl.textContent = statusLabels[state.status];

    if (state.status === GameStatus.PLAYING) {
      overlayEl.classList.add("hidden");
    } else {
      overlayEl.classList.remove("hidden");
    }

    if (state.status === GameStatus.MENU) {
      overlayTitleEl.textContent = "HTML5 Canvas Game";
      overlaySubtitleEl.textContent = "Press Enter, Space, or click Start to play";
      startBtn.textContent = "Start Game";
    } else if (state.status === GameStatus.PAUSED) {
      overlayTitleEl.textContent = "Paused";
      overlaySubtitleEl.textContent = "Press P or click Resume to continue";
      startBtn.textContent = "Resume";
    } else if (state.status === GameStatus.GAME_OVER) {
      overlayTitleEl.textContent = "Game Over";
      overlaySubtitleEl.textContent = `Final Score: ${state.score}`;
      startBtn.textContent = "Play Again";
    }
  }

  function startGame() {
    if (state.status === GameStatus.PAUSED) {
      state.status = GameStatus.PLAYING;
    } else {
      state = createInitialState();
      state.status = GameStatus.PLAYING;
    }
    lastFrameTime = performance.now();
    updateUI();
  }

  function togglePause() {
    if (state.status === GameStatus.PLAYING) {
      state.status = GameStatus.PAUSED;
      updateUI();
    } else if (state.status === GameStatus.PAUSED) {
      state.status = GameStatus.PLAYING;
      lastFrameTime = performance.now();
      updateUI();
    }
  }

  function resetGame() {
    state = createInitialState();
    lastFrameTime = performance.now();
    updateUI();
  }

  function update(dt) {
    if (state.status !== GameStatus.PLAYING) {
      return;
    }

    state.elapsedTime += dt;
    // Add game logic, physics, and entity updates here.
  }

  function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, "#0f172a");
    gradient.addColorStop(1, "#1e293b");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle background grid
    const gridSize = 40;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gridSize; x < GAME_WIDTH; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GAME_HEIGHT);
    }
    for (let y = gridSize; y < GAME_HEIGHT; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
    }
    ctx.stroke();
  }

  function draw() {
    drawBackground();

    // Draw game entities here when playing.
    if (state.status === GameStatus.PLAYING) {
      ctx.fillStyle = "rgba(248, 250, 252, 0.7)";
      ctx.font = "16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `Game running — ${state.elapsedTime.toFixed(1)}s`,
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2
      );
    }
  }

  function gameLoop(now) {
    const dt = Math.min((now - lastFrameTime) / 1000, 0.1);
    lastFrameTime = now;

    update(dt);
    draw();
    requestAnimationFrame(gameLoop);
  }

  startBtn.addEventListener("click", startGame);

  window.addEventListener("keydown", (event) => {
    if (event.code === "Enter" || event.code === "Space") {
      if (state.status === GameStatus.MENU || state.status === GameStatus.GAME_OVER) {
        event.preventDefault();
        startGame();
      }
    } else if (event.code === "KeyP") {
      togglePause();
    } else if (event.code === "KeyR") {
      resetGame();
    }
  });

  configureCanvas();
  updateUI();
  lastFrameTime = performance.now();
  requestAnimationFrame(gameLoop);
})();
