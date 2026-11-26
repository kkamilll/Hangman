# ⚡ Hangman

A 2-player browser version of the classic word game **Hangman**. Play online 1v1 with a friend or locally on one device using plain HTML, CSS, and JavaScript, with no backend required.

Players take turns as the **Setter** and the **Guesser**. The Setter picks an optional category and a secret word, and the Guesser tries to solve it before making **9 mistakes**. Roles swap automatically after every round while scores carry over.

---

## 🕹️ Game Modes

- **Online 2P (MQTT over WebSockets):** Play 1v1 over Wi-Fi or mobile data on any static host (Netlify, GitHub Pages, Vercel) with no server or accounts.
  - **Create Room** generates a 5-character room code and an invite link (`?room=CODE`) that fills in the join screen automatically.
  - Uses public WebSocket MQTT brokers (`broker.emqx.io` with automatic failover to `broker.hivemq.com`).
  - Syncs secret words, letter guesses, hints, live spectating for the setter, role swaps, disconnect alerts, and match resets (`0-0`).
- **Local 2P:** Pass-and-play on a single device with custom player names and round-by-round scoring. Works offline.

---

## 📜 Rules

### Objective
Outscore your opponent across rounds by guessing their secret words within **9 mistakes**, or by picking words they cannot solve in time.

### Round Flow
1. **Set the Word:** The Setter enters an optional **Category** and a **Secret Word** (`A-Z`, up to 32 characters, at least 2 letters) and starts the round.
2. **Guess Letters:** The Guesser picks letters using the on-screen keyboard or a physical keyboard:
   - **Correct letter:** reveals all matching spots in the word.
   - **Wrong letter:** adds 1 mistake and draws the next part of the gallows figure.
   - **Hint:** usable once per round to reveal a random hidden letter.
3. **Round End & Role Swap:**
   - Solving the word before **9 mistakes** gives 1 point to the **Guesser**.
   - Reaching **9/9 mistakes** reveals the word and gives 1 point to the **Setter**.
   - Setter and Guesser roles swap for the next round.

---

## ⚙️ Features

- **SVG Gallows:** 9-part neon SVG figure with a mistake counter (`0/9`) and progress bar.
- **Custom Category & Word:** Optional category field and 32-character word input with live counters.
- **Hint System:** One hint per round to uncover an unguessed letter.
- **Scoreboard:** Tracks the current round, active roles, and match score.
- **Synthesized Audio:** Web Audio API sound effects for clicks, hits, misses, hints, wins, and losses. No external audio files, and mute state is saved in `localStorage`.
- **Responsive Layout:** Dark neon interface that works on both desktop and mobile, with a confetti effect on round win.

---

## ⌨️ Controls

| Action | Input |
| :--- | :--- |
| Guess letter | Click on-screen `A-Z` keys or press `A-Z` on your keyboard |
| Use hint | Click **Hint** in the top bar (1 per round) |
| Toggle sound | Click **Sound** in the top bar |
| Reset match | Click **Reset** in the top bar (resets scores to `0-0`) |
| Exit to menu | Click **Exit** (`X`) in the top bar |

---

## 💻 Setup & Deployment

Pure static HTML, CSS, and JavaScript. No build step, packages, or backend server needed.

### Run Locally
```bash
git clone https://github.com/kkamilll/Hangman.git
cd Hangman
```
1. Open `index.html` in any modern browser.
2. Pick **Online 2P** (enter your name and create or join a room; requires internet) or **Local 2P** (enter names and start; works offline).

### Deploy
Includes `netlify.toml` with security headers ready for static hosting:
1. Push to GitHub or upload the folder to Netlify, GitHub Pages, or Vercel.
2. Leave the build command empty and set the publish directory to `.`.
3. Share your site URL or direct room invite links (`https://your-site.example/?room=CODE`).

---

## 📁 Project Structure

```text
Hangman/
├── index.html    # Layout, lobby, scoreboard, SVG gallows, and modals
├── style.css     # Dark neon styling, responsive layout, and animations
├── script.js     # Game logic, MQTT multiplayer, and Web Audio synth
├── netlify.toml  # Static deploy config and security headers
└── README.md     # Documentation
```

---

## 📄 License

Licensed under the ISC License. Created by [Kamil](https://github.com/kkamilll).
