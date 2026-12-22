// ─────────────────────────────────────────────────────────────
//  EDIT THIS FILE to update your portfolio. Everything else reads from here.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Fluxxy',
  role: 'Video Editor / Videographer',
  email: 'workwithfluxxy@gmail.com',
  tagline: 'Shoot it. Cut it. Ship it.',
  motto: 'From Lens to Timeline I Got It Covered XD.',
  avatar: 'assets/avatar.png',
  photo: 'assets/photo.jpg',
  bio: [
    "Hey, it's Fluxxy! Video editor with 4+ years of experience and a year behind the lens as a videographer.",
    'Mastering Adobe Premiere Pro, After Effects and Photoshop. From cinematic stories to eye-catching social media edits, I bring creativity and clean execution to every frame.',
    'Vlogs, commercials, music videos, reels, documentaries, AI UGC and VSLs.',
  ],
  stats: [
    { n: '4+', l: 'years editing' },
    { n: '1+', l: 'year shooting' },
    { n: '6', l: 'content styles' },
  ],
  tools: ['Premiere Pro', 'After Effects', 'Photoshop'],
  services: ['Long-form YouTube', 'Short-form Reels / Shorts / TikTok', 'AI UGC & VSL ads', 'Documentary', 'Cinematic & fashion films', 'Real estate & talking heads', 'Motion graphics'],
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/fluxxy.studio', icon: 'insta' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ahsanmalik2/', icon: 'linkedin' },
  ],
};

// Paste your Spotify playlist link here (open.spotify.com/playlist/...).
// Leave empty to show the "add a playlist" screen.
export const spotifyPlaylist = 'https://open.spotify.com/playlist/37i9dQZEVXgzvbklhiHOgf'; // Your Top Songs 2026

// Each category = one folder in "My Works". Add YouTube IDs (the part after v= or /shorts/).
export const categories = [
  {
    id: 'long', title: 'Long Form', icon: 'assets/cat-long.png',
    blurb: 'Engaging long-form content with seamless storytelling, dynamic pacing and polished visuals that keep audiences watching from start to finish.',
    videos: [
      { yt: 'JOidK7UcKzI', title: 'Podcast Intro' },
      { yt: 'T5REVCrU_e4', title: 'Fitness Niche' },
      { yt: 'mDCmi3HVVdM', title: 'They Found A Giant In Mexican Cave' },
    ],
  },
  {
    id: 'short', title: 'Short Form', icon: 'assets/cat-short.png',
    blurb: 'High-impact, fast-paced edits designed to grab attention within seconds and maximise engagement across Reels, Shorts and TikTok.',
    videos: [
      { yt: '_nOGS3q9otk', title: 'Before & After Comparison for Instagram' },
      { yt: 'wDaRrK6XJD8', title: 'Comparison Reel' },
      { yt: 'jNfXD6bY2Ck', title: 'Malaika Executive Marquee' },
    ],
  },
  {
    id: 'ai', title: 'AI UGC | VSL', icon: 'assets/cat-ai.png',
    blurb: 'The latest AI-powered workflows, motion tools and creative automation to produce modern, trend-driven ads with speed.',
    videos: [
      { yt: '8WsSxTu19_U', title: 'MyFitnessCoach App' },
      { yt: 'LpHSzBi3yqw', title: 'Smash It AI UGC' },
      { yt: 'DgxFNhnLLcE', title: 'Coach Marcus Script (AI)' },
    ],
  },
  {
    id: 'doc', title: 'Documentary', icon: 'assets/cat-doc.png',
    blurb: 'Real stories turned into compelling visual narratives through cinematic editing, thoughtful pacing, immersive sound design and emotional storytelling.',
    videos: [
      { yt: 'hYudO4wp4VU', title: 'The Disturbing History of Coca Cola' },
      { yt: 'F5yeEyKde3c', title: 'The Houthis and the Hijacking of an Italian Cruise' },
      { yt: '9J2THP9WOPM', title: 'How Criminal Money is Controlling London' },
    ],
  },
  {
    id: 'cine', title: 'Cinematic', icon: 'assets/cat-cine.png',
    blurb: 'Fashion films and event pieces with a cinematic grade, rhythm and sound.',
    videos: [
      { yt: '5G1plOa5Zo4', title: 'Fashion Film for Abal Attire' },
      { yt: 'BUuDZw86o7w', title: 'GeekCon' },
    ],
  },
  {
    id: 're', title: 'Real Estate', icon: 'assets/cat-re.png',
    blurb: 'Talking heads, motion graphics and property content that sells.',
    videos: [
      { yt: 'jjuQWKvRfv4', title: 'GRC 2' },
      { yt: 'CeZOS7U0Kfk', title: 'Motion Graphics Talking Head – Green Gradient' },
      { yt: 'n8AKkW9OsL4', title: 'Real Estate Edit' },
    ],
  },
];

export const notes = [
  {
    title: 'About Me', date: 'August 14, 2026',
    body: "Yo, I'm Fluxxy, a Video Editor with 4+ years of experience and 1+ year as a Videographer. I make videos for a livin'. Whether it's reels, commercials, music videos or cinematic edits, I make every frame count.\n\nShoot it. Cut it. Ship it.\n\nLet's connect: workwithfluxxy@gmail.com",
  },
  {
    title: 'Experience', date: 'June 28, 2026',
    body: 'Video Editor / Videographer\n\n• 4+ years editing: long-form YouTube, documentaries, reels, ads\n• 1+ year shooting as a videographer\n• Premiere Pro · After Effects · Photoshop\n• Vlogs, commercials, music videos, AI UGC, VSLs, real estate',
  },
  {
    title: 'readme.txt', date: 'today',
    body: 'Welcome to Fluxxy XP.\n\nDouble-click anything on the desktop.\nThe Start menu has everything else.\nThere are games in the Games folder, and a few secrets in Run…\n\n(try typing "fluxxy" or "matrix")',
  },
];
