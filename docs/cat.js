// Animated Running ASCII Cat (transparent bg, #ff2a85 / #f694fb / #ffd6f9)
(function () {
  const canvas = document.getElementById("pixel-cat-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const COLORS = {
    neon: "#ff2a85",
    soft: "#f694fb",
    highlight: "#ffd6f9"
  };

  // 6-frame feline gallop cycle (facing right, 42x10 dense ASCII shading)
  const FRAMES = [
    // Frame 0: Full Extended Flight
    [
      "                              /\\  /\\      ",
      "   .--.                      /#@\\/@#\\     ",
      "  (###/       _.------.__   /###@@###\\    ",
      "   \\##\\   _.-'###########`-/#####o###*=-  ",
      "    `\\#\\.-'###@@@@@@@#######\\#####==-'    ",
      "      \\######@@@@@@@@@@######\\#####/      ",
      "      /###/\\####/--.__.--\\#####/\\###\\     ",
      "     /:::/ /###/          \\:::\\  `\\###\\   ",
      "    /:::/ /###/            \\:::\\   `\\##\\  ",
      "  (__/'  (__/'              `\\__)   `\\__) "
    ],
    // Frame 1: Front Touchdown
    [
      "                               /\\  /\\     ",
      "                              /#@\\/@#\\    ",
      "   .--.__      _.-----.__    /###@@###\\   ",
      "  (#####/  _.-'##########`--/#####o###*=- ",
      "   `--\\#\\.-'###@@@@@@@#######\\#####==-'   ",
      "       \\#####@@@@@@@@@@#######\\#####/     ",
      "       \\####/\\###/---..__\\####/\\###\\      ",
      "        \\:::\\ \\##\\       /:::/  \\###\\     ",
      "         \\:::\\ \\##\\     /:::/    \\##\\     ",
      "          `\\__) `\\__)  (__/'      `\\__)   "
    ],
    // Frame 2: Gathered / Compressed Bounce
    [
      "        .--.                  /\\  /\\      ",
      "       (###/     _.----._    /#@\\/@#\\     ",
      "        \\##\\  .-'########`--/###@@###\\    ",
      "         \\#\\/###@@@@@@@####/#####o###*=-  ",
      "          \\####@@@@@@@@@@###\\#####==-'    ",
      "           \\####/\\###/\\###/\\##\\####/      ",
      "            \\:::\\ \\##\\ \\:::\\  /###/       ",
      "            /:::/ /##/ /:::/ /##/         ",
      "           (__/' (__/ (__/  (__/          ",
      "                                          "
    ],
    // Frame 3: Hind Push-Off
    [
      "                              /\\  /\\      ",
      "                             /#@\\/@#\\     ",
      "               _.------._   /###@@###\\    ",
      "   _..---. _.-'##########`-/#####o###*=-  ",
      "  (######\\/###@@@@@@@#######\\#####==-'    ",
      "   `---\\#####@@@@@@@@@@######\\#####/      ",
      "       /####/\\###\\--..___..--\\####/\\###\\  ",
      "      /###/  /:::/           /:::/  \\##\\  ",
      "     /###/  /:::/           (__/'    \\##\\ ",
      "    (__/'  (__/'                     `\\__)"
    ],
    // Frame 4: Power Launch
    [
      "                               /\\  /\\     ",
      "  .--.                        /#@\\/@#\\    ",
      " (###/         _.------.__   /###@@###\\   ",
      "  `\\##\\    _.-'###########`-/#####o###*=- ",
      "    `\\#\\.-'###@@@@@@@#######\\#####==-'    ",
      "      \\######@@@@@@@@@@######\\#####/      ",
      "      /###/\\####/--.___.--\\####\\###\\      ",
      "     /:::/  \\###\\         /:::/ `\\###\\    ",
      "    /:::/    \\###\\       (__/'    `\\##\\   ",
      "   (__/'      `\\__)                 `\\__) "
    ],
    // Frame 5: Airborne Glide
    [
      "                               /\\  /\\     ",
      "   .--.                       /#@\\/@#\\    ",
      "  (###/        _.------.__   /###@@###\\   ",
      "   `\\##\\   _.-'###########`-/#####o###*=- ",
      "     `\\#\\.-'###@@@@@@@#######\\#####==-'   ",
      "       \\#####@@@@@@@@@@#######\\#####/     ",
      "      /###/\\####/--.__.--\\#####/\\###\\     ",
      "     /:::/  \\###\\         \\:::\\  `\\##\\    ",
      "    /:::/    \\##/          \\:::\\   `\\__)  ",
      "   (__/'     (__/           `\\__)         "
    ]
  ];

  const FRAME_BOBS = [-2, 0, -5, 0, -2, -4];

  const MIRROR_MAP = {
    "/": "\\",
    "\\": "/",
    "(": ")",
    ")": "(",
    "`": "'",
    "'": "`",
    "<": ">",
    ">": "<"
  };

  function flipAsciiLine(line) {
    return line
      .split("")
      .reverse()
      .map((ch) => MIRROR_MAP[ch] || ch)
      .join("");
  }

  function getCharStyle(rowIdx, colIdx, ch, lineLen, faceDir) {
    if (ch === "o" || ch === "*") {
      return { color: COLORS.highlight, alpha: 1, glow: 12 };
    }
    const inSnoutZone = faceDir === 1 ? colIdx >= lineLen - 5 : colIdx <= 4;
    if (inSnoutZone && (ch === "=" || ch === "-")) {
      return { color: COLORS.soft, alpha: 1, glow: 8 };
    }
    if (rowIdx <= 2 || ch === "@") {
      return { color: COLORS.soft, alpha: 1, glow: 9 };
    }
    if (ch === ":") {
      return { color: COLORS.neon, alpha: 0.72, glow: 6 };
    }
    return { color: COLORS.neon, alpha: 1, glow: 10 };
  }

  function drawStyledLine(line, rowIdx, x, y, charW, faceDir) {
    const len = line.length;
    let col = 0;

    while (col < len) {
      if (line[col] === " ") {
        col++;
        continue;
      }

      const style = getCharStyle(rowIdx, col, line[col], len, faceDir);
      let end = col + 1;
      while (end < len && line[end] !== " ") {
        const nextStyle = getCharStyle(rowIdx, end, line[end], len, faceDir);
        if (
          nextStyle.color !== style.color ||
          nextStyle.alpha !== style.alpha ||
          nextStyle.glow !== style.glow
        ) {
          break;
        }
        end++;
      }

      ctx.globalAlpha = style.alpha;
      ctx.fillStyle = style.color;
      ctx.shadowColor = style.color === COLORS.highlight ? COLORS.highlight : COLORS.neon;
      ctx.shadowBlur = style.glow;
      ctx.fillText(line.slice(col, end), Math.round(x + col * charW), y);
      col = end;
    }
  }

  let width = 0;
  let height = 0;
  let catX = -180;
  let dir = 1;
  let targetX = null;
  let lastTime = 0;
  let frameTimer = 0;
  let trailTimer = 0;
  let frameIdx = 0;
  let jumpY = 0;
  let jumpVy = 0;
  let meowTimer = 0;
  const trail = [];
  const TRAIL_CHARS = [".", ":", "*", "·"];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = Math.max(320, Math.floor(rect.width));
    height = Math.floor(rect.height);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (catX < -150) catX = width * 0.25;
  }

  window.addEventListener("resize", resize);
  resize();

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    targetX = e.clientX - rect.left;
  });

  canvas.addEventListener("mouseleave", () => {
    targetX = null;
  });

  window.triggerCatJump = function () {
    if (jumpY === 0) jumpVy = -380;
    meowTimer = 1.15;
  };

  canvas.addEventListener("click", window.triggerCatJump);

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    ctx.clearRect(0, 0, width, height);

    const fontSize = width < 420 ? 9 : width < 560 ? 10.5 : 12;
    const lineH = Math.round(fontSize * 1.1);
    ctx.font = `bold ${fontSize}px 'JetBrains Mono', monospace`;
    const charW = ctx.measureText("M").width;

    const frame = FRAMES[frameIdx];
    const catW = frame[0].length * charW;
    const maxX = Math.max(20, width - catW - 20);

    if (targetX !== null) {
      const desiredX = Math.max(20, Math.min(maxX, targetX - catW * 0.5));
      const dx = desiredX - catX;
      if (Math.abs(dx) > 6) {
        dir = dx > 0 ? 1 : -1;
        catX += dir * Math.min(180, Math.abs(dx) * 3.5) * dt;
      }
    } else {
      catX += dir * 135 * dt;
      if (catX > maxX) {
        catX = maxX;
        dir = -1;
      }
      if (catX < 20) {
        catX = 20;
        dir = 1;
      }
    }

    if (jumpY < 0 || jumpVy < 0) {
      jumpY += jumpVy * dt;
      jumpVy += 1400 * dt;
      if (jumpY >= 0) {
        jumpY = 0;
        jumpVy = 0;
      }
    }

    frameTimer += dt;
    if (frameTimer >= 0.09) {
      frameTimer -= 0.09;
      frameIdx = (frameIdx + 1) % FRAMES.length;
    }

    // Spawn ASCII dust trail behind hind paws
    trailTimer += dt;
    if (trailTimer >= 0.07) {
      trailTimer -= 0.07;
      trail.push({
        x: dir === 1 ? catX + 24 : catX + catW - 24,
        y: height - 14 + jumpY - Math.random() * 14,
        ch: TRAIL_CHARS[Math.floor(Math.random() * TRAIL_CHARS.length)],
        life: 1
      });
    }

    for (let i = trail.length - 1; i >= 0; i--) {
      const t = trail[i];
      t.life -= 2.4 * dt;
      t.y -= 18 * dt;
      if (t.life <= 0) {
        trail.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(246, 148, 251, ${t.life * 0.7})`;
      ctx.fillText(t.ch, Math.round(t.x), Math.round(t.y));
    }

    const activeFrame = FRAMES[frameIdx];
    const bob = FRAME_BOBS[frameIdx];
    const startY = Math.round(height - activeFrame.length * lineH - 10 + jumpY + bob);

    ctx.save();
    for (let i = 0; i < activeFrame.length; i++) {
      const line = dir === 1 ? activeFrame[i] : flipAsciiLine(activeFrame[i]);
      drawStyledLine(line, i, catX, startY + i * lineH, charW, dir);
    }
    ctx.restore();

    if (meowTimer > 0) {
      meowTimer = Math.max(0, meowTimer - dt);
      ctx.fillStyle = COLORS.highlight;
      const meowX = dir === 1 ? catX + catW * 0.55 : catX + catW * 0.08;
      ctx.fillText("meow! ฅ^•ﻌ•^ฅ", Math.round(meowX), startY - 6);
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();
