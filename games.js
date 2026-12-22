import { openWindow, existing } from './wm.js';
import { icons } from './icons.js';
import { sound } from './sound.js';

// ── Mines ────────────────────────────────────────────────────
const LEVELS = { easy: [9, 9, 10], medium: [16, 16, 40] };

export function openMines() {
  if (existing('mines')) return;
  const el = openWindow({
    id: 'mines', title: 'Mines', icon: icons.mines, width: 300, height: 380, resizable: false, className: 'app-mines',
    content: `<div class="mines">
      <div class="mbar"><select class="lvl"><option value="easy">Easy</option><option value="medium">Medium</option></select>
      <span class="lcd left">010</span><button class="face" title="New game">🙂</button><span class="lcd time">000</span></div>
      <div class="mgrid"></div><p class="mhelp">${matchMedia('(pointer: coarse)').matches ? 'Tap to open, hold to flag' : 'Right-click (or long-press) to flag'}</p></div>`,
  });
  const grid = el.querySelector('.mgrid'), face = el.querySelector('.face'), left = el.querySelector('.left'), time = el.querySelector('.time'), lvl = el.querySelector('.lvl');
  let W, H, N, cells, opened, flags, over, started, timer, secs;
  const pad = (n) => String(Math.max(0, Math.min(999, n))).padStart(3, '0');

  function reset() {
    [W, H, N] = LEVELS[lvl.value];
    const c = matchMedia('(max-width: 700px), (max-height: 480px)').matches ? Math.max(22, Math.min(40, Math.floor((innerWidth - 24) / W), Math.floor((innerHeight - 200) / H))) : 24;   // finger-sized squares on phones
    grid.style.setProperty('--c', c + 'px');
    el.style.width = (W * 24 + 34) + 'px'; el.style.height = (H * 24 + 150) + 'px';
    cells = Array.from({ length: W * H }, () => ({ mine: false, n: 0, open: false, flag: false }));
    opened = 0; flags = 0; over = false; started = false; secs = 0;
    clearInterval(timer); time.textContent = '000'; left.textContent = pad(N); face.textContent = '🙂';
    grid.style.gridTemplateColumns = `repeat(${W}, ${c}px)`;
    grid.innerHTML = cells.map((_, i) => `<button class="mc" data-i="${i}"></button>`).join('');
  }
  const nb = (i) => { const x = i % W, y = (i / W) | 0, r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) r.push(ny * W + nx); } return r; };
  function plant(safe) {
    const banned = new Set([safe, ...nb(safe)]); let k = 0;
    while (k < N) { const i = (Math.random() * W * H) | 0; if (!cells[i].mine && !banned.has(i)) { cells[i].mine = true; k++; } }
    cells.forEach((c, i) => { c.n = nb(i).filter((j) => cells[j].mine).length; });
    started = true; timer = setInterval(() => { secs++; time.textContent = pad(secs); }, 1000);
  }
  function reveal(i) {
    const c = cells[i]; if (c.open || c.flag) return;
    c.open = true; opened++;
    const b = grid.children[i]; b.classList.add('open');
    if (c.mine) return;
    if (c.n) { b.textContent = c.n; b.dataset.n = c.n; } else nb(i).forEach(reveal);
  }
  function click(i) {
    if (over) return;
    if (!started) plant(i);
    const c = cells[i]; if (c.flag) return;
    if (c.open && c.n) { // chord
      const nbs = nb(i); if (nbs.filter((j) => cells[j].flag).length === c.n) nbs.forEach((j) => { if (!cells[j].flag && !cells[j].open) { if (cells[j].mine) return lose(j); reveal(j); } });
    } else if (c.mine) return lose(i);
    else reveal(i);
    sound('click');
    if (opened === W * H - N && !over) win();
  }
  function lose(i) {
    over = true; clearInterval(timer); face.textContent = '😵'; sound('boom');
    cells.forEach((c, j) => { if (c.mine) { grid.children[j].classList.add('open', 'mine'); grid.children[j].textContent = '💣'; } });
    grid.children[i].classList.add('hit');
  }
  function win() { over = true; clearInterval(timer); face.textContent = '😎'; sound('ding'); left.textContent = '000'; }
  function flag(i) {
    if (over) return; const c = cells[i]; if (c.open) return;
    c.flag = !c.flag; flags += c.flag ? 1 : -1;
    grid.children[i].textContent = c.flag ? '🚩' : ''; left.textContent = pad(N - flags);
  }
  grid.addEventListener('click', (e) => { const b = e.target.closest('.mc'); if (b) click(+b.dataset.i); });
  grid.addEventListener('contextmenu', (e) => { e.preventDefault(); if (press) return; const b = e.target.closest('.mc'); if (b) flag(+b.dataset.i); });
  let press = null; const drop = () => { if (press !== 'done') clearTimeout(press); press = null; };
  grid.addEventListener('touchmove', () => { if (press !== 'done') drop(); }, { passive: true }); grid.addEventListener('touchcancel', () => setTimeout(() => { press = null; }, 500));
  grid.addEventListener('touchstart', (e) => { const b = e.target.closest('.mc'); if (!b) return; press = setTimeout(() => { flag(+b.dataset.i); press = 'done'; }, 450); }, { passive: true });
  grid.addEventListener('touchend', (e) => { if (press === 'done') e.preventDefault(); clearTimeout(press); press = null; });
  grid.addEventListener('pointerdown', () => { if (!over) face.textContent = '😮'; });
  addEventListener('pointerup', () => { if (!over && document.body.contains(el)) face.textContent = '🙂'; });
  face.onclick = reset; lvl.onchange = reset;
  reset();
}

// ── Grass Snake ──────────────────────────────────────────────
export function openSnake() {
  if (existing('snake')) return;
  let loop;
  const el = openWindow({
    id: 'snake', title: 'Grass Snake', icon: icons.snake, width: 420, height: 500, resizable: false, className: 'app-snake',
    onClose: () => { clearInterval(loop); removeEventListener('keydown', onKey); },
    content: `<div class="snake">
      <div class="sbar"><span>Score <b class="sc">0</b></span><span>Best <b class="best">0</b></span></div>
      <canvas width="400" height="400"></canvas>
      <div class="sover"><h3>Grass Snake</h3><p>${matchMedia('(pointer: coarse)').matches ? 'Swipe anywhere to steer.' : 'Arrows / WASD or swipe.'}<br>Eat the red clips. Don't bite the timeline.</p><button class="xbtn">Play</button></div>
    </div>`,
  });
  const cv = el.querySelector('canvas'), g = cv.getContext('2d'), sc = el.querySelector('.sc'), best = el.querySelector('.best'), ov = el.querySelector('.sover');
  const N = 20, S = 20;
  let snake, dir, nextDir, food, score;
  best.textContent = localStorage.getItem('fluxxy-snake') || 0;

  const place = () => { do { food = { x: (Math.random() * N) | 0, y: (Math.random() * N) | 0 }; } while (snake.some((s) => s.x === food.x && s.y === food.y)); };
  function start() {
    snake = [{ x: 8, y: 10 }, { x: 7, y: 10 }, { x: 6, y: 10 }]; dir = { x: 1, y: 0 }; nextDir = dir; score = 0; sc.textContent = 0;
    place(); ov.style.display = 'none'; clearInterval(loop); loop = setInterval(tick, 110); cv.focus();
  }
  function tick() {
    if (!document.body.contains(el)) return clearInterval(loop);
    if (el.classList.contains('minimised')) return;
    dir = nextDir;
    const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some((s) => s.x === h.x && s.y === h.y)) return die();
    snake.unshift(h);
    if (h.x === food.x && h.y === food.y) { score += 10; sc.textContent = score; sound('eat'); place(); } else snake.pop();
    draw();
  }
  function die() {
    clearInterval(loop); sound('error');
    const b = Math.max(score, +best.textContent); best.textContent = b; localStorage.setItem('fluxxy-snake', b);
    ov.querySelector('h3').textContent = 'Game over'; ov.querySelector('p').innerHTML = `You scored <b>${score}</b>. Render that again?`;
    ov.querySelector('button').textContent = 'Play again'; ov.style.display = '';
  }
  function draw() {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { g.fillStyle = (x + y) % 2 ? '#5aa83a' : '#63b441'; g.fillRect(x * S, y * S, S, S); }
    g.fillStyle = '#e8312f'; g.beginPath(); g.roundRect(food.x * S + 3, food.y * S + 3, S - 6, S - 6, 4); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(food.x * S + 8, food.y * S + 6); g.lineTo(food.x * S + 15, food.y * S + 10); g.lineTo(food.x * S + 8, food.y * S + 14); g.fill();
    snake.forEach((s, i) => { g.fillStyle = i ? '#1f4fa8' : '#163a7d'; g.beginPath(); g.roundRect(s.x * S + 1, s.y * S + 1, S - 2, S - 2, 6); g.fill(); });
    const hd = snake[0]; g.fillStyle = '#fff'; g.fillRect(hd.x * S + 6 + dir.x * 3, hd.y * S + 6 + dir.y * 3, 3, 3); g.fillRect(hd.x * S + 11 + dir.x * 3, hd.y * S + 11 + dir.y * 3, 3, 3);
  }
  const turn = (x, y) => { if (dir.x === -x && dir.y === -y) return; nextDir = { x, y }; };
  const keys = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  function onKey(e) { if (!el.classList.contains('focused')) return; const k = keys[e.key]; if (k) { e.preventDefault(); turn(...k); } }
  addEventListener('keydown', onKey);
  let tx, ty; const area = el.querySelector('.snake');   // swipe anywhere in the window, the turn happens while the finger moves
  area.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  area.addEventListener('touchmove', (e) => { const x = e.touches[0].clientX, y = e.touches[0].clientY, dx = x - tx, dy = y - ty; if (Math.hypot(dx, dy) < 22) return; tx = x; ty = y; if (Math.abs(dx) > Math.abs(dy)) turn(Math.sign(dx), 0); else turn(0, Math.sign(dy)); }, { passive: true });
  ov.querySelector('button').onclick = start;
  snake = [{ x: 8, y: 10 }]; dir = { x: 1, y: 0 }; food = { x: 14, y: 10 }; draw();
}
