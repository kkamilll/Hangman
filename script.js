// ──────────────────────────────────────────────────────────
//  MODERN HANGMAN – CUSTOM SECRET WORD GAME ENGINE
// ──────────────────────────────────────────────────────────

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const MAX_MISTAKES = 9;
const SHARE_XOR_KEY = "H4NGM4N_CYB3R";

// Game State
let secretWord = "";
let secretCategory = "";
let hiddenWord = [];
let mistakes = 0;
let gameInProgress = false;
let hintUsed = false;
let soundEnabled = true;
let isSharedGame = false;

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
//  Online Link Encoding / Decoding (URL-Safe Obfuscated)
// ──────────────────────────────────────────────────────────
function xorBytes(bytes) {
  const keyBytes = new TextEncoder().encode(SHARE_XOR_KEY);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
  }
  return out;
}

function encodeGameData(word, category) {
  const payload = JSON.stringify({ w: word, c: category || "" });
  const rawBytes = new TextEncoder().encode(payload);
  const xored = xorBytes(rawBytes);
  let binary = "";
  xored.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeGameData(token) {
  try {
    if (!token || typeof token !== "string" || token.length > 512) return null;
    let base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4 !== 0) base64 += "=";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const rawBytes = xorBytes(bytes);
    const json = new TextDecoder().decode(rawBytes);
    const data = JSON.parse(json);

    if (!data || typeof data.w !== "string") return null;
    const word = data.w.trim().replace(/\s+/g, " ").toUpperCase().slice(0, 32);
    const letterCount = (word.match(/[A-Z]/g) || []).length;
    if (letterCount < 2) return null;

    const category =
      typeof data.c === "string"
        ? data.c.trim().replace(/\s+/g, " ").slice(0, 32)
        : "";

    return { word, category };
  } catch (e) {
    return null;
  }
}

function getSharedGameFromURL() {
  const params = new URLSearchParams(window.location.search);
  let token = params.get("g");
  if (!token && window.location.hash.startsWith("#g=")) {
    token = decodeURIComponent(window.location.hash.slice(3));
  }
  if (!token) return null;
  return decodeGameData(token);
}

function clearGameURL() {
  try {
    if (window.location.search || window.location.hash) {
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, "", cleanUrl);
    }
  } catch (e) {
    // Ignore history API restrictions on file:// URLs
  }
}

// ──────────────────────────────────────────────────────────
//  Modal Setup
// ──────────────────────────────────────────────────────────
function hideShareResult() {
  const shareBox = document.getElementById("share-result");
  if (shareBox) shareBox.classList.add("hidden");
}

function initModal() {
  const catInput = document.getElementById("kategoria-input");
  const catCounter = document.getElementById("cat-counter");
  const wordInput = document.getElementById("haslo-input");
  const wordCounter = document.getElementById("char-counter");

  if (catInput && catCounter) {
    catInput.value = "";
    catCounter.textContent = "0/32";
    catInput.oninput = () => {
      catCounter.textContent = `${catInput.value.length}/32`;
      hideShareResult();
    };
    catInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (wordInput) wordInput.focus();
      }
    };
  }

  if (wordInput && wordCounter) {
    wordInput.value = "";
    wordCounter.textContent = "0/32";
    wordInput.oninput = () => {
      wordCounter.textContent = `${wordInput.value.length}/32`;
      hideShareResult();
    };
    wordInput.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        startGame();
      }
    };
  }

  hideShareResult();
  if (catInput) {
    setTimeout(() => catInput.focus(), 100);
  }
}

function validateGameInputs() {
  const catInput = document.getElementById("kategoria-input");
  const wordInput = document.getElementById("haslo-input");

  const category = catInput
    ? catInput.value.trim().replace(/\s+/g, " ").slice(0, 32)
    : "";
  const word = wordInput
    ? wordInput.value.trim().replace(/\s+/g, " ").toUpperCase().slice(0, 32)
    : "";

  const letterCount = (word.match(/[A-Z]/g) || []).length;
  if (!word || letterCount < 2) {
    pulseError(wordInput);
    playSound("wrong");
    if (wordInput) wordInput.focus();
    return null;
  }

  return { word, category };
}

// ──────────────────────────────────────────────────────────
//  Online Share Link Generator
// ──────────────────────────────────────────────────────────
function createShareLink() {
  getAudioContext();
  const validated = validateGameInputs();
  if (!validated) return;

  const token = encodeGameData(validated.word, validated.category);
  const baseUrl = window.location.href.split("?")[0].split("#")[0];
  const shareUrl = `${baseUrl}?g=${token}`;

  const shareBox = document.getElementById("share-result");
  const shareInput = document.getElementById("share-link-input");
  const feedback = document.getElementById("share-feedback");

  if (shareInput) shareInput.value = shareUrl;
  if (shareBox) shareBox.classList.remove("hidden");

  playSound("correct");
  copyTextToClipboard(shareUrl).then((copied) => {
    if (feedback) {
      feedback.textContent = copied
        ? "Link copied! Send it to a friend:"
        : "Your challenge link is ready:";
    }
  });
}

function copyShareLink() {
  getAudioContext();
  const shareInput = document.getElementById("share-link-input");
  const btnCopy = document.getElementById("btn-copy-link");
  const feedback = document.getElementById("share-feedback");
  if (!shareInput || !shareInput.value) return;

  playSound("click");
  copyTextToClipboard(shareInput.value).then((copied) => {
    if (copied && btnCopy) {
      btnCopy.textContent = "COPIED ✓";
      if (feedback) feedback.textContent = "Link copied! Send it to a friend:";
      setTimeout(() => {
        btnCopy.textContent = "COPY";
      }, 1800);
    } else {
      shareInput.select();
    }
  });
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (e) {
    // Fallback below
  }

  try {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(temp);
    return ok;
  } catch (e) {
    return false;
  }
}

// ──────────────────────────────────────────────────────────
//  Game Launcher
// ──────────────────────────────────────────────────────────
function startGame() {
  getAudioContext();
  const validated = validateGameInputs();
  if (!validated) return;

  secretWord = validated.word;
  secretCategory = validated.category;
  isSharedGame = false;
  clearGameURL();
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

  updateCategoryUI();
  updateMistakesUI();
  updateHintButton();
  renderWord(false);
  renderKeyboard();
}

function updateCategoryUI() {
  const badge = document.getElementById("category-badge");
  const valueEl = document.getElementById("category-value");
  if (!badge || !valueEl) return;

  if (secretCategory) {
    valueEl.textContent = secretCategory;
    badge.classList.remove("hidden");
  } else {
    valueEl.textContent = "";
    badge.classList.add("hidden");
  }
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

  klaw.innerHTML = "";

  const card = document.createElement("div");
  card.className = `wynik-card ${victory ? "win" : "lose"}`;

  const emojiEl = document.createElement("div");
  emojiEl.className = "wynik-emoji";
  emojiEl.textContent = emoji;

  const msgEl = document.createElement("div");
  msgEl.className = "wynik-msg";
  msgEl.style.color = color;
  msgEl.textContent = msg;

  const wordEl = document.createElement("div");
  wordEl.className = "wynik-haslo";
  wordEl.textContent = secretWord;

  const actionsEl = document.createElement("div");
  actionsEl.className = "wynik-actions";

  const playAgainBtn = document.createElement("button");
  playAgainBtn.type = "button";
  playAgainBtn.className = "btn-action primary";
  playAgainBtn.textContent = isSharedGame ? "CREATE YOUR OWN" : "PLAY AGAIN";
  playAgainBtn.onclick = resetGame;

  actionsEl.appendChild(playAgainBtn);
  card.appendChild(emojiEl);
  card.appendChild(msgEl);
  card.appendChild(wordEl);
  card.appendChild(actionsEl);
  klaw.appendChild(card);
}

function revealFullWordOnLoss() {
  const container = document.getElementById("rozw");
  if (!container) return;

  const boxes = container.querySelectorAll(".letter-box");
  let charIdx = 0;
  const letterChars = Array.from(secretWord).filter((c) => ALPHABET.includes(c));

  boxes.forEach((box) => {
    if (!box.classList.contains("symbol")) {
      if (!box.classList.contains("revealed")) {
        box.textContent = letterChars[charIdx] || "";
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
  isSharedGame = false;
  clearGameURL();

  document.getElementById("game").classList.add("hidden");
  const modal = document.getElementById("modal-overlay");
  modal.style.display = "flex";

  initModal();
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

  const shared = getSharedGameFromURL();
  if (shared) {
    secretWord = shared.word;
    secretCategory = shared.category;
    isSharedGame = true;
    document.getElementById("modal-overlay").style.display = "none";
    document.getElementById("game").classList.remove("hidden");
    initGame();
  } else if (window.location.search.includes("g=") || window.location.hash.includes("g=")) {
    clearGameURL();
  }
});
