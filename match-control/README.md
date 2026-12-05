# VENTSPILS ARENA MATCH CONTROL MVP

Local CS2 Game State Integration receiver and transparent OBS Browser Source overlay.

## Run on Windows
1. Install Node.js 20 or newer.
2. Download or clone this repository.
3. Open a terminal in the repository folder and run: node match-control/server.js
4. Open http://127.0.0.1:3210.
5. In OBS add a Browser Source URL: http://127.0.0.1:3210/overlay, width 1920, height 1080.

## Enable CS2 GSI
Copy gamestate_integration_ventarena.cfg into:
Steam\steamapps\common\Counter-Strike Global Offensive\game\csgo\cfg\
Restart CS2 after copying the file. Keep the local Node server running while streaming.

## MVP scope
Receives CS2 GSI updates and displays map, round, phase, bomb state and CT/T scores when supplied. Operator can configure tournament and CT/T labels. Overlay is transparent.

## Limitations
CT/T labels represent sides. Swap team labels at halftime. No guaranteed authoritative round timer, kill feed, player stats, automatic OBS scene switching, or cloud sync yet. Settings reset when the local server restarts.