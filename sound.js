// Synthesised UI sounds (no audio files, all original). Muted until the user interacts.
let ctx = null;
let muted = localStorage.getItem('fluxxy-muted') === '1';

export const isMuted = () => muted;
export function setMuted(m) { muted = m; localStorage.setItem('fluxxy-muted', m ? '1' : '0'); }

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.08) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + t0);
  g.gain.linearRampToValueAtTime(vol, a.currentTime + t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + 0.05);
}

export function sound(name) {
  if (muted) return;
  switch (name) {
    case 'startup': [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.16, 1.4, 'triangle', 0.06)); tone(196, 0, 2.2, 'sine', 0.05); break;
    case 'logoff': [783.99, 659.25, 523.25, 392].forEach((f, i) => tone(f, i * 0.14, 0.9, 'triangle', 0.06)); break;
    case 'open': tone(880, 0, 0.08, 'sine', 0.03); break;
    case 'close': tone(520, 0, 0.08, 'sine', 0.03); break;
    case 'click': tone(1200, 0, 0.03, 'square', 0.015); break;
    case 'error': tone(220, 0, 0.25, 'square', 0.04); tone(180, 0.1, 0.25, 'square', 0.04); break;
    case 'ding': tone(1318.5, 0, 0.5, 'sine', 0.06); tone(1760, 0.08, 0.6, 'sine', 0.04); break;
    case 'boom': tone(80, 0, 0.6, 'sawtooth', 0.08); tone(60, 0.05, 0.8, 'square', 0.05); break;
    case 'eat': tone(660, 0, 0.06, 'square', 0.03); tone(990, 0.05, 0.06, 'square', 0.03); break;
  }
}
