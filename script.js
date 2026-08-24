// ──────────────────────────────────────────────────────────
//  MODERN HANGMAN – CUSTOM SECRET WORD GAME ENGINE
// ──────────────────────────────────────────────────────────

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MAX_MISTAKES = 9;

// Game State
let secretWord = "";
let hiddenWord = [];
let mistakes = 0;
let gameInProgress = false;
let hintUsed = false;
let soundEnabled = true;

// ──────────────────────────────────────────────────────────
//  Web Audio API – Procedural Sound Synthesizer
// ──────────────────────────────────────────────────────────
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === "click") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.035);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === "correct") {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.035);
        gain.gain.setValueAtTime(0.09, now + i * 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.035);
        osc.stop(now + 0.26);
      });
    } else if (type === "wrong") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.16);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } else if (type === "hint") {
      [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);
        gain.gain.setValueAtTime(0.1, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.2);
      });
    } else if (type === "win") {
      const notes = [
        { f: 523.25, d: 0.1, t: 0 },
        { f: 659.25, d: 0.1, t: 0.1 },
        { f: 783.99, d: 0.1, t: 0.2 },
        { f: 1046.50, d: 0.35, t: 0.3 }
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.f, now + n.t);
        gain.gain.setValueAtTime(0.15, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      });
    } else if (type === "lose") {
      [220, 207.65, 196, 185].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.1, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.2);
      });
    }
  } catch (e) {
    console.warn("Audio error:", e);
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem("wisielec_sound", soundEnabled ? "1" : "0");
  updateSoundButton();
  if (soundEnabled) {
    getAudioContext();
    playSound("click");
  }
}

function updateSoundButton() {
  const btn = document.getElementById("btn-sound");
  const icon = document.getElementById("sound-icon");
  if (btn) {
    if (icon) icon.textContent = soundEnabled ? "🔊" : "🔇";
    else btn.textContent = soundEnabled ? "🔊" : "🔇";
    btn.classList.toggle("muted", !soundEnabled);
    btn.setAttribute("title", soundEnabled ? "Sound enabled (Click to mute)" : "Sound muted (Click to unmute)");
  }
}

function loadSoundPreference() {
  try {
    const soundSaved = localStorage.getItem("wisielec_sound");
    if (soundSaved !== null) {
      soundEnabled = soundSaved === "1";
    }
  } catch (e) {
    console.error("Error loading sound preference:", e);
  }
  updateSoundButton();
}

// ──────────────────────────────────────────────────────────
//  Modal Setup
// ──────────────────────────────────────────────────────────
function initModal() {
  const input = document.getElementById("haslo-input");
  const counter = document.getElementById("char-counter");
  if (input && counter) {
    input.value = "";
    input.oninput = () => {
      counter.textContent = `${input.value.length}/32`;
    };
    input.onkeydown = (e) => {
      if (e.key === "Enter") startGame();
    };
    setTimeout(() => input.focus(), 100);
  }
}

// ──────────────────────────────────────────────────────────
//  Game Launcher
// ──────────────────────────────────────────────────────────
function startGame() {
  getAudioContext();
  const input = document.getElementById("haslo-input");
  const val = input.value.trim().toUpperCase();

  const letterCount = (val.match(/[A-Z]/gi) || []).length;
  if (!val || letterCount < 2) {
    pulseError(input);
    playSound("wrong");
    return;
  }

  secretWord = val;
  playSound("click");

  document.getElementById("modal-overlay").style.display = "none";
  document.getElementById("game").classList.remove("hidden");

  initGame();
}

function pulseError(el) {
  if (!el) return;
  el.classList.add("shake-error");
  setTimeout(() => el.classList.remove("shake-error"), 500);
}

// ──────────────────────────────────────────────────────────
//  Game Board Setup
// ──────────────────────────────────────────────────────────
function initGame() {
  mistakes = 0;
  gameInProgress = true;
  hintUsed = false;

  stopConfetti();

  // Reset hangman SVG pieces
  for (let i = 0; i <= 8; i++) {
    const p = document.getElementById("p" + i);
    if (p) {
      p.classList.remove("show");
      p.style.visibility = "hidden";
    }
  }

  // Construct hidden word array
  hiddenWord = Array.from(secretWord).map((c) => {
    if (ALPHABET.includes(c)) return "_";
    return c;
  });

  updateMistakesUI();
  updateHintButton();
  renderWord(false);
  renderKeyboard();
}

// ──────────────────────────────────────────────────────────
//  Word Tiles Board
// ──────────────────────────────────────────────────────────
function renderWord(animate = false) {
  const container = document.getElementById("rozw");
  if (!container) return;

  container.innerHTML = "";

  const words = secretWord.split(" ");
  const maxWordLen = words.reduce((max, w) => Math.max(max, w.length), 0);
  container.classList.toggle("compact", maxWordLen >= 8 && maxWordLen < 13);
  container.classList.toggle("ultra-compact", maxWordLen >= 13);

  let globalCharIndex = 0;

  words.forEach((word) => {
    const wordGroup = document.createElement("div");
    wordGroup.className = "word-group";

    for (let i = 0; i < word.length; i++) {
      const charExpected = word[i];
      const charHidden = hiddenWord[globalCharIndex];

      const box = document.createElement("div");
      box.className = "letter-box";

      if (ALPHABET.includes(charExpected)) {
        if (charHidden !== "_") {
          box.textContent = charHidden;
          box.classList.add("revealed");
          if (animate) box.classList.add("pop");
        } else {
          box.textContent = "";
        }
      } else {
        box.textContent = charExpected;
        box.classList.add("symbol");
      }

      wordGroup.appendChild(box);
      globalCharIndex++;
    }

    container.appendChild(wordGroup);
    globalCharIndex++;
  });
}

// ──────────────────────────────────────────────────────────
//  Virtual Keyboard
// ──────────────────────────────────────────────────────────
function renderKeyboard() {
  const klaw = document.getElementById("klawiatura");
  if (!klaw) return;
  klaw.innerHTML = "";

  ALPHABET.split("").forEach((letter) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "key-btn";
    btn.id = "key-" + letter;
    btn.textContent = letter;
    btn.setAttribute("aria-label", "Letter " + letter);
    btn.onclick = () => {
      getAudioContext();
      guessLetter(letter);
    };
    klaw.appendChild(btn);
  });
}

// ──────────────────────────────────────────────────────────
//  Letter Guess Logic
// ──────────────────────────────────────────────────────────
function guessLetter(letter) {
  if (!gameInProgress) return;
  const keyBtn = document.getElementById("key-" + letter);

  if (keyBtn && (keyBtn.classList.contains("correct") || keyBtn.classList.contains("wrong"))) {
    return;
  }

  if (secretWord.includes(letter)) {
    if (keyBtn) keyBtn.classList.add("correct");
    playSound("correct");

    for (let i = 0; i < secretWord.length; i++) {
      if (secretWord[i] === letter) {
        hiddenWord[i] = letter;
      }
    }

    renderWord(true);

    if (!hiddenWord.includes("_")) {
      gameInProgress = false;
      setTimeout(() => endGame(true), 350);
    }
  } else {
    if (keyBtn) keyBtn.classList.add("wrong");
    playSound("wrong");

    showHangmanPart(mistakes);
    mistakes++;
    updateMistakesUI();

    if (mistakes >= MAX_MISTAKES) {
      gameInProgress = false;
      setTimeout(() => endGame(false), 450);
    }
  }
}

// ──────────────────────────────────────────────────────────
//  Hint System
// ──────────────────────────────────────────────────────────
function useHint() {
  if (!gameInProgress || hintUsed) return;

  getAudioContext();

  const unrevealed = [];
  for (let i = 0; i < secretWord.length; i++) {
    const l = secretWord[i];
    if (ALPHABET.includes(l) && hiddenWord[i] === "_" && !unrevealed.includes(l)) {
      unrevealed.push(l);
    }
  }

  if (unrevealed.length === 0) return;

  const hintLetter = unrevealed[Math.floor(Math.random() * unrevealed.length)];

  hintUsed = true;
  playSound("hint");

  updateHintButton();

  const hintStatus = document.getElementById("hint-status");
  if (hintStatus) {
    hintStatus.textContent = `💡 ${hintLetter}`;
    hintStatus.classList.add("show");
    setTimeout(() => hintStatus.classList.remove("show"), 2400);
  }

  guessLetter(hintLetter);
}

function updateHintButton() {
  const btn = document.getElementById("btn-hint");
  if (!btn) return;
  if (hintUsed) {
    btn.classList.add("disabled");
    btn.innerHTML = `<span>💡</span><span class="hint-count">0</span>`;
  } else {
    btn.classList.remove("disabled");
    btn.innerHTML = `<span>💡</span><span class="hint-count">1</span>`;
  }
}

// ──────────────────────────────────────────────────────────
//  UI Updates for Mistakes
// ──────────────────────────────────────────────────────────
function updateMistakesUI() {
  const val = document.getElementById("licznik-bledow");
  if (val) val.textContent = mistakes;

  const percent = (mistakes / MAX_MISTAKES) * 100;
  const bar = document.getElementById("progress-bar");
  if (bar) {
    bar.style.width = percent + "%";
    if (mistakes <= 3) {
      bar.style.background = "var(--neon-emerald)";
      bar.style.boxShadow = "0 0 8px var(--neon-emerald)";
    } else if (mistakes <= 6) {
      bar.style.background = "var(--neon-amber)";
      bar.style.boxShadow = "0 0 8px var(--neon-amber)";
    } else {
      bar.style.background = "var(--neon-crimson)";
      bar.style.boxShadow = "0 0 8px var(--neon-crimson)";
    }
  }

  if (val) {
    if (mistakes <= 3) val.style.color = "var(--neon-emerald)";
    else if (mistakes <= 6) val.style.color = "var(--neon-amber)";
    else val.style.color = "var(--neon-crimson)";
  }
}

function showHangmanPart(nr) {
  const p = document.getElementById("p" + nr);
  if (p) {
    p.style.visibility = "visible";
    p.classList.add("show");
  }
}

// ──────────────────────────────────────────────────────────
//  End Game Dialog
// ──────────────────────────────────────────────────────────
function endGame(victory) {
  const klaw = document.getElementById("klawiatura");
  const color = victory ? "var(--neon-emerald)" : "var(--neon-crimson)";
  const emoji = victory ? "🏆" : "💀";
  const msg = victory ? "VICTORY" : "GAME OVER";

  if (victory) {
    playSound("win");
    startConfetti();
  } else {
    playSound("lose");
    revealFullWordOnLoss();
  }

  klaw.innerHTML = `
    <div class="wynik-card ${victory ? 'win' : 'lose'}">
      <div class="wynik-emoji">${emoji}</div>
      <div class="wynik-msg" style="color: ${color}">${msg}</div>
      <div class="wynik-haslo">${secretWord}</div>
      <div class="wynik-actions">
        <button class="btn-action primary" onclick="resetGame()">
          PLAY AGAIN
        </button>
      </div>
    </div>`;
}

function revealFullWordOnLoss() {
  const container = document.getElementById("rozw");
  if (!container) return;

  const boxes = container.querySelectorAll(".letter-box");
  let charIdx = 0;
  const chars = Array.from(secretWord.replace(/\s+/g, ""));

  boxes.forEach((box) => {
    if (!box.classList.contains("symbol")) {
      if (!box.classList.contains("revealed")) {
        box.textContent = chars[charIdx] || "";
        box.classList.add("revealed", "missed");
      }
      charIdx++;
    }
  });
}

// ──────────────────────────────────────────────────────────
//  Reset / Return to Menu
// ──────────────────────────────────────────────────────────
function resetGame() {
  playSound("click");
  stopConfetti();

  document.getElementById("game").classList.add("hidden");
  const modal = document.getElementById("modal-overlay");
  modal.style.display = "flex";

  const input = document.getElementById("haslo-input");
  if (input) {
    input.value = "";
    document.getElementById("char-counter").textContent = "0/32";
    setTimeout(() => input.focus(), 100);
  }
}

// ──────────────────────────────────────────────────────────
//  Physical Keyboard
// ──────────────────────────────────────────────────────────
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  if (!gameInProgress) return;

  const key = e.key.toUpperCase();
  if (ALPHABET.includes(key)) {
    getAudioContext();
    guessLetter(key);
  } else if (e.key === "h" || e.key === "H" || e.key === "1") {
    useHint();
  }
});

// ──────────────────────────────────────────────────────────
//  Lightweight Confetti Engine (Cyber Palette)
// ──────────────────────────────────────────────────────────
let confettiActive = false;
let confettiAnimId = null;
const particles = [];
const CONFETTI_COLORS = ["#00F0FF", "#9D4EDD", "#00FF9D", "#FF2A5F", "#FFB800", "#FFFFFF"];

function startConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  particles.length = 0;

  for (let i = 0; i < 90; i++) {
    particles.push({
      x: canvas.width / 2 + (Math.random() - 0.5) * 200,
      y: canvas.height * 0.4 + (Math.random() - 0.5) * 100,
      vx: (Math.random() - 0.5) * 12,
      vy: (Math.random() - 0.8) * 14,
      size: Math.random() * 7 + 4,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      opacity: 1
    });
  }

  confettiActive = true;

  function render() {
    if (!confettiActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let alive = 0;
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.32;
      p.vx *= 0.98;
      p.rotation += p.rotSpeed;
      if (p.y > canvas.height * 0.6) p.opacity -= 0.018;

      if (p.opacity > 0 && p.y < canvas.height + 40) {
        alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
    });

    if (alive > 0 && confettiActive) {
      confettiAnimId = requestAnimationFrame(render);
    } else {
      stopConfetti();
    }
  }

  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
  render();
}

function stopConfetti() {
  confettiActive = false;
  if (confettiAnimId) {
    cancelAnimationFrame(confettiAnimId);
    confettiAnimId = null;
  }
  const canvas = document.getElementById("confetti-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

window.addEventListener("resize", () => {
  const canvas = document.getElementById("confetti-canvas");
  if (canvas && confettiActive) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
});

// ──────────────────────────────────────────────────────────
//  Bootstrap
// ──────────────────────────────────────────────────────────
window.addEventListener("DOMContentLoaded", () => {
  loadSoundPreference();
  initModal();
});
