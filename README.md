<div align="center">

# ⚡ Hangman

**A clean, responsive 2-player digital edition of the classic word game *Hangman***  
Play **online 1v1 with a friend** or **locally on one device** directly in your browser — zero backend required.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![MQTT](https://img.shields.io/badge/Online-MQTT_over_WSS-660066?style=flat-square)
![Zero Backend](https://img.shields.io/badge/Backend-None-10b981?style=flat-square)

</div>

---

## 🎮 About the Game

**Hangman** is a fast-paced 1v1 browser word duel built with pure HTML, CSS, and Vanilla JavaScript. Players take turns setting an optional **category** and a **secret word** while the other player tries to guess it letter by letter before running out of **9 mistakes**.

✏️ **Setter** · 🔍 **Guesser** · 🏆 **Live Scoreboard**

---

## 🕹️ Game Modes

- 🌐 **Online 2P (MQTT over WebSockets)** — play 1v1 with a friend across Wi-Fi or 4G/5G on any static host (**Netlify**, **GitHub Pages**, **Vercel**) with no backend server or accounts:
  - **Create Room** generates a 5-character room code and a direct **Invite Link** (`?room=CODE`) that auto-fills the join screen.
  - Uses public WebSocket MQTT brokers (`broker.emqx.io` with automatic failover to `broker.hivemq.com`).
  - Real-time synced secret words, letter guesses, hints, live spectate view for the setter, automatic setter/guesser role swap between rounds, disconnect detection, and synced **Reset Match** (resets scores to `0–0` for both players).
- 👥 **Local 2P** — classic pass-and-play on a single device with custom player names and round-by-round score tracking *(works offline)*.

---

## ✨ Features

- ⚡ **Neon SVG Gallows & Progress Bar** — 9 progressive glowing SVG figure parts with a real-time mistake counter (`0/9`) and progress bar.
- 🏷️ **Custom Category & Secret Word** — set any optional category and secret word (`A–Z`, up to 32 characters) with live character counters.
- 💡 **Smart Hint System** — 1 hint per round that reveals an unguessed letter when the guesser gets stuck.
- 📊 **Live Scoreboard & Role Swap** — tracks round numbers and scores across rounds while automatically swapping setter and guesser roles.
- 🎛️ **Quick Top-Bar Controls** — **Sound Mute** (saved in `localStorage`), **Hint** (`💡`), **Mistake Counter** (`💀`), **Reset Match** (`🔄`), and **Exit to Menu** (`✕`).
- 🔊 **Procedural Web Audio SFX** — synthesized sound effects for clicks, correct letters, wrong guesses, hints, victory fanfare, and defeat (no external audio files).
- 🎊 **Visual Polish** — cyber dark neon UI, responsive layout for desktop and mobile, and a Canvas confetti celebration on round win.

---

## 📜 Rules & Gameplay

### 🎯 Objective
Outscore your opponent across rounds by guessing their secret words within **9 mistakes** — or stumping them with clever words of your own.

### 🔄 Round Flow
1. **Set the Word:** The **Setter** enters an optional **Category** and a **Secret Word** (`A–Z`) and clicks **START ROUND**.
2. **Guess Letters:** The **Guesser** picks letters using the on-screen keyboard (or physical keyboard).
   - **Correct letter:** reveals all matching tiles in the word.
   - **Wrong letter:** adds `+1` mistake and draws the next neon part of the Hangman figure.
   - **Hint (`💡`):** may be used once per round to reveal a random hidden letter.
3. **Round End & Role Swap:**
   - Guessing the full word before reaching **9 mistakes** awards a point to the **Guesser**.
   - Reaching **9/9 mistakes** reveals the word and awards a point to the **Setter**.
   - Roles swap automatically for the next round!

### ⌨️ Controls

| Action | Input |
| :--- | :--- |
| **Guess Letter** | Click on-screen A–Z keyboard or press `A–Z` on your keyboard |
| **Use Hint** | Click **💡 Hint** (1 per round) |
| **Toggle Sound** | Click **🔊 / 🔇** in the top bar |
| **Reset Score / Exit** | Click **🔄 Reset** or **✕ Exit** in the top bar |

---

## 🚀 Getting Started & Deployment

The project is 100% static HTML, CSS, and Vanilla JavaScript — no build step, package installation, or backend server required.

### Play Locally
```bash
git clone https://github.com/kkamilll/hangman.git
cd hangman
```
1. Open `index.html` in any modern browser.
2. Select a mode:
   - **Online 2P**: enter your name, then click **CREATE ROOM** to share a code/link or **JOIN ROOM** with a friend's code *(requires internet access for MQTT over WSS)*.
   - **Local 2P**: enter player names and click **START MATCH** *(works offline)*.

### Deploy (Netlify / GitHub Pages / Vercel)
Ready for static hosting with `netlify.toml` (including security headers) already configured:
1. Push the repository to GitHub (or drag-and-drop the folder into [Netlify Drop](https://app.netlify.com/drop)).
2. Configure your host with **no build command** and publish directory `.` (repository root).
3. Share the deployed URL — friends can join directly via invite links (`https://your-site.example/?room=CODE`).

---

## 🗂️ Project Structure

```text
Hangman/
├── index.html    # Semantic HTML5 layout, lobby, scoreboard, SVG gallows & modals
├── style.css     # Dark neon theme, responsive layout & animations
├── script.js     # Game engine, MQTT WebSocket multiplayer & Web Audio synth
├── netlify.toml  # Netlify static deploy config & security headers
└── README.md     # Documentation, rules & deployment guide
```

---

<div align="center">
  Built as a modern digital edition of the classic word game <strong>Hangman</strong> ⚡
</div>
