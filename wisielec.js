// ──────────────────────────────────────────
//  Bank słów podzielony na kategorie
// ──────────────────────────────────────────
const KATEGORIE = {
  "🌍 Kraje": [
    "POLSKA", "NIEMCY", "FRANCJA", "WŁOCHY", "JAPONIA",
    "BRAZYLIA", "KANADA", "AUSTRALIA", "MEKSYK", "ARGENTYNA",
    "EGIPT", "INDIE", "CHINY", "PORTUGALIA", "SZWECJA"
  ],
  "🦁 Zwierzęta": [
    "SŁOŃ", "ŻYRAFA", "PINGWIN", "KROKODYL", "GEPARD",
    "DELFIN", "NIEDŹWIEDŹ", "KANGUR", "LAMPART", "HIPOPOTAM",
    "STRUŚ", "KAMELEON", "PAPUGA", "REKIN", "GORYL"
  ],
  "⚽ Sport": [
    "PIŁKANOŻNA", "KOSZYKÓWKA", "SIATKÓWKA", "TENIS", "PŁYWANIE",
    "BOKS", "KARATE", "GIMNASTYKA", "ŁYŻWIARSTWO", "KOLARSTWO",
    "JUDO", "STRZELECTWO", "WIOŚLARSTWO", "TRIATHLON", "SZERMIERKA"
  ],
  "🍕 Jedzenie": [
    "PIZZA", "SPAGHETTI", "HAMBURGER", "SUSHI", "TIRAMISU",
    "PIEROGI", "BIGOS", "GOULASH", "HUMMUS", "PAELLA",
    "RAMEN", "TACOS", "LASAGNA", "KEBAB", "CROISSANT"
  ],
  "💻 Technologia": [
    "KOMPUTER", "INTERNET", "SMARTFON", "PROCESOR", "ALGORYTM",
    "SZTUCZNAINTELIGENCJA", "PROGRAMOWANIE", "KLAWIATURA", "BLUETOOTH", "SATELITA",
    "BATERYJKA", "ROUTER", "MONITOR", "DRUKARKA", "PENDRIVE"
  ],
  "🎬 Film": [
    "AVENGERS", "TITANIC", "GLADIATOR", "INTERSTELLAR", "MATRIX",
    "DIUNY", "BATMAN", "SPIDERMAN", "INCEPTION", "AVATAR",
    "TERMINATOR", "SHREK", "RATATOUILLE", "CASABLANCA", "JAWS"
  ]
};

// ──────────────────────────────────────────
//  Stan gry
// ──────────────────────────────────────────
const ALFABET = "AĄBCĆDEĘFGHIJKLŁMNŃOÓPQRSŚTUVWXYZŹŻ";
const MAX_BLEDOW = 9;

let haslo = "";
let ukryteHaslo = [];
let bledy = 0;
let aktywneKategoria = null;
let wybranaKategoria = null;
let gryWToku = false;

// ──────────────────────────────────────────
//  Inicjalizacja modalu
// ──────────────────────────────────────────
function initModal() {
  const grid = document.getElementById("kategorie");
  grid.innerHTML = "";

  Object.keys(KATEGORIE).forEach((kat) => {
    const btn = document.createElement("button");
    btn.className = "kat-btn";
    btn.textContent = kat;
    btn.id = "kat-" + kat;
    btn.onclick = () => selectKategoria(kat, btn);
    grid.appendChild(btn);
  });
}

function switchTab(tab) {
  document.getElementById("tab-custom").classList.toggle("active", tab === "custom");
  document.getElementById("tab-random").classList.toggle("active", tab === "random");
  document.getElementById("panel-custom").classList.toggle("hidden", tab !== "custom");
  document.getElementById("panel-random").classList.toggle("hidden", tab !== "random");
  wybranaKategoria = null;
}

function selectKategoria(kat, btn) {
  document.querySelectorAll(".kat-btn").forEach((b) => b.classList.remove("selected"));
  btn.classList.add("selected");
  wybranaKategoria = kat;
}

// ──────────────────────────────────────────
//  Start gry
// ──────────────────────────────────────────
function startGame() {
  const customTab = document.getElementById("tab-custom").classList.contains("active");

  if (customTab) {
    const val = document.getElementById("haslo-input").value.trim().toUpperCase();
    if (!val || val.length < 2) {
      pulseError(document.getElementById("haslo-input"));
      return;
    }
    haslo = val;
    aktywneKategoria = null;
  } else {
    if (!wybranaKategoria) {
      pulseError(document.getElementById("kategorie"));
      return;
    }
    const lista = KATEGORIE[wybranaKategoria];
    haslo = lista[Math.floor(Math.random() * lista.length)];
    aktywneKategoria = wybranaKategoria;
  }

  // Ukryj modal, pokaż grę
  document.getElementById("modal-overlay").style.display = "none";
  document.getElementById("game").classList.remove("hidden");

  initGame();
}

function pulseError(el) {
  el.style.transition = "box-shadow 0.1s";
  el.style.boxShadow = "0 0 0 3px rgba(255,0,119,0.6)";
  setTimeout(() => { el.style.boxShadow = ""; }, 600);
}

// ──────────────────────────────────────────
//  Inicjalizacja planszy gry
// ──────────────────────────────────────────
function initGame() {
  bledy = 0;
  gryWToku = true;

  // Ukryj wszystkie części wisielca
  for (let i = 0; i <= 8; i++) {
    const p = document.getElementById("p" + i);
    if (p) {
      p.classList.remove("show");
      p.style.visibility = "hidden";
    }
  }

  // Zbuduj ukryte hasło
  ukryteHaslo = Array.from(haslo).map((c) => (c === " " ? " " : "_"));

  // Licznik i pasek
  updateBledyUI();

  // Kategoria
  const katLabel = document.getElementById("kategoria-label");
  katLabel.textContent = aktywneKategoria ? "Kategoria: " + aktywneKategoria : "";

  // Wyświetl słowo
  renderSłowo();

  // Klawiatura
  const klaw = document.getElementById("klawiatura");
  klaw.innerHTML = "";
  ALFABET.split("").forEach((litera, i) => {
    const div = document.createElement("div");
    div.className = "liter";
    div.id = "l" + i;
    div.textContent = litera;
    div.setAttribute("role", "button");
    div.setAttribute("aria-label", "Litera " + litera);
    div.setAttribute("tabindex", "0");
    div.onclick = () => sprawdz(i);
    div.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") sprawdz(i); };
    klaw.appendChild(div);
  });
}

// ──────────────────────────────────────────
//  Sprawdzenie litery
// ──────────────────────────────────────────
function sprawdz(nr) {
  if (!gryWToku) return;
  const litera = ALFABET[nr];
  const el = document.getElementById("l" + nr);

  if (el.classList.contains("correct") || el.classList.contains("wrong")) return;

  if (haslo.includes(litera)) {
    el.classList.add("correct");

    let trafilismy = false;
    for (let i = 0; i < haslo.length; i++) {
      if (haslo[i] === litera) {
        ukryteHaslo[i] = litera;
        trafilismy = true;
      }
    }

    if (trafilismy) renderSłowo(true);

    if (!ukryteHaslo.includes("_")) {
      gryWToku = false;
      setTimeout(() => koniec(true), 500);
    }
  } else {
    el.classList.add("wrong");
    pokazCzesc(bledy);
    bledy++;
    updateBledyUI();
    if (bledy >= MAX_BLEDOW) {
      gryWToku = false;
      setTimeout(() => koniec(false), 500);
    }
  }
}

// ──────────────────────────────────────────
//  UI – renderowanie
// ──────────────────────────────────────────
function renderSłowo(animate = false) {
  const rozw = document.getElementById("rozw");

  if (animate) {
    rozw.style.transform = "scale(1.04)";
    setTimeout(() => { rozw.style.transform = ""; }, 200);
  }

  rozw.textContent = ukryteHaslo.join(" ");
}

function updateBledyUI() {
  document.getElementById("licznik-bledow").textContent = bledy;
  const procent = (bledy / MAX_BLEDOW) * 100;
  document.getElementById("progress-bar").style.width = procent + "%";

  // Kolor licznika
  const val = document.getElementById("licznik-bledow");
  if (bledy <= 3) val.style.color = "var(--green)";
  else if (bledy <= 6) val.style.color = "var(--cyan)";
  else val.style.color = "var(--pink)";
}

function pokazCzesc(nr) {
  const p = document.getElementById("p" + nr);
  if (p) {
    p.style.visibility = "visible";
    p.classList.add("show");
  }
}

// ──────────────────────────────────────────
//  Koniec gry
// ──────────────────────────────────────────
function koniec(wygrana) {
  const klaw = document.getElementById("klawiatura");
  const kolor = wygrana ? "var(--green)" : "var(--pink)";
  const emoji = wygrana ? "🎉" : "💀";
  const msg = wygrana ? "ZWYCIĘSTWO!" : "GAME OVER";

  // Jeśli przegrana – pokaż hasło
  if (!wygrana) {
    document.getElementById("rozw").textContent = haslo;
    document.getElementById("rozw").style.color = "var(--pink)";
  }

  klaw.innerHTML = `
    <div class="wynik-overlay">
      <div class="wynik-emoji">${emoji}</div>
      <div class="wynik-msg" style="color: ${kolor}; text-shadow: 0 0 20px ${kolor}">
        ${msg}
      </div>
      <div class="wynik-haslo">
        Hasło: <strong>${haslo}</strong>
      </div>
      <button class="btn-zagraj" id="btn-zagraj-ponownie"
        style="background: linear-gradient(135deg, ${kolor}, var(--purple)); color: #000;"
        onclick="resetGame()">
        ▶ ZAGRAJ PONOWNIE
      </button>
    </div>`;
}

// ──────────────────────────────────────────
//  Reset
// ──────────────────────────────────────────
function resetGame() {
  // Resetuj rozw kolor
  document.getElementById("rozw").style.color = "";

  // Pokaż modal, ukryj grę
  document.getElementById("game").classList.add("hidden");
  document.getElementById("modal-overlay").style.display = "";

  // Wyczyść input
  document.getElementById("haslo-input").value = "";
  wybranaKategoria = null;
  document.querySelectorAll(".kat-btn").forEach((b) => b.classList.remove("selected"));

  // Ustaw tab na custom
  switchTab("custom");
}

// ──────────────────────────────────────────
//  Obsługa klawiatury fizycznej
// ──────────────────────────────────────────
document.addEventListener("keydown", (e) => {
  if (!gryWToku) return;
  const key = e.key.toUpperCase();
  const idx = ALFABET.indexOf(key);
  if (idx !== -1) sprawdz(idx);
});

// ──────────────────────────────────────────
//  Start
// ──────────────────────────────────────────
window.onload = () => {
  initModal();
};
