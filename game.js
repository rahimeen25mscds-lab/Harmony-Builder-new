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
  const instructionsEl = document.getElementById("instructions");
  const startBtn = document.getElementById("start-btn");

  const GameStatus = Object.freeze({
    MENU: "menu",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "gameover",
  });

  const NOTE_SYMBOLS = ["♪", "♫", "♩", "♬"];
  const bgNotes = Array.from({ length: 14 }, (_, i) => ({
    x: (i / 14) * GAME_WIDTH + (i % 3) * 18,
    y: Math.random() * GAME_HEIGHT,
    size: 18 + (i % 4) * 7,
    speed: 14 + (i % 5) * 6,
    swayOffset: Math.random() * Math.PI * 2,
    alpha: 0.12 + (i % 3) * 0.06,
    symbol: NOTE_SYMBOLS[i % NOTE_SYMBOLS.length],
  }));

  let bgTime = 0;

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
      overlayTitleEl.textContent = "Beat Flow";
      overlaySubtitleEl.textContent =
        "Hit the notes in time with the beat to build your score.";
      instructionsEl.classList.remove("hidden");
      startBtn.textContent = "Play";
    } else if (state.status === GameStatus.PAUSED) {
      overlayTitleEl.textContent = "Paused";
      overlaySubtitleEl.textContent = "Press P or click Resume to continue.";
      instructionsEl.classList.add("hidden");
      startBtn.textContent = "Resume";
    } else if (state.status === GameStatus.GAME_OVER) {
      overlayTitleEl.textContent = "Game Over";
      overlaySubtitleEl.textContent = `Final Score: ${state.score}`;
      instructionsEl.classList.add("hidden");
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
    bgTime += dt;

    for (const note of bgNotes) {
      note.y -= note.speed * dt;
      if (note.y < -40) {
        note.y = GAME_HEIGHT + 30;
        note.x = Math.random() * GAME_WIDTH;
      }
    }

    if (state.status !== GameStatus.PLAYING) {
      return;
    }

    state.elapsedTime += dt;
    // Add game logic, physics, and entity updates here.
  }

  function drawBackground() {
    // Deep purple-to-indigo gradient backdrop
    const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
    gradient.addColorStop(0, "#1a1033");
    gradient.addColorStop(0.6, "#25144a");
    gradient.addColorStop(1, "#120a24");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Subtle musical staff lines across the center
    const staffTop = GAME_HEIGHT / 2 - 48;
    ctx.strokeStyle = "rgba(216, 180, 254, 0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const y = staffTop + i * 24;
      ctx.moveTo(0, y);
      ctx.lineTo(GAME_WIDTH, y);
    }
    ctx.stroke();

    // Gently pulsing equalizer bars along the bottom
    const barCount = 32;
    const barWidth = GAME_WIDTH / barCount;
    for (let i = 0; i < barCount; i += 1) {
      const wave = Math.sin(bgTime * 2.6 + i * 0.45) * 0.5 + 0.5;
      const wave2 = Math.cos(bgTime * 1.4 - i * 0.25) * 0.5 + 0.5;
      const barHeight = 14 + (wave * 0.65 + wave2 * 0.35) * 68;
      const barX = i * barWidth + 4;
      const barY = GAME_HEIGHT - barHeight;

      const barGrad = ctx.createLinearGradient(0, barY, 0, GAME_HEIGHT);
      barGrad.addColorStop(0, "rgba(236, 72, 153, 0.28)");
      barGrad.addColorStop(1, "rgba(168, 85, 247, 0.08)");
      ctx.fillStyle = barGrad;
      ctx.fillRect(barX, barY, barWidth - 8, barHeight);
    }

    // Floating musical notes
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const note of bgNotes) {
      const swayX = note.x + Math.sin(bgTime * 1.5 + note.swayOffset) * 14;
      ctx.fillStyle = `rgba(240, 171, 252, ${note.alpha})`;
      ctx.font = `${note.size}px system-ui, sans-serif`;
      ctx.fillText(note.symbol, swayX, note.y);
    }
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
