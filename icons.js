// Original hand-drawn SVG icons. All 48x48.
const svg = (inner) => `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

export const icons = {
  folder: svg(`<defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#f0b429"/></linearGradient></defs>
    <path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v3H4z" fill="#d99a1e"/>
    <rect x="4" y="16" width="40" height="25" rx="3" fill="url(#fg)" stroke="#b9820f"/>
    <rect x="7" y="19" width="34" height="2" rx="1" fill="#fff6" />`),
  works: svg(`<defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#f0b429"/></linearGradient></defs>
    <path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v3H4z" fill="#d99a1e"/>
    <rect x="4" y="16" width="40" height="25" rx="3" fill="url(#wg)" stroke="#b9820f"/>
    <rect x="14" y="21" width="20" height="15" rx="2" fill="#222"/><path d="M21 25v7l6-3.5z" fill="#ff4d4d"/>`),
  notes: svg(`<rect x="9" y="5" width="30" height="38" rx="3" fill="#fff" stroke="#9aa"/>
    <rect x="9" y="5" width="30" height="8" rx="3" fill="#ffd54a"/>
    <g stroke="#9bb3d6" stroke-width="1.6"><line x1="13" y1="19" x2="35" y2="19"/><line x1="13" y1="24" x2="35" y2="24"/><line x1="13" y1="29" x2="35" y2="29"/><line x1="13" y1="34" x2="28" y2="34"/></g>`),
  resume: svg(`<path d="M10 4h20l8 8v32H10z" fill="#fff" stroke="#8aa"/><path d="M30 4v8h8" fill="#dde" stroke="#8aa"/>
    <circle cx="18" cy="17" r="4" fill="#3a7bd5"/><rect x="24" y="14" width="10" height="2" fill="#99a"/><rect x="24" y="19" width="8" height="2" fill="#bbc"/>
    <g fill="#bbc"><rect x="14" y="26" width="20" height="2"/><rect x="14" y="31" width="20" height="2"/><rect x="14" y="36" width="14" height="2"/></g>`),
  mail: svg(`<rect x="5" y="11" width="38" height="27" rx="3" fill="#fff" stroke="#7a8fb0"/>
    <path d="M6 13l18 14 18-14" fill="none" stroke="#3a7bd5" stroke-width="2.4"/>
    <circle cx="38" cy="12" r="6" fill="#ff5a36"/><text x="38" y="15.5" font-size="9" text-anchor="middle" fill="#fff" font-family="Tahoma" font-weight="bold">1</text>`),
  music: svg(`<circle cx="24" cy="24" r="19" fill="#1db954"/><g fill="none" stroke="#0b0b0b" stroke-width="3" stroke-linecap="round">
    <path d="M13 18c8-2.5 16-1.8 22 1.6"/><path d="M14.5 24.5c6.5-2 13-1.4 18 1.3"/><path d="M16 30.5c5-1.4 10-1 13.5 1"/></g>`),
  mines: svg(`<rect x="5" y="5" width="38" height="38" rx="4" fill="#c9d2de" stroke="#7b8898"/>
    <circle cx="24" cy="25" r="10" fill="#222"/><g stroke="#222" stroke-width="3"><line x1="24" y1="10" x2="24" y2="40"/><line x1="9" y1="25" x2="39" y2="25"/><line x1="13" y1="14" x2="35" y2="36"/><line x1="35" y1="14" x2="13" y2="36"/></g>
    <circle cx="20" cy="21" r="3" fill="#fff"/>`),
  snake: svg(`<rect x="5" y="5" width="38" height="38" rx="4" fill="#1b2a12"/>
    <path d="M12 34h10V22h12V14" fill="none" stroke="#7ddc3a" stroke-width="6" stroke-linecap="square"/>
    <circle cx="34" cy="13" r="1.6" fill="#111"/><rect x="12" y="11" width="5" height="5" fill="#ff4d4d"/>`),
  games: svg(`<defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#f0b429"/></linearGradient></defs>
    <path d="M4 12a3 3 0 0 1 3-3h11l4 4h19a3 3 0 0 1 3 3v3H4z" fill="#d99a1e"/>
    <rect x="4" y="16" width="40" height="25" rx="3" fill="url(#gg)" stroke="#b9820f"/>
    <rect x="12" y="22" width="24" height="13" rx="6" fill="#3d3d55"/><g fill="#fff"><rect x="16" y="27.5" width="6" height="2"/><rect x="18" y="25.5" width="2" height="6"/></g><circle cx="29" cy="27" r="1.6" fill="#ff5a5a"/><circle cx="32" cy="30" r="1.6" fill="#5ad1ff"/>`),
  recycle: svg(`<path d="M12 14h24l-3 28H15z" fill="#e6eef7" stroke="#7a8fa6"/><rect x="10" y="10" width="28" height="5" rx="2" fill="#c9d6e6" stroke="#7a8fa6"/>
    <g stroke="#9db0c6" stroke-width="2"><line x1="19" y1="19" x2="20" y2="38"/><line x1="24" y1="19" x2="24" y2="38"/><line x1="29" y1="19" x2="28" y2="38"/></g>`),
  computer: svg(`<rect x="6" y="7" width="36" height="26" rx="3" fill="#dfe6ee" stroke="#7a8898"/><rect x="9" y="10" width="30" height="20" fill="#2f6fd6"/>
    <path d="M9 24l9-6 7 5 6-4 8 6v5H9z" fill="#5fbf4a"/><rect x="18" y="35" width="12" height="3" fill="#a8b3bf"/><rect x="12" y="38" width="24" height="4" rx="2" fill="#cfd7e0" stroke="#7a8898"/>`),
  run: svg(`<rect x="6" y="10" width="36" height="28" rx="3" fill="#fff" stroke="#7a8898"/><rect x="6" y="10" width="36" height="6" rx="3" fill="#2f6fd6"/>
    <path d="M14 24l5 4-5 4" fill="none" stroke="#333" stroke-width="2.5"/><rect x="22" y="31" width="10" height="2.5" fill="#333"/>`),
  paint: svg(`<path d="M24 5C13 5 5 13 5 23c0 9 7 15 13 15 3 0 3-3 2-5-1-3 1-5 4-5h6c7 0 13-5 13-12C43 11 35 5 24 5z" fill="#f3e2c3" stroke="#a88"/>
    <circle cx="15" cy="19" r="3.4" fill="#e63946"/><circle cx="23" cy="13" r="3.4" fill="#ffb703"/><circle cx="32" cy="15" r="3.4" fill="#2a9d8f"/><circle cx="35" cy="24" r="3.4" fill="#3a7bd5"/>`),
  insta: svg(`<defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffc107"/><stop offset=".5" stop-color="#ff0a6c"/><stop offset="1" stop-color="#8a14ff"/></linearGradient></defs>
    <rect x="5" y="5" width="38" height="38" rx="11" fill="url(#ig)"/><rect x="12" y="12" width="24" height="24" rx="7" fill="none" stroke="#fff" stroke-width="3"/><circle cx="24" cy="24" r="5.5" fill="none" stroke="#fff" stroke-width="3"/><circle cx="31" cy="17" r="1.8" fill="#fff"/>`),
  linkedin: svg(`<rect x="5" y="5" width="38" height="38" rx="7" fill="#0a66c2"/><rect x="12" y="20" width="5" height="16" fill="#fff"/><circle cx="14.5" cy="14.5" r="3" fill="#fff"/>
    <path d="M21 20h5v2.5c1-1.8 3-3 5.5-3 4 0 5.5 2.5 5.5 6.5v10h-5v-9c0-2-.6-3.4-2.6-3.4S26 25 26 27v9h-5z" fill="#fff"/>`),
  video: svg(`<rect x="4" y="9" width="40" height="30" rx="5" fill="#ff2a2a"/><path d="M20 17v14l12-7z" fill="#fff"/>`),
  shutdown: svg(`<circle cx="24" cy="24" r="18" fill="#e5533c"/><path d="M24 12v12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M16.5 17a10.5 10.5 0 1 0 15 0" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`),
  logoff: svg(`<rect x="6" y="6" width="36" height="36" rx="7" fill="#f2a33a"/><path d="M20 16h-6v16h6M22 24h14m-5-5 5 5-5 5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
};

export const img = (src) => `<img src="${src}" alt="" draggable="false">`;
