# Fluxxy XP

Portfolio of **Fluxxy**, video editor (4+ years) and videographer. Walk into a 3D editing room at golden hour, click the computer, and the camera zooms into a retro desktop that holds the work.

**Shoot it. Cut it. Ship it.** · workwithfluxxy@gmail.com

## What's inside
**The room** (`index.html`, `js/room.js`, `assets/room/`)
- A ray-traced Blender render, split into four light layers that the page mixes live, so the lamp, fairy lights, neon colour and day/night really relight the room
- Click the computer: a rendered push-in carries you to the monitor and Fluxxy XP runs on its glass, with the room still around it
- Boombox and headphones play the Spotify playlist; posters open a video preview; résumé, phone and camera open their windows
- 26 things to click, with a counter; personal links: `/?hi=Netflix` writes the company name on the sticky note
- Phones: swipe to look around; the desktop uses the whole screen there

**The desktop** (`os.html`)
- Boot screen → desktop, Start menu, taskbar, draggable / resizable / minimisable windows
- Eight 3D pixel objects float on the desktop, turn towards the mouse and can be dragged around
- Wallpaper: a grass hill in four layers (clouds, far hill, near grass) that move at different depths with the mouse
- **My Works**: explorer with 6 folders (Long Form, Short Form, AI UGC | VSL, Documentary, Cinematic, Real Estate) and a built-in YouTube player with next/prev
- About Me, Resume (printable), Notes, Contact (opens your email app), Fluxxy FM (Spotify playlist)
- Games: Mines and Grass Snake
- Run box with secrets (`fluxxy`, `matrix`, `render`), time-of-day wallpaper tint, synthesised UI sounds
- Works on phones (windows go full screen, single tap opens icons)

Plain HTML/CSS/JS. No build step, no dependencies.

## Edit your content
Everything lives in **`js/data.js`**: bio, email, socials, video lists (YouTube IDs), notes, and the Spotify playlist link.

## Run locally
```
python serve.py
```
then open http://localhost:8000. Handy URLs: `/?desk` zooms straight to the computer, `os.html?desktop` skips boot, `os.html?open=works` (or `about`, `resume`, `music`, `mines`, `snake`, `long`, `doc` …) opens a window directly.

## Rebuild the room (optional)
Needs Blender 5.2+ and ffmpeg. The scene is fully procedural: `room-src/textures.py` draws the posters and labels, `room-src/room.py` builds and renders the room, `room-src/pack.py` turns the renders into web files, and `room-src/encode.sh` runs the last step. The floating desktop objects come from `room-src/icons3d.py` and `room-src/icons3d_pack.py`, and the meadow from `room-src/meadow.py` and `room-src/clouds.py`. Visitors need none of this.

## Publish on GitHub Pages
Changed something in `js/` or `css/`? Run `python room-src/stamp.py` first, so returning visitors get the new files right away.

1. Create a repo and push these files to the `main` branch (root of the repo).
2. Repo **Settings → Pages → Source: Deploy from a branch → main / (root)**.
3. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.
