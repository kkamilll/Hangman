# Hangman

Simple Hangman web game built with pure HTML, CSS, and JavaScript. Works offline locally and online via shareable challenge links (no backend required).

## How to Play

1. Enter an optional **category** and a **secret word**.
2. Click **Create Online Link** to copy a shareable challenge URL (`?g=...`) and send it to a friend — or click **Play on This Device** for local play.
3. Guess the word using the on-screen keypad or your keyboard before reaching 9 mistakes.

## Deploy on Netlify

The project is ready for static hosting with `netlify.toml` included:

- **GitHub:** Import this repository in Netlify (no build command needed, publish directory is `.`).
- **Drag & Drop:** Upload the `Hangman` folder directly at [app.netlify.com/drop](https://app.netlify.com/drop).

## Files

- `index.html` – game layout and SVG graphics
- `style.css` – styles and responsive layout
- `script.js` – game logic, online link encoding, and Web Audio sound effects
- `netlify.toml` – Netlify static deploy configuration and security headers
