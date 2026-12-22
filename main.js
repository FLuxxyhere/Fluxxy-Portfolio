import { icons, img } from './icons.js';
import { profile, categories } from './data.js';
import { sound, isMuted, setMuted } from './sound.js';
import { closeAll, goBack } from './wm.js';
import * as A from './apps.js';
import { openMines, openSnake } from './games.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);

// ── Desktop objects: 3D pixel models that float and turn ─────
// at/phone = centre of the object, in % of the desktop; size = scale, lift = pulls the label up
const desktopItems = [
  { id: 'works', lift: -6, label: 'My Works', open: () => A.openWorks(), at: [13, 17], phone: [23, 13], size: 1.15 },
  { id: 'music', lift: -4, label: 'Fluxxy FM', open: A.openMusic, at: [31, 34], phone: [77, 13], size: 1 },
  { id: 'resume', lift: -3, label: 'My Resume', open: A.openResume, at: [12, 52], phone: [18, 38], size: 1.1 },
  { id: 'recycle', lift: -2, label: 'Recycle Bin', open: A.openRecycle, at: [21, 83], phone: [23, 88], size: 1 },
  { id: 'about', lift: -4, label: 'About Me', open: A.openAbout, at: [73, 15], phone: [82, 38], size: 1.1 },
  { id: 'games', lift: -17, label: 'Games', open: A.openGames, at: [90, 32], phone: [82, 63], size: 1 },
  { id: 'contact', lift: -15, label: 'Contact Me', open: A.openContact, at: [76, 52], phone: [18, 63], size: 1 },
  { id: 'notes', lift: -9, label: 'Notes', open: () => A.openNotes(), at: [89, 73], phone: [77, 88], size: 1 },
];
// wallpaper layers: how far each slides (% of its size) sideways / up-down, and how much it drifts by itself
const LAYERS = { 'clouds-far': [.5, .3, .5], 'clouds-near': [1.3, .7, 1.3], hill: [1.7, .7, 0], grass: [4, 1.7, 0] };
const FRAMES = 21, COLS = 7, MID = 10;            // sprite sheet: 21 angles, −40° to +40°

function buildDesktop() {
  const d = $('#icons');
  desktopItems.forEach((it) => { new Image().src = `${it.id}.webp`; });   // ready before the boot screen ends
  d.innerHTML = desktopItems.map((it, i) => `
    <button class="dicon" data-i="${i}" style="--x:${it.at[0]}%;--y:${it.at[1]}%;--px:${it.phone[0]}%;--py:${it.phone[1]}%;--lx:${13 + i % 4 * 24.7}%;--ly:${i < 4 ? 25 : 74}%;--k:${it.size};--l:${it.lift}%">
      <span class="dimg" style="background-image:url(${it.id}.webp)"></span><span class="dlabel">${it.label}</span>
    </button>`).join('');
  const els = [...d.children], open = (b) => desktopItems[b.dataset.i].open();
  const select = (b) => els.forEach((x) => x.classList.toggle('sel', x === b));
  let drag = null, dragged = false, lastPointer = 'mouse';

  // drag an object anywhere; a plain tap (touch) or double-click (mouse) opens it
  d.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.dicon'); select(b); dragged = false; lastPointer = e.pointerType;
    if (!b || e.button) return;
    const box = d.getBoundingClientRect(), r = b.getBoundingClientRect();
    drag = { b, box, sx: e.clientX, sy: e.clientY, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, w: r.width / 2, h: r.height / 2 };
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!dragged && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
    dragged = true; drag.b.classList.add('drag');
    const { box, w, h } = drag, lim = (v, a, z) => Math.max(a, Math.min(z, v));
    const x = lim(e.clientX - drag.dx - box.left, w, box.width - w) / box.width * 100, y = lim(e.clientY - drag.dy - box.top, h, box.height - h) / box.height * 100;
    ['--x', '--px', '--lx'].forEach((p) => drag.b.style.setProperty(p, x + '%'));
    ['--y', '--py', '--ly'].forEach((p) => drag.b.style.setProperty(p, y + '%'));
    ground(drag.b);
  });
  const drop = () => { drag?.b.classList.remove('drag'); drag = null; };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  d.addEventListener('click', (e) => {
    const b = e.target.closest('.dicon'); if (!b || dragged) return;
    if (e.detail === 0 || lastPointer !== 'mouse') open(b);          // keyboard or touch
  });
  d.addEventListener('dblclick', (e) => { const b = e.target.closest('.dicon'); if (b && !dragged && lastPointer === 'mouse') open(b); });
  d.addEventListener('focusin', (e) => { if (e.target.matches('.dicon:focus-visible')) select(e.target); });

  const HORIZON = 56;                              // objects below this line hover over grass, so they cast a shadow on it
  const ground = (b) => { const y = parseFloat(b.style.getPropertyValue(innerWidth <= 700 ? '--py' : innerHeight <= 480 ? '--ly' : '--y')); b.classList.toggle('ground', y > HORIZON); };
  els.forEach(ground); addEventListener('resize', () => els.forEach(ground));

  // float: every object bobs and sways on its own rhythm, and looks towards the mouse
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = null, my = 0;
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } });
  document.documentElement.addEventListener('pointerleave', () => { mx = null; });
  const st = els.map((el, i) => ({ el, im: el.firstElementChild, i, yaw: 0, f: -1 }));
  const show = (s, f) => { if (f === s.f) return; s.f = f; s.im.style.backgroundPosition = `${f % COLS / (COLS - 1) * 100}% ${Math.floor(f / COLS) / 2 * 100}%`; };
  st.forEach((s) => show(s, MID + (s.i % 2 ? 4 : -4)));
  if (calm) return;
  const layers = [...document.querySelectorAll('.ly')].map((el) => ({ el, d: LAYERS[el.dataset.ly] }));
  const coarse = matchMedia('(pointer: coarse)').matches;
  let sx = 0, sy = 0;                              // smoothed view direction, −1 … 1
  const tick = (ms) => {
    requestAnimationFrame(tick);
    if ($('#desktop').hidden || document.hidden) return;
    const t = ms / 1000;
    // parallax: near grass slides most, far clouds hardly at all; phones sway gently on their own
    const vx = mx !== null ? mx / innerWidth * 2 - 1 : coarse ? Math.sin(t * .35) * .6 : 0, vy = mx !== null ? my / innerHeight * 2 - 1 : 0;
    sx += (vx - sx) * .06; sy += (vy - sy) * .06;
    for (const { el, d } of layers) el.style.transform = `translate3d(${(-sx * d[0] + Math.sin(t * .05) * d[2]).toFixed(3)}%,${(-sy * d[1]).toFixed(3)}%,0)`;
    for (const s of st) {
      const p = s.i * 1.9;
      let want = Math.sin(t * .55 + p) * 6.5;
      if (mx !== null) {
        const cx = s.el.offsetLeft, cy = s.el.offsetTop, far = Math.hypot(mx - cx, my - cy) / innerWidth;
        const near = Math.max(0, 1 - far * 2.4);
        want = want * (1 - near) + Math.max(-1, Math.min(1, (mx - cx) / (s.el.offsetWidth * .6))) * 10 * near;
      }
      s.yaw += (want - s.yaw) * .09;
      show(s, Math.max(0, Math.min(FRAMES - 1, Math.round(MID + s.yaw))));
      s.im.style.transform = `translate3d(0,${(Math.sin(t * 1.05 + p) * 5).toFixed(2)}px,0) rotate(${(Math.sin(t * .7 + p * 2) * 1.6).toFixed(2)}deg)`;
    }
  };
  requestAnimationFrame(tick);
}

// ── Start menu ───────────────────────────────────────────────
function buildStart() {
  const left = [
    ['About Me', 'Who is Fluxxy?', img(profile.avatar), A.openAbout],
    ['My Works', `${categories.reduce((n, c) => n + c.videos.length, 0)} videos, ${categories.length} styles`, icons.works, () => A.openWorks()],
    ['Resume', 'The one-page version', icons.resume, A.openResume],
    ['Contact', 'Let’s work together', icons.mail, A.openContact],
    ['Fluxxy FM', 'Music I cut to', icons.music, A.openMusic],
  ];
  const right = [
    ...categories.map((c) => [c.title, img(c.icon), () => A.openWorks(c.id)]),
    ['Notes', icons.notes, () => A.openNotes()],
    ['Mines', icons.mines, openMines],
    ['Grass Snake', icons.snake, openSnake],
    ['Run…', icons.run, A.openRun],
  ];
  const m = $('#startmenu');
  m.innerHTML = `
    <header><img src="${profile.avatar}" alt=""><img class="sm-logo" src="logo.png" alt="${profile.name}"></header>
    <div class="sm-cols">
      <ul class="sm-left">${left.map(([t, s, ic], i) => `<li data-l="${i}"><span class="smi">${ic}</span><span><b>${t}</b><small>${s}</small></span></li>`).join('')}
        <li class="sep"></li>
        ${profile.socials.map((s, i) => `<li data-s="${i}"><span class="smi">${icons[s.icon]}</span><span><b>${s.label}</b><small>Opens in a new tab</small></span></li>`).join('')}
      </ul>
      <ul class="sm-right">${right.map(([t, ic], i) => `<li data-r="${i}"><span class="smi sm">${ic}</span><span>${t}</span></li>`).join('')}</ul>
    </div>
    <footer><button class="sm-mute"></button><button data-off="room">🛋️<span>Back to Room</span></button><button data-off="shutdown">${icons.shutdown}<span>Turn Off</span></button></footer>`;
  const mute = m.querySelector('.sm-mute');
  const paintMute = () => { mute.textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on'; };
  paintMute();
  m.addEventListener('click', (e) => {
    if (e.target.closest('.sm-mute')) { setMuted(!isMuted()); paintMute(); return; }
    const li = e.target.closest('li[data-l],li[data-r],li[data-s]');
    const off = e.target.closest('[data-off]');
    if (li) {
      if (li.dataset.l) left[li.dataset.l][3]();
      if (li.dataset.r) right[li.dataset.r][2]();
      if (li.dataset.s) window.open(profile.socials[li.dataset.s].url, '_blank', 'noopener');
      toggleStart(false);
    }
    if (off) { toggleStart(false); const k = off.dataset.off; k === 'room' ? goRoom() : shutdown(); }
  });
  $('#startbtn').onclick = (e) => { e.stopPropagation(); toggleStart(); };
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('#startmenu,#startbtn')) toggleStart(false); });
}
function toggleStart(force) {
  const m = $('#startmenu'), open = force ?? !m.classList.contains('open');
  m.classList.toggle('open', open); $('#startbtn').classList.toggle('on', open);
  if (open) sound('click');
}

// ── Clock / tray ─────────────────────────────────────────────
function clock() {
  const t = $('#clock');
  const tick = () => { const d = new Date(); t.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); t.title = d.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }); };
  tick(); setInterval(tick, 10000);
  // time-of-day tint on the wallpaper
  const h = new Date().getHours();
  document.body.dataset.tod = h >= 6 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'sunset' : 'night';
  $('#tray-room').onclick = goRoom;
  $('#tray-mail').onclick = A.openContact;
  $('#tray-ig').onclick = () => window.open(profile.socials[0].url, '_blank', 'noopener');
}

function balloon() {
  const b = $('#balloon');
  b.innerHTML = `<button class="bx" aria-label="Close">×</button><b>Welcome to Fluxxy XP 👋</b><p>${matchMedia('(pointer: coarse)').matches || innerWidth <= 700 ? 'Tap' : 'Double-click'} <u>My Works</u> to watch the edits, or <u>About Me</u> to say hi.</p>`;
  b.classList.add('show');
  b.onclick = (e) => { b.classList.remove('show'); if (!e.target.closest('.bx')) A.openWorks(); };
  setTimeout(() => b.classList.remove('show'), innerWidth <= 700 ? 5000 : 9000);
}

// ── Boot / shut down ── ────────────────────────────────────
function boot() {
  const s = $('#boot'); s.hidden = false;
  setTimeout(() => { if (s.hidden) return; s.hidden = true; desktop(); }, 2600);
}
function desktop(skipSound) {
  $('#desktop').hidden = false;
  if (!skipSound) sound('startup');
  setTimeout(balloon, 1200);
  const open = params.get('open');
  if (open) A.runCommand(open);
}
const inRoom = window.parent !== window;
function goRoom() { if (inRoom) window.parent.postMessage({ type: 'fluxxy:room' }, location.origin); else location.href = './'; }
if (inRoom) addEventListener('fluxxy-wins', (e) => window.parent.postMessage({ type: 'fluxxy:wins', n: e.detail }, location.origin));
addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.type === 'fluxxy:back') goBack(); });
// the room page can ask the desktop to open a window
addEventListener('message', (e) => { if (e.origin === location.origin && e.data?.type === 'fluxxy:open') { if ($('#desktop').hidden) { ['#boot', '#shutdown'].forEach((s) => { $(s).hidden = true; }); desktop(true); } A.runCommand(e.data.cmd); } });

function shutdown() {
  sound('logoff'); closeAll();
  const s = $('#shutdown'); s.hidden = false; $('#desktop').hidden = true;
  s.onclick = () => { s.hidden = true; boot(); };
}

// ── Init ─────────────────────────────────────────────────────
function init() {
  document.querySelectorAll('[data-name]').forEach((e) => { e.textContent = profile.name; });
  document.querySelectorAll('[data-avatar]').forEach((e) => { e.src = profile.avatar; });
  buildDesktop(); buildStart(); clock();
  // keyboard: Esc closes start, ctrl+r = run
  addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleStart(false); if (e.key === 'r' && (e.metaKey || e.ctrlKey) && e.shiftKey) { e.preventDefault(); A.openRun(); } });
  if (params.has('desktop') || params.has('open') || sessionStorage.getItem('fluxxy-booted')) desktop(true);
  else boot();
  sessionStorage.setItem('fluxxy-booted', '1');
}
init();
