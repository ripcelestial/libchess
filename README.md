# Postmortem

## 1. Add the engine (required)
Download both files and put them next to index.html, without renaming:
- https://github.com/nmrugg/stockfish.js/releases/download/v19.0.1/stockfish-19-lite-single.js
- https://github.com/nmrugg/stockfish.js/releases/download/v19.0.1/stockfish-19-lite-single.wasm

Stockfish is GPLv3. If you publish the site, include its Copying.txt license and a link to https://github.com/nmrugg/stockfish.js

## 2. Run on a PC
In this folder run `python -m http.server 8000`, then open http://localhost:8000
(Opening index.html directly will not work.)

## 3. Host from a phone (GitHub Pages)
1. Unzip the download in your Files app.
2. On github.com, create a public repository.
3. Add file > Upload files. Select every app file and both engine files. Commit.
4. Settings > Pages > Deploy from a branch > main, / (root) > Save.
5. Wait a few minutes, then open the link shown there.

Netlify: go to https://app.netlify.com/drop and upload the folder (easiest on a PC), or import the GitHub repository from your phone.

## 4. Install for offline use
Open the site once while online and reload it. Then:
- Android Chrome: menu > Install app (or the Install button).
- iPhone Safari: Share > Add to Home Screen.
To use photo reading offline, read one photo while online first.

## 5. Test
1. `1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7#` : 3... Nf6 should be a Blunder.
2. `1. e4 e5 2. Ke3` : move 2 (White) should be flagged.
3. Board tab: tap a piece, then a destination.
4. Photo tab: use a sharp screenshot of a printed move list.
5. Turn on airplane mode, reopen the installed app and analyze again.
