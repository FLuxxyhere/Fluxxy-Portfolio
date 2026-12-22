// Tiny window manager: open / focus / drag / resize / minimise / maximise / close.
import { sound } from './sound.js';

const layer = () => document.getElementById('windows');
const tasks = () => document.getElementById('tasks');
const isMobile = () => window.matchMedia('(max-width: 700px), (max-height: 480px)').matches;

// tells the page how many things the phone's back button can close
export const changed = () => dispatchEvent(new CustomEvent('fluxxy-wins', { detail: [...wins.values()].reduce((n, w) => n + (w.el.classList.contains('minimised') ? 0 : 1 + (w.el._deep ? 1 : 0)), 0) }));
const topWin = () => [...wins.entries()].filter(([, o]) => !o.el.classList.contains('minimised')).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex)[0];
export function goBack() { const t = topWin(); if (t) t[1].el._deep ? t[1].el._up() : closeWindow(t[0]); }

let z = 10;
let cascade = 0;
const wins = new Map(); // id -> { el, task, onClose }

export function openWindow({ id, title, icon, width = 640, height = 460, content, onClose, onResize, resizable = true, className = '' }) {
  if (wins.has(id)) { const w = wins.get(id); restore(id); focus(id); return w.el; }

  const el = document.createElement('section');
  el.className = `win ${className}`;
  el.dataset.id = id;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', title);
  el.innerHTML = `
    <header class="titlebar">
      <span class="ticon">${icon || ''}</span>
      <span class="ttext">${title}</span>
      <div class="tbtns">
        <button class="tb min" aria-label="Minimise"><i></i></button>
        <button class="tb max" aria-label="Maximise"><i></i></button>
        <button class="tb close" aria-label="Close"><i></i></button>
      </div>
    </header>
    <div class="wbody"></div>
    ${resizable ? '<div class="grip"></div>' : ''}`;

  const body = el.querySelector('.wbody');
  if (typeof content === 'string') body.innerHTML = content; else if (content) body.appendChild(content);

  // size + position
  const W = innerWidth, H = innerHeight - 40;
  const w = Math.min(width, W - 20), h = Math.min(height, H - 20);
  const off = (cascade++ % 6) * 26;
  el.style.width = w + 'px';
  el.style.height = h + 'px';
  el.style.left = Math.max(6, (W - w) / 2 - 60 + off) + 'px';
  el.style.top = Math.max(6, (H - h) / 2 - 40 + off) + 'px';
  if (isMobile()) el.classList.add('maxed');

  layer().appendChild(el);

  // taskbar button
  const task = document.createElement('button');
  task.className = 'task';
  task.innerHTML = `<span class="ticon">${icon || ''}</span><span>${title}</span>`;
  task.onclick = () => {
    if (el.classList.contains('minimised')) { restore(id); focus(id); }
    else if (el.classList.contains('focused')) minimise(id);
    else focus(id);
  };
  tasks().appendChild(task);

  wins.set(id, { el, task, onClose, onResize });

  el.addEventListener('pointerdown', () => focus(id));
  el.querySelector('.close').onclick = (e) => { e.stopPropagation(); closeWindow(id); };
  el.querySelector('.min').onclick = (e) => { e.stopPropagation(); minimise(id); };
  el.querySelector('.max').onclick = (e) => { e.stopPropagation(); toggleMax(id); };
  el.querySelector('.titlebar').addEventListener('dblclick', (e) => { if (!e.target.closest('.tbtns')) toggleMax(id); });

  dragify(el, el.querySelector('.titlebar'));
  if (resizable) resizify(el, el.querySelector('.grip'), () => onResize && onResize());

  el.classList.add('opening');
  setTimeout(() => el.classList.remove('opening'), 220);
  sound('open');
  focus(id);
  return el;
}

export function focus(id) {
  const w = wins.get(id); if (!w) return;
  for (const [, o] of wins) { o.el.classList.remove('focused'); o.task.classList.remove('active'); }
  w.el.style.zIndex = ++z;
  w.el.classList.add('focused');
  w.task.classList.add('active');
  tasks().scrollLeft = w.task.offsetLeft - tasks().offsetLeft - 60;   // phones: keep the open one in sight
  changed();
}

export function closeWindow(id) {
  const w = wins.get(id); if (!w) return;
  w.onClose && w.onClose();
  w.el.classList.add('closing');
  sound('close');
  setTimeout(() => { w.el.remove(); }, 140);
  w.task.remove();
  wins.delete(id);
  const top = topWin();
  if (top) focus(top[0]);
  changed();
}

export function minimise(id) {
  const w = wins.get(id); if (!w) return;
  w.el.classList.add('minimised'); w.el.classList.remove('focused'); w.task.classList.remove('active');
  const top = topWin(); if (top) focus(top[0]); else changed();
}
function restore(id) { const w = wins.get(id); if (w) w.el.classList.remove('minimised'); }
function toggleMax(id) {
  const w = wins.get(id); if (!w || isMobile()) return;
  w.el.classList.toggle('maxed');
  setTimeout(() => w.onResize && w.onResize(), 50);
}
export const isOpen = (id) => wins.has(id);
// If the window is already open, bring it back and return its element; else null.
export function existing(id) { if (!wins.has(id)) return null; restore(id); focus(id); return wins.get(id).el; }
export const closeAll = () => [...wins.keys()].forEach(closeWindow);

function dragify(el, handle) {
  handle.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.tbtns') || el.classList.contains('maxed')) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    document.body.classList.add('dragging');
    const move = (ev) => {
      el.style.left = Math.min(innerWidth - 80, Math.max(-el.offsetWidth + 80, ox + ev.clientX - sx)) + 'px';
      el.style.top = Math.min(innerHeight - 80, Math.max(0, oy + ev.clientY - sy)) + 'px';
    };
    const up = () => { document.body.classList.remove('dragging'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
}
function resizify(el, grip, cb) {
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    const sx = e.clientX, sy = e.clientY, ow = el.offsetWidth, oh = el.offsetHeight;
    document.body.classList.add('dragging');
    const move = (ev) => {
      el.style.width = Math.max(280, ow + ev.clientX - sx) + 'px';
      el.style.height = Math.max(180, oh + ev.clientY - sy) + 'px';
      cb();
    };
    const up = () => { document.body.classList.remove('dragging'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
}
