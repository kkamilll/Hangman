# Hangman

2-player Hangman web game built with pure HTML, CSS, and JavaScript. Play **online 1v1** in real time (MQTT over WebSockets, no backend required) or **locally** on one device.

## Features

- **Online 2P Rooms** – create a room, share a 5-character code or invite link (`?room=CODE`), and play live.
- **Category & Secret Word** – take turns setting a category and secret word while the other player guesses.
- **Live Scoreboard & Role Swap** – tracks points across rounds and swaps setter/guesser automatically.
- **Match Reset & Exit** – reset scores to 0–0 for both players at any time.
- **Local 2P Mode** – pass-and-play on the same device with score tracking.

## Deploy on Netlify

Ready for static hosting with `netlify.toml` included:

- **GitHub:** Import this repository in Netlify (no build command needed, publish directory is `.`).
- **Drag & Drop:** Upload the `Hangman` folder directly at [app.netlify.com/drop](https://app.netlify.com/drop).

## Files

- `index.html` – lobby, scoreboard, game board, and SVG graphics
- `style.css` – dark neon styles and responsive layout
- `script.js` – game engine, MQTT online multiplayer, and Web Audio sound effects
- `netlify.toml` – Netlify deploy config and security headers
