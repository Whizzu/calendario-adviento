/* =========================================================
   Salva a las tortugas — Día 7 (lógica del juego 8-bit)
   ========================================================= */

(function () {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });

  const scale = 3; // pixel-art scale
  const gw = 320; // logical width
  const gh = 180; // logical height
  canvas.width = gw * scale;
  canvas.height = gh * scale;

  const hudTrash = document.getElementById("hud-trash");
  const hudTurtles = document.getElementById("hud-turtles");
  const rotateOverlay = document.getElementById("rotate-overlay");
  const gameUI = document.getElementById("game-ui");
  const gameOver = document.getElementById("game-over");
  const finalTrash = document.getElementById("final-trash");
  const finalTurtles = document.getElementById("final-turtles");
  const btnRestart = document.getElementById("btn-restart");

  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnJump = document.getElementById("btn-jump");
  const btnPick = document.getElementById("btn-pick");

  // -----------------------------------------------------------
  // Estado
  // -----------------------------------------------------------
  let groundY = 0;
  let camX = 0;
  const worldW = 800;
  let scoreTrash = 0;
  let scoreTurtles = 0;
  let gameActive = false;
  let animId = null;
  let lastTime = 0;

  // -----------------------------------------------------------
  // Orientación: forzamos horizontal
  // -----------------------------------------------------------
  function checkOrientation() {
    const landscape = window.innerWidth > window.innerHeight;
    rotateOverlay.classList.toggle("hidden", landscape);
    gameUI.classList.toggle("hidden", !landscape);
    if (landscape && !gameActive) startGame();
  }

  window.addEventListener("orientationchange", checkOrientation);
  window.addEventListener("resize", checkOrientation);

  // -----------------------------------------------------------
  // Entrada
  // -----------------------------------------------------------
  const input = { left: false, right: false, jump: false, pick: false };

  function onKey(e, down) {
    const k = e.key;
    if (k === "ArrowLeft" || k === "a") input.left = down;
    if (k === "ArrowRight" || k === "d") input.right = down;
    if (k === " " || k === "ArrowUp" || k === "w") input.jump = down;
    if (k === "e" || k === "Enter") input.pick = down;
  }

  window.addEventListener("keydown", (e) => onKey(e, true));
  window.addEventListener("keyup", (e) => onKey(e, false));

  function bindTouch(btn, key) {
    const start = () => { input[key] = true; };
    const end = () => { input[key] = false; };
    btn.addEventListener("touchstart", (e) => { e.preventDefault(); start(); }, { passive: false });
    btn.addEventListener("mousedown", start);
    btn.addEventListener("touchend", (e) => { e.preventDefault(); end(); }, { passive: false });
    btn.addEventListener("mouseup", end);
    btn.addEventListener("mouseleave", end);
  }

  bindTouch(btnLeft, "left");
  bindTouch(btnRight, "right");
  bindTouch(btnJump, "jump");
  bindTouch(btnPick, "pick");

  // -----------------------------------------------------------
  // Utilidades
  // -----------------------------------------------------------
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

  function rectIntersect(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // -----------------------------------------------------------
  // Dibujo pixel-art (todo con canvas, sin imágenes externas)
  // -----------------------------------------------------------
  const colors = {
    sky: "#87ceeb",
    water: "#00a2e8",
    sand: "#f4d03f",
    sandDark: "#e0b840",
    grass: "#7cfc00",
    grassDark: "#5abf00",
    wood: "#8b4513",
    woodDark: "#6b3410",
    leaf: "#2e8b57",
    leafDark: "#1e6b47",
    turtle: "#2ecc71",
    shell: "#8b4513",
    trash: "#ff3b30",
    trashLight: "#ff6b6b",
    playerSkin: "#ffdbac",
    playerHair: "#1a1a1a",
    playerShirt: "#ffffff",
    playerPants: "#4a90e2",
    ink: "#1a1a2e",
    white: "#ffffff",
    gold: "#ffd700",
  };

  function fillPx(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function drawPlayer(px, py, dir, frame, jumping) {
    // Cuerpo 16x16 lógico, escalado
    const x = px;
    const y = py;
    const skin = colors.playerSkin;
    const hair = colors.playerHair;
    const shirt = colors.playerShirt;
    const pants = colors.playerPants;

    // Pantalones
    fillPx(x + 2, y + 9, 6, 7, pants);
    // Camisa
    fillPx(x + 3, y + 6, 4, 4, shirt);
    // Brazos
    fillPx(x + 1, y + 7, 2, 3, skin);
    fillPx(x + 7, y + 7, 2, 3, skin);
    // Cabeza
    fillPx(x + 4, y + 2, 4, 4, skin);
    // Cabello (cubriendo parte superior y detrás)
    fillPx(x + 3, y + 1, 6, 2, hair);
    fillPx(x + 2, y + 3, 2, 2, hair);
    fillPx(x + 8, y + 3, 2, 2, hair);
    // Piernas (movimiento al caminar)
    const legOffset = jumping ? 0 : (frame % 2 === 0 ? 0 : 1);
    fillPx(x + 3, y + 10, 2, 6, pants);
    fillPx(x + 5, y + 10 + legOffset, 2, 6 - legOffset, pants);
    // Zapatos
    fillPx(x + 3, y + 16, 2, 2, colors.ink);
    fillPx(x + 5, y + 16, 2, 2, colors.ink);
  }

  function drawTurtle(px, py, saved) {
    if (saved) return;
    const x = px;
    const y = py;
    const shell = colors.shell;
    const turtle = colors.turtle;
    // Caparazón
    fillPx(x + 2, y + 4, 8, 6, shell);
    fillPx(x + 3, y + 3, 6, 2, shell);
    // Cabeza
    fillPx(x + 9, y + 6, 2, 3, turtle);
    // Aletas
    fillPx(x + 1, y + 7, 2, 3, turtle);
    fillPx(x + 11, y + 7, 2, 3, turtle);
    // Patas traseras
    fillPx(x + 2, y + 10, 2, 2, turtle);
    fillPx(x + 9, y + 10, 2, 2, turtle);
  }

  function drawTrash(px, py, type) {
    const x = px;
    const y = py;
    const base = colors.trash;
    const light = colors.trashLight;
    if (type === "bottle") {
      fillPx(x + 3, y + 5, 4, 6, base);
      fillPx(x + 4, y + 4, 2, 2, light);
    } else if (type === "bag") {
      fillPx(x + 2, y + 6, 6, 4, light);
      fillPx(x + 3, y + 7, 4, 3, base);
    } else {
      // can
      fillPx(x + 3, y + 5, 4, 5, "#7f8c8d");
      fillPx(x + 3, y + 4, 4, 2, "#bdc3c7");
    }
  }

  function drawPlatform(x, y, w, h, kind) {
    if (kind === "sand") {
      fillPx(x, y, w, h, colors.sand);
      for (let i = 0; i < w; i += 4) {
        fillPx(x + i, y + h - 2, 2, 2, colors.sandDark);
      }
    } else if (kind === "water") {
      fillPx(x, y, w, h, colors.water);
      for (let i = 0; i < w; i += 6) {
        fillPx(x + i, y + h - 1, 3, 1, "#008cc2");
      }
    } else if (kind === "mangrove") {
      fillPx(x, y, w, h, colors.wood);
      for (let i = 0; i < w; i += 8) {
        fillPx(x + i, y, 3, h, colors.woodDark);
      }
      fillPx(x, y + h - 2, w, 2, colors.leafDark);
    }
  }

  // -----------------------------------------------------------
  // Mundo
  // -----------------------------------------------------------
  const GRAVITY = 0.35;
  const JUMP = -7.5;
  const SPEED = 1.6;
  const FRICTION = 0.82;

  let platforms = [];
  let turtles = [];
  let trash = [];
  let particles = [];

  function buildWorld() {
    platforms = [];
    turtles = [];
    trash = [];
    particles = [];

    const W = worldW;
    groundY = gh - 24;

    // Playa de arena
    platforms.push({ x: 0, y: groundY, w: 60, h: 24, kind: "sand" });
    platforms.push({ x: 60, y: groundY - 10, w: 50, h: 24, kind: "sand" });
    platforms.push({ x: 110, y: groundY - 20, w: 40, h: 24, kind: "sand" });

    // Agua
    platforms.push({ x: 200, y: groundY, w: 120, h: 30, kind: "water" });

    // Manglar (raíces sobre el agua)
    platforms.push({ x: 320, y: groundY - 12, w: 90, h: 22, kind: "mangrove" });
    platforms.push({ x: 410, y: groundY - 6, w: 70, h: 26, kind: "mangrove" });
    platforms.push({ x: 480, y: groundY - 14, w: 60, h: 20, kind: "mangrove" });

    // Playa final
    platforms.push({ x: 550, y: groundY, w: 80, h: 24, kind: "sand" });
    platforms.push({ x: 630, y: groundY - 16, w: 60, h: 24, kind: "sand" });
    platforms.push({ x: 700, y: groundY - 28, w: 50, h: 24, kind: "sand" });

    // Suelo continuo bajo todo (límites)
    platforms.push({ x: 0, y: groundY + 24, w: W, h: gh, kind: "sand" });

    // Tortugas
    turtles.push({ x: 75, y: groundY - 10, w: 12, h: 12, saved: false });
    turtles.push({ x: 350, y: groundY - 14, w: 12, h: 12, saved: false });
    turtles.push({ x: 460, y: groundY - 16, w: 12, h: 12, saved: false });
    turtles.push({ x: 580, y: groundY - 10, w: 12, h: 12, saved: false });
    turtles.push({ x: 730, y: groundY - 30, w: 12, h: 12, saved: false });

    // Basura
    const trashTypes = ["bottle", "bag", "can"];
    const trashPositions = [
      { x: 45, y: groundY - 14 }, { x: 135, y: groundY - 24 }, { x: 240, y: groundY - 4 },
      { x: 360, y: groundY - 18 }, { x: 430, y: groundY - 20 }, { x: 510, y: groundY - 18 },
      { x: 595, y: groundY - 14 }, { x: 680, y: groundY - 32 },
    ];
    trashPositions.forEach((p, i) => {
      trash.push({ x: p.x, y: p.y, w: 8, h: 8, type: trashTypes[i % trashTypes.length], collected: false });
    });
  }

  // -----------------------------------------------------------
  // Jugador
  // -----------------------------------------------------------
  const player = {
    x: 30,
    y: 0,
    w: 10,
    h: 16,
    vx: 0,
    vy: 0,
    dir: 1,
    grounded: false,
    frame: 0,
  };

  function resetPlayer() {
    player.x = 30;
    player.y = 100;
    player.vx = 0;
    player.vy = 0;
    player.dir = 1;
    player.grounded = false;
    player.frame = 0;
  }

  // -----------------------------------------------------------
  // Física del jugador
  // -----------------------------------------------------------
  function updatePlayer(dt) {
    const ax = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    player.dir = ax !== 0 ? ax : player.dir;

    player.vx += ax * SPEED;
    player.vx *= FRICTION;
    if (Math.abs(player.vx) < 0.05) player.vx = 0;

    if (input.jump && player.grounded) {
      player.vy = JUMP;
      player.grounded = false;
    }

    player.vy += GRAVITY;
    player.x += player.vx;
    player.y += player.vy;

    // Colisiones con plataformas
    player.grounded = false;
    for (const p of platforms) {
      if (rectIntersect(player, p)) {
        // Desde arriba → aterrizar
        if (player.vy >= 0 && player.y + player.h <= p.y + 4) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
        }
        // Desde abajo → rebote suave
        else if (player.vy < 0 && player.y >= p.y + p.h - 4) {
          player.y = p.y + p.h;
          player.vy = 0;
        }
        // Desde los lados → empujar
        else if (Math.abs(player.vx) > 0) {
          if (player.vx > 0) player.x = p.x - player.w;
          else player.x = p.x + p.w;
          player.vx = 0;
        }
      }
    }

    // Límites del mundo
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > worldW) player.x = worldW - player.w;
    if (player.y > gh + 40) {
      resetPlayer();
    }

    // Cámara
    camX = player.x - gw / 2 + player.w / 2;
    if (camX < 0) camX = 0;
    if (camX > worldW - gw) camX = worldW - gw;

    if (Math.abs(player.vx) > 0.1 && player.grounded) {
      player.frame += 0.25;
    }
  }

  // -----------------------------------------------------------
  // Interacciones: recoger basura y salvar tortugas
  // -----------------------------------------------------------
  function updateInteractions() {
    // Recoger basura (pulsando Recoger)
    for (const t of trash) {
      const near = { x: t.x - 6, y: t.y - 6, w: t.w + 12, h: t.h + 12 };
      if (!t.collected && rectIntersect(player, near) && input.pick) {
        t.collected = true;
        scoreTrash += 1;
        hudTrash.textContent = scoreTrash;
        spawnParticles(t.x + t.w / 2, t.y + t.h / 2, colors.trashLight, 6);
      }
    }

    // Salvar tortugas: al tocar una tortuga (si ya recogiste basura)
    for (const t of turtles) {
      if (!t.saved && rectIntersect(player, t)) {
        if (scoreTrash > 0) {
          t.saved = true;
          scoreTurtles += 1;
          hudTurtles.textContent = scoreTurtles;
          spawnParticles(t.x + t.w / 2, t.y + t.h / 2, colors.turtle, 10);
          if (scoreTurtles >= turtles.length) endGame();
        }
      }
    }
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2 - 1,
        life: 20,
        color,
      });
    }
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  // -----------------------------------------------------------
  // Renderizado
  // -----------------------------------------------------------
  function drawWorld() {
    // Cielo
    fillPx(0, 0, worldW, gh / 2, colors.sky);
    // Agua de fondo (donde no hay plataformas)
    fillPx(0, gh / 2, worldW, gh / 2, colors.water);

    // Líneas del horizonte y playa
    fillPx(0, gh / 2 - 1, worldW, 1, colors.sandDark);

    // Dibujar plataformas
    for (const p of platforms) {
      drawPlatform(p.x, p.y, p.w, p.h, p.kind);
    }

    // Dibujar basura
    for (const t of trash) {
      if (!t.collected) drawTrash(t.x, t.y, t.type);
    }

    // Dibujar tortugas
    for (const t of turtles) {
      drawTurtle(t.x, t.y, t.saved);
    }

    // Dibujar partículas
    for (const p of particles) {
      ctx.globalAlpha = p.life / 20;
      fillPx(Math.floor(p.x / scale), Math.floor(p.y / scale), 1, 1, p.color);
      ctx.globalAlpha = 1;
    }

    // Dibujar jugador
    drawPlayer(player.x, player.y, player.dir, Math.floor(player.frame), !player.grounded);
  }

  function render() {
    // Limpiar
    ctx.fillStyle = colors.sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Guardar y escalar para pixel-art
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-Math.round(camX), 0);
    drawWorld();
    ctx.restore();
  }

  // -----------------------------------------------------------
  // Bucle principal
  // -----------------------------------------------------------
  function gameLoop(timestamp) {
    if (!gameActive) return;
    if (!lastTime) lastTime = timestamp;
    const dt = (timestamp - lastTime) / 16.67;
    lastTime = timestamp;

    updatePlayer(dt);
    updateInteractions();
    updateParticles();

    render();

    animId = requestAnimationFrame(gameLoop);
  }

  function startGame() {
    buildWorld();
    resetPlayer();
    scoreTrash = 0;
    scoreTurtles = 0;
    hudTrash.textContent = "0";
    hudTurtles.textContent = "0";
    gameOver.classList.add("hidden");
    gameActive = true;
    lastTime = 0;
    if (animId) cancelAnimationFrame(animId);
    animId = requestAnimationFrame(gameLoop);
  }

  function endGame() {
    gameActive = false;
    if (animId) cancelAnimationFrame(animId);
    finalTrash.textContent = scoreTrash;
    finalTurtles.textContent = scoreTurtles;
    gameOver.classList.remove("hidden");
  }

  btnRestart.addEventListener("click", () => {
    gameOver.classList.add("hidden");
    startGame();
  });

  // Iniciar si ya está en horizontal al cargar
  checkOrientation();
})();
