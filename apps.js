import { openWindow, closeWindow, existing, changed } from './wm.js';
import { icons, img } from './icons.js';
import { profile, categories, notes, spotifyPlaylist } from './data.js';
import { sound } from './sound.js';
import { openMines, openSnake } from './games.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const allVideos = () => categories.flatMap((c) => c.videos.map((v) => ({ ...v, cat: c })));

// ── About ────────────────────────────────────────────────────
export function openAbout() {
  if (existing('about')) return;
  openWindow({
    id: 'about', title: 'About Me', icon: img(profile.avatar), width: 720, height: 520, className: 'app-about',
    content: `
      <div class="about">
        <aside class="about-side">
          <img class="about-photo" src="${profile.photo}" alt="Fluxxy">
          <div class="kv"><b>NAME</b><span>${profile.name}</span></div>
          <div class="kv"><b>ROLE</b><span>${profile.role}</span></div>
          <div class="kv"><b>MAIL</b><a href="mailto:${profile.email}">${profile.email}</a></div>
          <div class="about-socials">${profile.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" title="${s.label}">${icons[s.icon]}</a>`).join('')}</div>
        </aside>
        <div class="about-main">
          <h1>Hey, it's ${profile.name}!</h1>
          <p class="tag">${profile.tagline}</p>
          ${profile.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
          <div class="stats">${profile.stats.map((s) => `<div><strong>${s.n}</strong><span>${s.l}</span></div>`).join('')}</div>
          <h3>Toolkit</h3>
          <div class="chips">${profile.tools.map((t) => `<span class="chip">${t}</span>`).join('')}</div>
          <p class="motto">“${esc(profile.motto)}”</p>
          <div class="btnrow">
            <button class="xbtn" data-act="works">See my work</button>
            <button class="xbtn" data-act="contact">Contact me</button>
          </div>
        </div>
      </div>`,
  }).addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a === 'works') openWorks(); if (a === 'contact') openContact();
  });
}

// ── Résumé ───────────────────────────────────────────────────
export function openResume() {
  if (existing('resume')) return;
  openWindow({
    id: 'resume', title: 'Resume.doc – Fluxxy Viewer', icon: icons.resume, width: 640, height: 600,
    content: `
      <div class="toolbar"><button class="xbtn sm" onclick="window.print()">🖨 Print</button><a class="xbtn sm" href="mailto:${profile.email}?subject=Hiring%20Fluxxy">✉ Hire me</a></div>
      <div class="paper-wrap"><article class="paper">
        <header class="cv-head">
          <img src="${profile.avatar}" alt="">
          <div><h1>${profile.name}</h1><p>${profile.role}</p><p><a href="mailto:${profile.email}">${profile.email}</a></p></div>
        </header>
        <h2>Summary</h2>
        <p>${esc(profile.bio[0])} ${esc(profile.bio[1])}</p>
        <h2>Experience</h2>
        <div class="cv-item"><div><b>Freelance Video Editor</b><span>4+ years</span></div>
          <ul><li>Long-form YouTube: podcasts, fitness, storytelling and documentary channels</li><li>Short-form Reels, Shorts and TikTok built for retention</li><li>AI UGC ads and VSLs for apps and coaches</li><li>Fashion films, events, real estate and motion-graphics talking heads</li></ul></div>
        <div class="cv-item"><div><b>Videographer</b><span>1+ year</span></div>
          <ul><li>Shooting commercials, events, fashion and music videos, then cutting them end to end</li></ul></div>
        <h2>Services</h2>
        <div class="chips">${profile.services.map((s) => `<span class="chip">${s}</span>`).join('')}</div>
        <h2>Software</h2>
        <div class="chips">${profile.tools.map((s) => `<span class="chip">${s}</span>`).join('')}</div>
        <h2>Links</h2>
        <p>${profile.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join(' · ')}</p>
      </article></div>`,
  });
}

// ── Works explorer ───────────────────────────────────────────
export function openWorks(catId = null) {
  const ex = existing('works'); if (ex) { ex._nav(catId); return; }
  const el = openWindow({
    id: 'works', title: 'My Works', icon: icons.works, width: 860, height: 560, className: 'app-explorer',
    content: `
      <div class="exp-bar">
        <button class="xbtn sm back" disabled>◀ Back</button>
        <div class="addr"><span>Address</span><div class="addr-in"></div></div>
      </div>
      <div class="exp">
        <nav class="exp-side">
          <div class="side-box"><h4>Categories</h4>
            <a data-cat="">${icons.works}<span>All works</span></a>
            ${categories.map((c) => `<a data-cat="${c.id}">${img(c.icon)}<span>${c.title}</span></a>`).join('')}
          </div>
          <div class="side-box"><h4>Details</h4><p class="side-details"></p></div>
        </nav>
        <main class="exp-main"></main>
      </div>
      <footer class="statusbar"></footer>`,
  });
  const main = el.querySelector('.exp-main');
  const addr = el.querySelector('.addr-in');
  const back = el.querySelector('.back');
  const det = el.querySelector('.side-details');
  const status = el.querySelector('.statusbar');

  const show = (id) => {
    el._deep = !!id; changed();
    el.querySelectorAll('[data-cat]').forEach((a) => a.classList.toggle('on', a.dataset.cat === (id || '')));
    if (!id) {
      addr.textContent = 'C:\\Fluxxy\\My Works';
      back.disabled = true;
      det.textContent = `${categories.length} folders · ${allVideos().length} videos. Double-click a folder to open it.`;
      main.className = 'exp-main grid-folders';
      main.innerHTML = categories.map((c) => `
        <button class="folder" data-open="${c.id}">
          <span class="fimg">${img(c.icon)}</span><span class="fname">${c.title}</span><span class="fcount">${c.videos.length} videos</span>
        </button>`).join('');
      status.textContent = `${categories.length} object(s)`;
    } else {
      const c = categories.find((x) => x.id === id);
      addr.textContent = `C:\\Fluxxy\\My Works\\${c.title}`;
      back.disabled = false;
      det.textContent = c.blurb;
      main.className = 'exp-main grid-videos';
      main.innerHTML = `<p class="cat-blurb"><b>${c.title}</b> ${esc(c.blurb)}</p>` + c.videos.map((v) => `
        <button class="vid" data-yt="${v.yt}" title="${esc(v.title)}">
          <span class="vthumb"><img loading="lazy" src="${thumb(v.yt)}" alt=""><i class="play"></i></span>
          <span class="vname">${esc(v.title)}</span>
        </button>`).join('');
      status.textContent = `${c.videos.length} video(s) · click to play`;
    }
    main.scrollTop = 0;
  };

  el.addEventListener('click', (e) => {
    const cat = e.target.closest('[data-cat]'); if (cat) { show(cat.dataset.cat); return; }
    const f = e.target.closest('[data-open]'); if (f) { show(f.dataset.open); return; }
    const v = e.target.closest('[data-yt]'); if (v) { const vid = allVideos().find((x) => x.yt === v.dataset.yt); openPlayer(vid); }
  });
  back.onclick = el._up = () => show(null);
  el._nav = show;
  show(catId);
}

// ── Video player ─────────────────────────────────────────────
export function openPlayer(v) {
  const ex = existing('player'); if (ex) { ex._nav(v); return; }
  const list = allVideos();
  const el = openWindow({
    id: 'player', title: `Fluxxy Player – ${v.title}`, icon: icons.video, width: 820, height: 560, className: 'app-player',
    content: `<div class="player">
      <div class="pscreen"></div>
      <div class="pbar">
        <button class="xbtn sm prev">⏮<span class="wide"> Prev</span></button>
        <div class="pinfo"><b></b><span></span></div>
        <a class="xbtn sm yt" target="_blank" rel="noopener"><span class="wide">Open on </span>YouTube</a>
        <button class="xbtn sm next"><span class="wide">Next </span>⏭</button>
      </div></div>`,
  });
  let i = list.findIndex((x) => x.yt === v.yt);
  const load = () => {
    const cur = list[i];
    el.querySelector('.pscreen').innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${cur.yt}?autoplay=1&rel=0" title="${esc(cur.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    el.querySelector('.pinfo b').textContent = cur.title;
    el.querySelector('.pinfo span').textContent = cur.cat.title;
    el.querySelector('.yt').href = `https://www.youtube.com/watch?v=${cur.yt}`;
    el.querySelector('.ttext').textContent = `Fluxxy Player – ${cur.title}`;
  };
  el.querySelector('.prev').onclick = () => { i = (i - 1 + list.length) % list.length; load(); };
  el.querySelector('.next').onclick = () => { i = (i + 1) % list.length; load(); };
  el._nav = (nv) => { i = list.findIndex((x) => x.yt === nv.yt); load(); };
  load();
}

// ── Notes ────────────────────────────────────────────────────
export function openNotes(start = 0) {
  const ex = existing('notes'); if (ex) { ex._nav(start); return; }
  const el = openWindow({
    id: 'notes', title: 'Notes', icon: icons.notes, width: 640, height: 440, className: 'app-notes',
    content: `<div class="notes">
      <ul class="nlist">${notes.map((n, i) => `<li data-i="${i}"><b>${esc(n.title)}</b><span>${esc(n.date)}</span></li>`).join('')}</ul>
      <div class="npage"><div class="ndate"></div><textarea spellcheck="false"></textarea></div></div>`,
  });
  const ta = el.querySelector('textarea');
  const pick = (i) => {
    el.querySelectorAll('.nlist li').forEach((li) => li.classList.toggle('on', +li.dataset.i === i));
    ta.value = notes[i].body; el.querySelector('.ndate').textContent = notes[i].date;
  };
  el.querySelector('.nlist').onclick = (e) => { const li = e.target.closest('li'); if (li) pick(+li.dataset.i); };
  el._nav = pick;
  pick(start);
}

// ── Music ────────────────────────────────────────────────────
export function openMusic() {
  if (existing('music')) return;
  const m = spotifyPlaylist.match(/playlist\/([A-Za-z0-9]+)/);
  openWindow({
    id: 'music', title: 'Fluxxy FM', icon: icons.music, width: 420, height: 520, className: 'app-music',
    content: m
      ? `<div class="music-empty has-list">
          <div class="disc"><img src="${profile.avatar}" alt=""></div>
          <h2>Fluxxy FM</h2>
          <p>My top songs of 2026, a.k.a. what I cut to.</p>
          <a class="xbtn sm sp-open" href="https://open.spotify.com/playlist/${m[1]}" target="_blank" rel="noopener">Open full playlist in Spotify ↗</a>
        </div>
        <iframe class="spotify" src="https://open.spotify.com/embed/playlist/${m[1]}?utm_source=generator&theme=0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`
      : `<div class="music-empty">
          <div class="disc"><img src="${profile.avatar}" alt=""></div>
          <h2>Fluxxy FM</h2>
          <p>What I cut to. Playlist dropping soon.</p>
          <p class="hint">Owner: paste your Spotify playlist link into <code>js/data.js</code> → <code>spotifyPlaylist</code>.</p>
        </div>`,
  });
}

// ── Contact ──────────────────────────────────────────────────
export function openContact() {
  if (existing('contact')) return;
  const el = openWindow({
    id: 'contact', title: 'New Message – Fluxxy Mail', icon: icons.mail, width: 560, height: 470, className: 'app-mail',
    content: `<form class="mail">
      <div class="toolbar"><button class="xbtn sm" type="submit">📨 Send</button><button class="xbtn sm copy" type="button">📋 Copy email</button></div>
      <label><span>To:</span><input value="${profile.name} &lt;${profile.email}&gt;" readonly></label>
      <label><span>From:</span><input name="from" placeholder="your name / company" required></label>
      <label><span>Subject:</span><input name="subj" placeholder="Let's work together" value="Project enquiry"></label>
      <textarea name="msg" placeholder="Tell me about your project: type of video, length, deadline, budget…" required></textarea>
      <p class="mail-note">Sending opens your email app with this message ready to go.</p>
    </form>`,
  });
  const f = el.querySelector('form');
  f.onsubmit = (e) => {
    e.preventDefault();
    const d = new FormData(f);
    const body = `${d.get('msg')}\n\n— ${d.get('from')}`;
    location.href = `mailto:${profile.email}?subject=${encodeURIComponent(d.get('subj'))}&body=${encodeURIComponent(body)}`;
    sound('ding');
  };
  el.querySelector('.copy').onclick = async (e) => {
    try { await navigator.clipboard.writeText(profile.email); e.target.textContent = '✅ Copied!'; } catch { e.target.textContent = profile.email; }
  };
}

// ── Games folder ─────────────────────────────────────────────
export function openGames() {
  if (existing('games')) return;
  const el = openWindow({
    id: 'games', title: 'Games', icon: icons.games, width: 460, height: 300, className: 'app-explorer',
    content: `<main class="exp-main grid-folders small">
      <button class="folder" data-g="mines"><span class="fimg">${icons.mines}</span><span class="fname">Mines</span></button>
      <button class="folder" data-g="snake"><span class="fimg">${icons.snake}</span><span class="fname">Grass Snake</span></button>
    </main><footer class="statusbar">2 object(s)</footer>`,
  });
  el.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]')?.dataset.g;
    if (g === 'mines') openMines(); if (g === 'snake') openSnake();
  });
}

// ── Recycle bin ──────────────────────────────────────────────
export function openRecycle() {
  if (existing('recycle')) return;
  const junk = [
    ['final_final_v7_REAL.prproj', 'Never again'],
    ['jump_cuts_nobody_noticed.mp4', 'They noticed'],
    ['client_feedback_make_it_pop.txt', 'Made it pop'],
    ['render_queue_3am.log', 'Rendered at 3:07am'],
    ['stock_whoosh_04.wav', 'Overused'],
  ];
  openWindow({
    id: 'recycle', title: 'Recycle Bin', icon: icons.recycle, width: 520, height: 320, className: 'app-explorer',
    content: `<table class="rtable"><thead><tr><th>Name</th><th>Note</th></tr></thead><tbody>
      ${junk.map(([n, d]) => `<tr><td>🗎 ${n}</td><td>${d}</td></tr>`).join('')}</tbody></table>
      <footer class="statusbar">${junk.length} object(s) · bin is emotionally full</footer>`,
  });
}

// ── Run ──────────────────────────────────────────────────────
export function openRun() {
  if (existing('run')) return;
  const el = openWindow({
    id: 'run', title: 'Run', icon: icons.run, width: 400, height: 200, resizable: false, className: 'app-run',
    content: `<form class="run"><p>${icons.run}<span>Type the name of a program, folder or secret, and Fluxxy XP will open it.</span></p>
      <label>Open: <input name="cmd" autocomplete="off" list="runlist"></label>
      <datalist id="runlist"><option>about</option><option>works</option><option>resume</option><option>notes</option><option>music</option><option>mines</option><option>snake</option><option>contact</option></datalist>
      <div class="btnrow"><button class="xbtn" type="submit">OK</button><button class="xbtn" type="button" data-x>Cancel</button></div></form>`,
  });
  const inp = el.querySelector('input'); setTimeout(() => inp.focus(), 50);
  el.querySelector('[data-x]').onclick = () => closeWindow('run');
  el.querySelector('form').onsubmit = (e) => {
    e.preventDefault();
    const c = inp.value.trim().toLowerCase();
    const ok = runCommand(c);
    if (ok) closeWindow('run'); else { sound('error'); inp.select(); }
  };
}

export function runCommand(c) {
  const map = {
    about: openAbout, works: openWorks, projects: openWorks, resume: openResume, cv: openResume, notes: openNotes,
    notepad: openNotes, music: openMusic, spotify: openMusic, mines: openMines, minesweeper: openMines, snake: openSnake,
    contact: openContact, mail: openContact, games: openGames, recycle: openRecycle,
  };
  for (const cat of categories) map[cat.id] = () => openWorks(cat.id);
  if (map[c]) { map[c](); return true; }
  if (c === 'fluxxy') { document.body.classList.toggle('party'); sound('ding'); return true; }
  if (c === 'matrix') { matrix(); return true; }
  if (c === 'cmd' || c === 'render') { fakeRender(); return true; }
  return false;
}

function matrix() {
  const cv = document.createElement('canvas'); cv.className = 'matrix'; document.body.appendChild(cv);
  const g = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
  const cols = Math.floor(cv.width / 16), y = Array(cols).fill(0);
  const chars = 'FLUXXY01アイウエオカキクケコ▶■●';
  let t = 0;
  const id = setInterval(() => {
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#3f6'; g.font = '15px monospace';
    y.forEach((v, i) => { g.fillText(chars[Math.random() * chars.length | 0], i * 16, v); y[i] = v > cv.height && Math.random() > 0.975 ? 0 : v + 16; });
    if (++t > 220) { clearInterval(id); cv.remove(); }
  }, 33);
  cv.onclick = () => { clearInterval(id); cv.remove(); };
}

function fakeRender() {
  if (existing('render')) return;
  const el = openWindow({
    id: 'render', title: 'Media Encoder – rendering…', icon: icons.video, width: 420, height: 180, resizable: false,
    content: `<div class="render"><p>Exporting <b>client_final_v12.mp4</b></p><div class="prog"><i></i></div><p class="eta">Estimated time remaining: calculating…</p></div>`,
  });
  const bar = el.querySelector('.prog i'), eta = el.querySelector('.eta');
  let p = 0;
  const lines = ['3 minutes', '14 minutes', '2 hours', '40 seconds', 'just one more frame', 'done (client wants changes)'];
  const id = setInterval(() => {
    if (!document.body.contains(el)) return clearInterval(id);
    p = Math.min(100, p + Math.random() * 9);
    bar.style.width = p + '%';
    eta.textContent = 'Estimated time remaining: ' + lines[Math.min(lines.length - 1, Math.floor(p / 18))];
    if (p >= 100) { clearInterval(id); sound('ding'); }
  }, 300);
}
