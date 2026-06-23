const app = document.getElementById("app");

const WORDS = {
  "Party": [
    "Bierpong", "Karaoke", "Tanzen", "Konfetti", "DJ", "Cocktail",
    "Hausparty", "Disco", "Festival", "Shots", "Geburtstag", "Musikbox"
  ],
  "Alltag": [
    "Zahnbürste", "Bus", "Kühlschrank", "Schlüssel", "Handy", "Pizza",
    "Wecker", "Kaffee", "Rucksack", "Bett", "Supermarkt", "Regenschirm"
  ],
  "Schweiz": [
    "Matterhorn", "Fondue", "Zürich", "SBB", "Schokolade", "Raclette",
    "Bern", "Migros", "See", "Skifahren", "Alpen", "Toblerone"
  ],
  "Sport": [
    "Fussball", "Tennis", "Ski", "Basketball", "Fitness", "Schwimmen",
    "Volleyball", "Joggen", "Yoga", "Boxen", "Eishockey", "Velofahren"
  ],
  "Filme & Serien": [
    "Harry Potter", "Star Wars", "Netflix", "Tatort", "Avatar", "Batman",
    "Disney", "Friends", "James Bond", "Shrek", "Marvel", "Game of Thrones"
  ]
};

let state = {};
let timerInterval = null;
let secondsLeft = 180;

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function shuffled(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function renderSetup() {
  clearInterval(timerInterval);

  app.innerHTML = `
    <section class="panel">
      <div class="logo">🍺 Bierpong Pro</div>
      <p class="muted">Imposter als Pass-the-Phone-Partyspiel.</p>

      <label for="players">Anzahl Spielende</label>
      <select id="players">
        ${Array.from({ length: 10 }, (_, i) => `<option value="${i + 3}">${i + 3}</option>`).join("")}
      </select>

      <label for="imposters">Anzahl Imposter</label>
      <select id="imposters">
        <option value="1">1</option>
        <option value="2">2</option>
      </select>

      <label for="category">Wortkategorie</label>
      <select id="category">
        ${Object.keys(WORDS).map(category => `<option value="${category}">${category}</option>`).join("")}
      </select>

      <button type="button" onclick="startGame()">Spiel starten</button>

      <p class="footer-note">Funktioniert offline und kann als App installiert werden.</p>
    </section>
  `;
}

function startGame() {
  const players = Number(document.getElementById("players").value);
  const imposterCount = Number(document.getElementById("imposters").value);
  const category = document.getElementById("category").value;
  const word = randomItem(WORDS[category]);
  const imposters = shuffled(Array.from({ length: players }, (_, i) => i)).slice(0, imposterCount);

  state = {
    players,
    imposterCount,
    category,
    word,
    imposters,
    currentPlayer: 0
  };

  renderPassScreen();
}

function renderPassScreen() {
  const playerNumber = state.currentPlayer + 1;

  app.innerHTML = `
    <section class="panel">
      <span class="badge">Person ${playerNumber} von ${state.players}</span>
      <h2 style="margin-top:14px;">Handy weitergeben</h2>
      <p class="muted">Nur Person ${playerNumber} darf die nächste Karte anschauen.</p>

      <div class="card hidden-card" onclick="revealRole()">
        <div>
          <div class="big">🎴</div>
          <h3>Karte antippen</h3>
          <p class="muted">Halte deine Rolle geheim.</p>
        </div>
      </div>
    </section>
  `;
}

function revealRole() {
  const isImposter = state.imposters.includes(state.currentPlayer);

  app.innerHTML = `
    <section class="panel">
      <span class="badge">Person ${state.currentPlayer + 1}</span>
      <h2 style="margin-top:14px;">Deine Rolle</h2>

      <div class="card">
        <div>
          <div class="big">${isImposter ? "🕵️" : "✅"}</div>
          <h2>${isImposter ? "Du bist Imposter" : "Du bist Crew"}</h2>
          <p>
            ${
              isImposter
                ? "Du kennst das geheime Wort nicht. Versuche unauffällig mitzuspielen."
                : `Das geheime Wort ist:<br><span class="big word">${state.word}</span>`
            }
          </p>
        </div>
      </div>

      <button type="button" onclick="nextPlayer()">Verstanden</button>
    </section>
  `;
}

function nextPlayer() {
  state.currentPlayer += 1;

  if (state.currentPlayer >= state.players) {
    renderDiscussion();
  } else {
    renderPassScreen();
  }
}

function renderDiscussion() {
  secondsLeft = 180;
  clearInterval(timerInterval);

  app.innerHTML = `
    <section class="panel">
      <h2>Diskussion</h2>
      <p class="muted">Alle haben ihre Rolle gesehen. Diskutiert und findet die Imposter.</p>

      <label for="timerSelect">Optionaler Timer</label>
      <select id="timerSelect" onchange="previewTimer()">
        <option value="0">Ohne Timer</option>
        <option value="60">1 Minute</option>
        <option value="180" selected>3 Minuten</option>
        <option value="300">5 Minuten</option>
        <option value="600">10 Minuten</option>
      </select>

      <div id="timer" class="timer">03:00</div>

      <div class="row">
        <button type="button" onclick="startTimer()">Start</button>
        <button type="button" class="secondary" onclick="pauseTimer()">Pause</button>
      </div>

      <button type="button" class="danger" onclick="renderSolution()">Auflösen</button>
    </section>
  `;
}

function previewTimer() {
  const selected = Number(document.getElementById("timerSelect").value);
  secondsLeft = selected;
  updateTimerDisplay();
}

function startTimer() {
  clearInterval(timerInterval);
  secondsLeft = Number(document.getElementById("timerSelect").value);

  if (secondsLeft === 0) {
    updateTimerDisplay();
    return;
  }

  updateTimerDisplay();

  timerInterval = setInterval(() => {
    secondsLeft -= 1;
    updateTimerDisplay();

    if (secondsLeft <= 0) {
      clearInterval(timerInterval);
      navigator.vibrate?.([250, 120, 250]);
      alert("Zeit abgelaufen!");
    }
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
}

function updateTimerDisplay() {
  const timer = document.getElementById("timer");
  if (!timer) return;

  if (secondsLeft === 0) {
    timer.textContent = "∞";
    return;
  }

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  timer.textContent = `${minutes}:${seconds}`;
}

function renderSolution() {
  clearInterval(timerInterval);

  app.innerHTML = `
    <section class="panel">
      <h2>Auflösung</h2>

      <div class="card">
        <div>
          <p class="muted">Geheimes Wort</p>
          <div class="big word">${state.word}</div>
        </div>
      </div>

      <h3>Imposter</h3>
      <ul class="reveal-list">
        ${state.imposters.map(index => `<li>Person ${index + 1}</li>`).join("")}
      </ul>

      <button type="button" onclick="renderSetup()">Neue Runde</button>
    </section>
  `;
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => {
      console.warn("Service Worker konnte nicht registriert werden:", error);
    });
  });
}

renderSetup();
