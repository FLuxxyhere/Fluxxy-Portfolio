// Fluxxy's room. The picture is a Blender (Cycles) render, delivered as four separate light layers
// (window, lamp, neon, small lights) that this page adds together live, so every light really switches.
// Clicking the computer plays a rendered push-in, then os.html runs on the monitor glass.
import { categories, spotifyPlaylist } from './data.js';
import { sound, isMuted, setMuted } from './sound.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
// personal link: ?hi=Company puts a greeting on the sticky note
const HI = (params.get('hi') || '').replace(/[^\p{L}\p{N} &.'-]/gu, '').slice(0, 18);
const DIR = './';
const GROUPS = ['sun', 'lamp', 'neon', 'glow'];
const ASPECT = 2; // every render is 2:1
const phone = matchMedia('(max-width: 700px) and (orientation: portrait)');
const touchy = matchMedia('(pointer: coarse)').matches || innerWidth <= 700;
let VW = innerWidth, VH = innerHeight, VT = 0; // the picture's own box; on phones it sits between the name bar and the dock
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── WebGL ────────────────────────────────────────────────────
const canvas = $('#scene');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) location.replace('os.html');
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D s0,s1,s2,s3,film,depth,ids,scr,ink;
uniform vec3 g0,g1,g2,g3; uniform vec4 view; uniform vec2 mouse,res; uniform float uFilm,par,hover,hoverAmt,time,scrOn,beat; uniform mat3 hs,hn;
vec3 dec(vec3 c){ return c*c*c*8.; }
vec3 filmAt(vec2 u,vec2 q){ return dec(texture(film,(clamp(u,vec2(.001),vec2(.999))+q)*.5).rgb); }
float isId(vec2 u,float id){ return step(abs(texture(ids,u).r*255./8.-id),.4); }
float idLin(vec2 u,float id){ vec2 r=vec2(1440.,720.),p=u*r-.5,f=fract(p),b=(floor(p)+.5)/r,e=1./r; return mix(mix(isId(b,id),isId(b+vec2(e.x,0),id),f.x),mix(isId(b+vec2(0,e.y),id),isId(b+e,id),f.x),f.y); }
float idSoft(vec2 u,float id,float r){ float s=0.; for(int i=0;i<8;i++){ float a=float(i)*.7854+.3; s+=idLin(u+vec2(cos(a),sin(a))*r/vec2(1440.,720.),id); } return smoothstep(.12,.88,(s+idLin(u,id)*2.)/10.); }
vec3 agx(vec3 c){
  c=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*c;
  c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);
  vec3 x=c,x2=x*x,x4=x2*x2; c=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232;
  float l=dot(c,vec3(.2126,.7152,.0722)); c=pow(max(c,0.),vec3(1.22)); c=l+(c-l)*1.22;
  return mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*c; }
float rnd(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 base=view.xy+(v-.5)*view.zw, u=base;
  if(par>.001) for(int i=0;i<4;i++) u=base+mouse*par*(texture(depth,u).r-.35);
  vec3 a=dec(texture(s0,u).rgb),b=dec(texture(s1,u).rgb),c=dec(texture(s2,u).rgb),d=dec(texture(s3,u).rgb);
  if(uFilm>.001){ a=mix(a,filmAt(u,vec2(0,0)),uFilm); b=mix(b,filmAt(u,vec2(1,0)),uFilm); c=mix(c,filmAt(u,vec2(0,1)),uFilm); d=mix(d,filmAt(u,vec2(1,1)),uFilm); }
  if(uFilm<.5&&par>.001){ d*=1.+.35*sin(time*1.7+u.x*140.)*isId(u,19.); d*=1.+beat*isId(u,3.); }
  vec3 col=a*g0+b*g1+c*g2+d*g3;
  vec3 n=hn*vec3(u,1.); vec2 q=n.xy/n.z; if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.) col*=mix(vec3(1.),vec3(.05,.055,.08),texture(ink,q).r);
  if(hoverAmt>.001){ float in1=idSoft(u,hover,.9),ou=idSoft(u,hover,2.1); col=col*(1.+in1*.45*hoverAmt)+vec3(1.,.72,.42)*in1*.012*hoverAmt; col+=vec3(1.,.70,.38)*(1.-in1)*ou*1.5*hoverAmt; }
  vec3 h=hs*vec3(u,1.); vec2 s=h.xy/h.z; vec2 e=abs(s-.5)-.5+.035; float m=1.-smoothstep(-.004,.004,length(max(e,0.))-.035);
  vec3 outc=agx(col); outc=clamp(outc,0.,1.);
  if(scrOn>.001&&m>0.){ vec3 t=texture(scr,s).rgb; outc=mix(outc,min(outc*.6+t,1.),m*scrOn); }
  float vg=smoothstep(1.35,.35,length((v-.5)*vec2(1.25,1.1))); outc*=mix(.72,1.,vg);
  outc+=(rnd(gl_FragCoord.xy+fract(time)*91.)-.5)*.016;
  o=vec4(outc,1.); }`;
function sh(t, src) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
const prog = gl.createProgram();
gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(gl.getAttribLocation(prog, 'p')); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
const U = new Proxy({}, { get: (o, k) => (k in o ? o[k] : (o[k] = gl.getUniformLocation(prog, k))) });
gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
function newTex(src, nearest) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, nearest ? gl.NEAREST : gl.LINEAR);
  if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  return t;
}
const UNITS = ['s0', 's1', 's2', 's3', 'film', 'depth', 'ids', 'scr', 'ink'];
UNITS.forEach((n, i) => gl.uniform1i(U[n], i));
function use(name, t) { gl.activeTexture(gl.TEXTURE0 + UNITS.indexOf(name)); gl.bindTexture(gl.TEXTURE_2D, t); }
function upload(name, t, src) { use(name, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load ' + src)); i.src = src; });

// ── Homography: picture quad → 0..1 square ───────────────────
function quadToUnit(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const D = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / D, h = (dx1 * dy3 - dx3 * dy1) / D;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  // inverse (adjugate), column-major for GL
  return new Float32Array([e - f * h, f * g - d, d * h - e * g, c * h - b, a - c * g, b * g - a * h, b * f - c * e, c * d - a * f, a * e - b * d]);
}

// ── Live textures: the computer screen and the sticky note ───
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const scrC = mk(1024, 768), inkC = mk(512, 512);
let logo = null, scrTex, inkTex;
function drawScreen(blink) {
  const g = scrC.getContext('2d'), w = 1024, h = 768;
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#5a86e6'); bg.addColorStop(1, '#2a4fae'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#00309c'; g.fillRect(0, 0, w, 96); g.fillRect(0, h - 96, w, 96); g.fillStyle = '#ff9a3c'; g.fillRect(0, h - 98, w, 3); g.fillStyle = '#ffffff88'; g.fillRect(0, 96, w, 2);
  const lw = 620, lh = lw * logo.height / logo.width; g.drawImage(logo, (w - lw) / 2 + 10, 225, lw, lh);
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '36px Tahoma, sans-serif'; g.fillText('Video Editor / Videographer', w / 2, 500);
  if (blink) { g.font = 'bold 38px Tahoma, sans-serif'; g.fillStyle = '#ffe08a'; g.fillText(touchy ? '▶  tap to start' : '▶  click to start', w / 2, 585); }
  g.fillStyle = '#0000001c'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
}
function drawInk() {
  const g = inkC.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; g.textAlign = 'center';
  const f = (s) => `600 ${s}px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive`;
  const lines = HI ? ['hi', HI + '!', 'hire me :)'] : ['hire me', ':)'];
  lines.forEach((l, i) => { let s = HI ? 100 : 116; g.font = f(s); while (g.measureText(l).width > 440 && s > 30) g.font = f(--s); g.fillText(l, 256, (HI ? 150 : 230) + i * 132); });
}

// ── State ────────────────────────────────────────────────────
const LABEL = {
  monitor: 'Boot Fluxxy XP', lamp: 'Desk lamp', speaker: 'Boombox: play my playlist', headphones: 'Headphones: listen in', phone: 'Phone: contact me', resume: 'My résumé',
  camera: 'My camera: cinematic work', clapper: 'Clapperboard', drives: 'Hard drives', mug: 'Coffee', keyboard: 'Keyboard', mouse: 'Mouse', window: 'Window: day / night', neon: 'Neon sign: change colour',
  plant: 'Plant', books: 'Bookshelf', note: 'Sticky note', checker: 'Colour checker', fairy: 'Fairy lights', pens: 'Pens',
};
categories.forEach((c) => { LABEL['poster-' + c.id] = `${c.title}: preview`; });
const NEON = [[1.25, 0.30, 0.78], [0.25, 0.85, 1.35], [1.35, 0.55, 0.14], [0.32, 1.2, 0.42], [0.95, 0.95, 0.95]];
const light = { sun: [1.15, 1.15, 1.15], lamp: 1, neon: [...NEON[0]], glow: 1 };   // what is shown (eased)
const want = { sun: [1.15, 1.15, 1.15], lamp: 1, neon: NEON[0], glow: 1 };          // where it is heading
let IDS = [], quads = [], maskPx = null, stills = {}, filmTex, FR = 40;
let stage = 'room', busy = false, paused = false;          // room | moving | desk
let filmMix = 0, k = 0, par = calm ? 0 : 1, pan = 0;
let mx = 0, my = 0, smx = 0, smy = 0, hovered = '', hoverAmt = 0, hoverId = 0, radioBeat = 0;
const isIdle = () => stage === 'room' && !busy;

// ── Framing: which part of the 2:1 picture fills the window ──
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function frameView(t) {
  const va = VW / VH, cover = Math.min(1, ASPECT / va);
  const hA = cover * 0.965;
  const s = quads.at(-1).screen, gw = s[1][0] - s[0][0], gh = s[2][1] - s[1][1];
  const hB = Math.min(cover, Math.max(gh / 0.86, (gw / 0.94) * ASPECT / va));
  const h = hA + (hB - hA) * t, w = h * va / ASPECT;
  const cxA = 0.5 + pan, cxB = (s[0][0] + s[1][0]) / 2, cyB = (s[0][1] + s[2][1]) / 2;
  return [clamp(cxA + (cxB - cxA) * t, w / 2, 1 - w / 2), clamp(0.5 + (cyB - 0.5) * t, h / 2, 1 - h / 2), w, h];
}
const toPic = (x, y) => { const f = frameView(k); return [f[0] + (x / VW - 0.5) * f[2], f[1] + ((y - VT) / VH - 0.5) * f[3]]; };

// ── UI: tooltip, toast, counter ──────────────────────────────
const tip = $('#tip'), toastEl = $('#toast'), secretsEl = $('#secrets'), found = new Set();
let toastT;
function toast(html) { toastEl.innerHTML = html; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 3800); }
function updateSecrets() { secretsEl.querySelector('b').textContent = found.size; secretsEl.querySelector('span').textContent = Object.keys(LABEL).length; }
function discover(id) {
  if (found.has(id)) return; found.add(id); updateSecrets();
  secretsEl.classList.remove('pop'); void secretsEl.offsetWidth; secretsEl.classList.add('pop');
  if (found.size === Object.keys(LABEL).length) setTimeout(() => toast('🏆 You found <b>everything</b> in the room. Now hire me: workwithfluxxy@gmail.com'), 1600);
}

// ── Picking ──────────────────────────────────────────────────
function pick(x, y, finger) {
  const [u, v] = toPic(x, y), W = maskPx.width, H = maskPx.height;
  const near = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]];
  if (finger) for (const r of [10, 17]) for (let a = 0; a < 8; a++) near.push([Math.round(Math.cos(a * 0.785) * r), Math.round(Math.sin(a * 0.785) * r)]);
  for (const [dx, dy] of near) { // forgiving on thin things
    const i = (clamp(Math.round(v * H) + dy, 0, H - 1) * W + clamp(Math.round(u * W) + dx, 0, W - 1)) * 4;
    const id = IDS[Math.round(maskPx.data[i] / 8)]; if (id) return id;
  }
  return '';
}
function setHover(id, x, y) {
  if (id !== hovered) { hovered = id; if (id) hoverId = IDS.indexOf(id); document.body.classList.toggle('hovering', !!id); }
  if (id && x != null) { tip.textContent = LABEL[id]; tip.style.left = Math.min(x, innerWidth - 210) + 'px'; tip.style.top = y + 'px'; }
  tip.classList.toggle('show', !!id && x != null);
}
let down = null, glide = 0, tour = null; // glide = the swipe keeps rolling after the finger lifts
const panLim = () => Math.max(0, (1 - frameView(0)[2]) / 2);
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; setHover(isIdle() ? pick(e.clientX, e.clientY) : '', e.clientX, e.clientY); }
  else if (down && isIdle()) {
    const f = frameView(0), was = pan; pan = clamp(down.pan - (e.clientX - down.x) / VW * f[2], -panLim(), panLim());
    const dt = Math.max(1, e.timeStamp - down.t); down.t = e.timeStamp; down.v = (down.v || 0) * 0.6 + (pan - was) / dt * 1000 * 0.4;
    if (Math.abs(e.clientX - down.x) > 60) $('#hint').classList.add('gone');
  }
});
canvas.addEventListener('pointerleave', () => setHover(''));
canvas.addEventListener('pointerdown', (e) => { tour = null; glide = 0; down = { x: e.clientX, y: e.clientY, pan, t: e.timeStamp }; if (e.pointerType !== 'mouse') try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } });
canvas.addEventListener('pointercancel', () => { down = null; });
canvas.addEventListener('pointerup', (e) => {
  const d = down; down = null; if (d && e.pointerType !== 'mouse' && e.timeStamp - d.t < 60) glide = d.v || 0;
  if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 9 || !isIdle()) return;
  glide = 0; const id = pick(e.clientX, e.clientY, e.pointerType !== 'mouse'); if (!id) return;
  if (e.pointerType !== 'mouse') { setHover(id); setTimeout(() => setHover(''), 500); }
  act(id);
});

const LINES = {
  clapper: 'Scene 4, take 47. <b>Action!</b>', drives: 'Terabytes of raw footage. <b>None of it</b> labelled properly.', mug: 'Cup #4. Fuel for <b>3am render queues</b>.', keyboard: '<b>Cut. Cut. Cut.</b> Muscle memory from 4+ years of edits.',
  mouse: 'Click. Drag. Ripple delete. Repeat.', plant: 'This plant has watched more renders than anyone alive. 🌿', books: 'Edit, color, sound, story, cut, light, motion. <b>The whole job.</b>', checker: 'Skin tones first. <b>Always.</b>', pens: 'For storyboards. And for chewing during exports.',
};
let neonIdx = 0, night = false;
function act(id) {
  discover(id); $('#hint').classList.add('gone');
  if (id.startsWith('poster-')) return openPoster(categories.find((c) => 'poster-' + c.id === id));
  switch (id) {
    case 'monitor': return bootDesk();
    case 'resume': return bootDesk('resume');
    case 'phone': return bootDesk('contact');
    case 'camera': return bootDesk('cine');
    case 'speaker': case 'headphones': return toggleRadio(id);
    case 'lamp': want.lamp = want.lamp ? 0 : 1; sound('click'); return toast(want.lamp ? 'Lamp on. Back to the timeline.' : 'Lamp off. <b>Moody grade unlocked.</b>');
    case 'fairy': want.glow = want.glow > 0.5 ? 0.12 : 1; sound('click'); return toast(want.glow > 0.5 ? 'Fairy lights on.' : 'Fairy lights off.');
    case 'neon': neonIdx = (neonIdx + 1) % NEON.length; want.neon = NEON[neonIdx]; sound('click'); return toast('New grade. <b>From lens to timeline</b>, I got it covered.');
    case 'window': night = !night; want.sun = night ? [0.075, 0.11, 0.24] : [1.15, 1.15, 1.15]; sound('click'); return toast(night ? 'Night shift. <b>The best edits happen after midnight.</b>' : 'Golden hour. <b>Best light to shoot in.</b>');
    case 'note': return toast(HI ? `Hi <b>${HI}</b> 👋 I’m Fluxxy. Thanks for stopping by. Boot the computer to see the work.` : 'Hi, I’m <b>Fluxxy</b>. Video editor with 4+ years of cuts, and a year behind the lens.');
    default: if (id === 'clapper') sound('click'); return toast(LINES[id]);
  }
}

// ── The push-in film ─────────────────────────────────────────
const films = {};
function getFilm(dir) {
  if (films[dir]) return films[dir];
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = `${DIR}push-${dir}.mp4`;
  return (films[dir] = v);
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = (v, ev, ms) => Promise.race([new Promise((r) => v.addEventListener(ev, r, { once: true })), wait(ms)]);
let playing = null;
async function runFilm(dir) {
  const v = getFilm(dir), end = dir === 'in' ? 1 : 0; let ok = !calm;
  if (ok) {
    if (v.readyState < 3) await until(v, 'canplay', 6000);
    try { v.currentTime = 0; await v.play(); } catch { ok = false; }
  }
  if (ok && v.readyState >= 2) {
    playing = { v, dir, mt: 0, fresh: false }; const mine = playing;
    const onFrame = (_, m) => { mine.mt = m.mediaTime; mine.fresh = true; if (playing === mine) v.requestVideoFrameCallback(onFrame); };
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(onFrame); else mine.poll = true;
    await until(v, 'ended', 4000); v.pause(); await wait(40); playing = null; k = end; setStills(end ? 'b' : 'a');
    const t0 = performance.now(); while (performance.now() - t0 < 180) { filmMix = 1 - (performance.now() - t0) / 180; await new Promise(requestAnimationFrame); }
  } else { canvas.style.opacity = 0; await wait(250); k = end; setStills(end ? 'b' : 'a'); canvas.style.opacity = 1; }
  playing = null; filmMix = 0;
}
function setStills(n) { stills[n]?.forEach((t, i) => use('s' + i, t)); }
const loadSet = (n) => Promise.all(GROUPS.map((g) => loadImg(`${DIR}${n}-${g}.webp`))).then((im) => { stills[n] = im.map((i) => newTex(i)); bindAll(); });
function bindAll() { setStills(k > 0.5 && stills.b ? 'b' : 'a'); use('film', filmTex); use('depth', T.depth); use('ids', T.ids); use('scr', scrTex); use('ink', inkTex); }
const T = {};

// ── The desktop, running on the glass ────────────────────────
const os = $('#os'), glass = $('#glass'), frame = os.querySelector('iframe');
let osReady = false, deskFull = false;
frame.addEventListener('load', () => { if (frame.getAttribute('src')) osReady = true; });
const send = (cmd) => frame.contentWindow?.postMessage({ type: 'fluxxy:open', cmd }, location.origin);
function placeGlass() {
  const f = frameView(1), q = quads.at(-1).screen, X = (u) => ((u - f[0]) / f[2] + 0.5) * VW, Y = (v) => ((v - f[1]) / f[3] + 0.5) * VH + VT;
  const x = X(q[0][0]), y = Y(q[0][1]), w = X(q[1][0]) - x, h = Y(q[2][1]) - y;
  const full = innerWidth / innerHeight < 1.1 || w < 520;                       // phones: use the whole screen
  os.classList.toggle('full', full); deskFull = full;
  Object.assign(glass.style, full ? { left: '', top: '', width: '', height: '' } : { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  const s = full ? 1 : Math.min(1, w / 960);                                    // keep the desktop roomy on small laptops
  Object.assign(frame.style, { width: 100 / s + '%', height: 100 / s + '%', transform: `scale(${s})` });
}
async function bootDesk(cmd = null) {
  if (stage === 'desk') { if (cmd) send(cmd); return; }
  if (busy) return;
  busy = true; stage = 'moving'; glide = 0; tour = null; deskOpen = true; sync(); setHover(''); $('#hint').classList.add('gone'); sound('open');
  const ready = stills.b ? null : loadSet('b');
  if (!frame.getAttribute('src')) frame.src = 'os.html' + (new URL(import.meta.url).search || '?v=0') + (cmd ? `&desktop&open=${cmd}` : ''); else if (cmd && osReady) send(cmd);
  getFilm('out');
  while (Math.hypot(smx, smy) * par > 0.02) { mx = my = 0; await new Promise(requestAnimationFrame); }
  if (ready) await ready;
  await runFilm('in');
  placeGlass(); os.hidden = false; void os.offsetWidth; os.classList.add('on'); document.body.classList.add('at-desk');
  stage = 'desk'; busy = false; sync(); setTimeout(() => frame.focus(), 400);
}
async function leaveDesk() {
  if (stage !== 'desk') return;
  stage = 'moving'; busy = true; deskOpen = false; sync(); os.classList.remove('on'); document.body.classList.remove('at-desk'); await wait(260); os.hidden = true;
  await runFilm('out'); stage = 'room'; busy = false; mx = my = 0;
}
$('#leave').onclick = leaveDesk;
addEventListener('message', (e) => {
  if (e.origin !== location.origin) return;
  if (e.data?.type === 'fluxxy:room') leaveDesk();
  if (e.data?.type === 'fluxxy:wins') { wins = e.data.n; sync(); }
});

// ── Phone back button: closes the top window, then the desktop, and only then leaves the site ──
let deskOpen = false, wins = 0, depth = 0, skip = 0, syncT;
function sync() {
  if (!touchy) return;
  clearTimeout(syncT);
  syncT = setTimeout(() => {
    if (skip) return sync();
    const n = deskOpen ? 1 + wins : lb.hidden ? 0 : 1;
    if (n < depth) { skip = 1; history.go(n - depth); depth = n; } else while (depth < n) history.pushState({ d: ++depth }, '');
  }, 40);
}
addEventListener('popstate', (e) => {
  const n = e.state?.d || 0;
  if (skip) { if (n > depth) history.back(); else skip = 0; return; }   // video players can leave extra steps behind: walk past them
  const back = n <= depth; depth = n;
  if (back) { if (!lb.hidden) closePoster(); else if (deskOpen && wins) frame.contentWindow.postMessage({ type: 'fluxxy:back' }, location.origin); else leaveDesk(); }
  sync();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && stage === 'desk' && lb.hidden) leaveDesk(); });

// ── Hurry panel + sound ──────────────────────────────────────
$('#hurry .hurry-tab').onclick = () => $('#hurry').classList.toggle('open');
$('#hurry').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { $('#hurry').classList.remove('open'); bootDesk(b.dataset.go || null); } });
const sbtn = $('#sound');
const dsnd = $('#docksound');
const paintSound = () => { sbtn.textContent = dsnd.firstElementChild.textContent = isMuted() ? '🔇' : '🔊'; };
$('#dock').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b && isIdle()) bootDesk(b.dataset.go || null); });
sbtn.onclick = dsnd.onclick = () => { setMuted(!isMuted()); paintSound(); }; paintSound();

// ── Radio: Spotify playlist in the room ─────────────────────
const radio = $('#radio');
const plId = (spotifyPlaylist.match(/playlist\/([A-Za-z0-9]+)/) || [])[1];
let spController = null, radioOn = false, spApiAsked = false;
function loadSpotify() {
  if (spApiAsked || !plId) return; spApiAsked = true;
  const slot = document.createElement('div'); $('#spotify-slot').appendChild(slot);
  window.onSpotifyIframeApiReady = (API) => {
    API.createController(slot, { uri: `spotify:playlist:${plId}`, width: '100%', height: 152, theme: 'dark' }, (c) => {
      spController = c; if (radioOn) setTimeout(() => c.play(), 300);
    });
  };
  const sc = document.createElement('script'); sc.src = 'https://open.spotify.com/embed/iframe-api/v1'; sc.async = true;
  sc.onerror = () => { $('#spotify-slot').innerHTML = `<iframe src="https://open.spotify.com/embed/playlist/${plId}?theme=0" allow="autoplay; encrypted-media; clipboard-write"></iframe>`; };
  document.head.appendChild(sc);
}
function toggleRadio(from) {
  if (!plId) return toast('Playlist coming soon.');
  radioOn = radio.hidden;
  radio.hidden = !radioOn;
  if (radioOn) {
    loadSpotify(); spController?.play?.();
    toast(from === 'headphones' ? '🎧 Headphones on. <b>What I cut to.</b>' : '📻 Fluxxy FM is on air. <b>Top Songs 2026.</b>');
  } else { spController?.pause?.(); }
}
radio.querySelector('.rx').onclick = () => { radioOn = false; radio.hidden = true; spController?.pause?.(); };

// ── Poster preview lightbox ──────────────────────────────────
const lb = $('#lightbox');
function openPoster(cat) {
  lb.querySelector('.lb-poster img').src = `poster-${cat.id}.webp`;
  lb.querySelector('h2').textContent = cat.title;
  lb.querySelector('.lb-blurb').textContent = cat.blurb;
  const thumbs = lb.querySelector('.lb-thumbs');
  const play = (i) => {
    const v = cat.videos[i];
    lb.querySelector('.lb-player').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.yt}?autoplay=1&mute=1&rel=0" title="${v.title.replace(/"/g, '')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    lb.querySelector('.lb-yt').href = `https://www.youtube.com/watch?v=${v.yt}`;
    thumbs.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', i === j));
  };
  thumbs.innerHTML = cat.videos.map((v) => `<button><img src="https://i.ytimg.com/vi/${v.yt}/mqdefault.jpg" alt=""><span></span></button>`).join('');
  thumbs.querySelectorAll('span').forEach((sp, i) => { sp.textContent = cat.videos[i].title; });
  thumbs.querySelectorAll('button').forEach((b, i) => { b.onclick = () => play(i); });
  lb.querySelector('.lb-desk').onclick = () => { closePoster(); bootDesk(cat.id); };
  lb.querySelector('.lb-player').innerHTML = ''; setTimeout(() => { if (!lb.hidden) play(0); }, 150);   // after the back-button step is saved
  lb.hidden = false; lb.firstElementChild.scrollTop = 0; busy = true; glide = 0; setHover(''); sync();
}
function closePoster() { lb.hidden = true; lb.querySelector('.lb-player').innerHTML = ''; busy = false; sync(); }
lb.querySelector('.lb-x').onclick = closePoster;
lb.addEventListener('click', (e) => { if (e.target === lb) closePoster(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) closePoster(); });

// ── Loop ─────────────────────────────────────────────────────
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2); const r = canvas.getBoundingClientRect(); VW = r.width || innerWidth; VH = r.height || innerHeight; VT = r.top;
  canvas.width = Math.round(VW * d); canvas.height = Math.round(VH * d); pan = clamp(pan, -panLim(), panLim());
  gl.viewport(0, 0, canvas.width, canvas.height); if (stage === 'desk') placeGlass();
}
addEventListener('resize', resize);
const lerpQuad = (a, b, t) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * t, p[1] + (b[i][1] - p[1]) * t]);
const track = $('#pantrack b'); let panWas = null;
let last = performance.now(), blinkWas = null;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
  if (stage === 'desk' && deskFull) return;      // the desktop covers the room: let the phone rest
  if (tour !== null && isIdle()) { tour += dt; const p = clamp(tour / 3.4, 0, 1); pan = Math.sin(p * Math.PI * 2) * Math.min(0.07, panLim()) * (1 - p * 0.4); if (p === 1) { tour = null; pan = 0; } }
  else if (Math.abs(glide) > 0.004) { pan = clamp(pan + glide * dt, -panLim(), panLim()); glide *= Math.exp(-dt * 3.6); }
  if (phone.matches && pan !== panWas) { panWas = pan; const w = frameView(0)[2]; track.style.width = w * 100 + '%'; track.style.left = (0.5 + pan - w / 2) * 100 + '%'; }
  const e = 1 - Math.exp(-dt * 9), es = 1 - Math.exp(-dt * 4.5);
  for (const i of [0, 1, 2]) { light.sun[i] += (want.sun[i] - light.sun[i]) * es; light.neon[i] += (want.neon[i] - light.neon[i]) * e; }
  light.lamp += (want.lamp - light.lamp) * (1 - Math.exp(-dt * 16)); light.glow += (want.glow - light.glow) * e;
  smx += (mx - smx) * es; smy += (my - smy) * es; hoverAmt += ((hovered ? 1 : 0) - hoverAmt) * e;
  if (playing && (playing.fresh || playing.poll) && playing.v.readyState >= 2) {
    const p = clamp((playing.poll ? playing.v.currentTime : playing.mt) / (FR / 30), 0, 1); k = playing.dir === 'in' ? p : 1 - p;
    playing.fresh = false; filmMix = 1; upload('film', filmTex, playing.v);
  }
  const blink = calm || Math.floor(t * 1.4) % 2 === 0;
  if (blink !== blinkWas && k < 0.9) { blinkWas = blink; drawScreen(blink); upload('scr', scrTex, scrC); }
  const fi = k * FR, i0 = Math.min(FR - 1, Math.floor(fi)), ft = fi - i0;
  gl.uniformMatrix3fv(U.hs, false, quadToUnit(lerpQuad(quads[i0].screen, quads[i0 + 1].screen, ft)));
  gl.uniformMatrix3fv(U.hn, false, quadToUnit(lerpQuad(quads[i0].note, quads[i0 + 1].note, ft)));
  const hum = calm ? 1 : 1 + Math.sin(t * 41) * 0.012 - (Math.sin(t * 0.73) > 0.995 && Math.random() < 0.5 ? 0.45 : 0);
  radioBeat = radioOn && !calm ? 0.5 + 0.5 * Math.sin(t * 11) : 0;
  gl.uniform3fv(U.g0, light.sun); gl.uniform3f(U.g1, light.lamp * 1.1, light.lamp * 1.1, light.lamp * 1.1); gl.uniform3f(U.g2, light.neon[0] * hum, light.neon[1] * hum, light.neon[2] * hum); gl.uniform3f(U.g3, light.glow, light.glow, light.glow);
  gl.uniform4fv(U.view, frameView(k)); gl.uniform2f(U.mouse, smx * 0.014, smy * 0.010); gl.uniform1f(U.par, k < 0.001 ? par : 0);
  gl.uniform1f(U.uFilm, filmMix); gl.uniform1f(U.hover, hoverId); gl.uniform1f(U.hoverAmt, k < 0.001 ? hoverAmt : 0); gl.uniform1f(U.time, calm ? 0 : t % 1000); gl.uniform1f(U.scrOn, os.classList.contains('on') ? 0 : 1); gl.uniform1f(U.beat, radioBeat);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ── Start ────────────────────────────────────────────────────
(async () => {
  const bar = $('#loader .lbar i'); let n = 0; const step = (p) => p.then((x) => { bar.style.width = (++n / 8) * 100 + '%'; return x; });
  try {
    const [meta, ids, depth, lg] = await Promise.all([step(fetch(DIR + 'room.json').then((r) => r.json())), step(loadImg(DIR + 'ids.png')), step(loadImg(DIR + 'depth.png')), step(loadImg('logo.png')), ...GROUPS.map((g, i) => step(loadImg(`${DIR}a-${g}.webp`)).then((im) => { (stills.a ||= [])[i] = newTex(im); }))]);
    IDS = meta.ids; quads = meta.quads; FR = meta.frames; logo = lg;
    const c = mk(ids.width, ids.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(ids, 0, 0); maskPx = g.getImageData(0, 0, c.width, c.height);
    T.ids = newTex(ids, true); T.depth = newTex(depth); filmTex = newTex();
    drawScreen(true); drawInk(); scrTex = newTex(scrC); inkTex = newTex(inkC);
  } catch (err) { console.error(err); $('#loader p').innerHTML = 'The room did not load. <a href="os.html" style="color:#ff9a5a">Open the desktop instead</a>'; return; }
  bindAll(); updateSecrets(); resize(); requestAnimationFrame(loop);
  if (touchy) $('#hint').innerHTML = 'Swipe to look around. <b>Tap anything.</b>';
  if (phone.matches && !calm && !params.has('desk')) setTimeout(() => { if (isIdle() && !down) tour = 0; }, 1000); // a slow look left and right shows there is more
  $('#loader').classList.add('done');
  if (params.has('desk')) bootDesk(); else setTimeout(() => { getFilm('in'); if (!stills.b) loadSet('b'); }, 600); // fetch the close-up quietly
})();
