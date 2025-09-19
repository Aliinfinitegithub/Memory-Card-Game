const gameBoard = document.getElementById("gameBoard");
const timerEl = document.getElementById("timer");
const scoreEl = document.getElementById("score");
const bestScoreEl = document.getElementById("bestScore");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const difficultySelect = document.getElementById("difficulty");
const winPopup = document.getElementById("winPopup");
const finalStats = document.getElementById("finalStats");
const modeToggle = document.getElementById("modeToggle");

let cardsEasy = ["🍎","🍌","🍇","🍓","🍊","🍍","🥝","🍉"];
let cardsMedium = [...cardsEasy, "🍒","🥑","🍋","🥥"];
let cardsHard = [...cardsMedium, "🥭","🍈","🥦","🌽","🥔","🥕"];

let flippedCards = [];
let matchedPairs = 0;
let score = 0;
let timer = 0;
let timerInterval;
let gridSize = "easy"; // default

// 🔹 Shuffle
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

// 🔹 Start game
function startGame() {
  gameBoard.innerHTML = "";
  flippedCards = [];
  matchedPairs = 0;
  score = 0;
  timer = 0;
  scoreEl.textContent = score;
  timerEl.textContent = timer;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timer++;
    timerEl.textContent = timer;
  }, 1000);

  let cardSet;
  if (gridSize === "easy") {
    cardSet = [...cardsEasy, ...cardsEasy];
    gameBoard.style.gridTemplateColumns = "repeat(4, 100px)";
  } else if (gridSize === "medium") {
    cardSet = [...cardsMedium, ...cardsMedium];
    gameBoard.style.gridTemplateColumns = "repeat(6, 100px)";
  } else {
    cardSet = [...cardsHard, ...cardsHard];
    gameBoard.style.gridTemplateColumns = "repeat(6, 100px)";
  }

  const shuffledCards = shuffle(cardSet);

  shuffledCards.forEach((emoji) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.emoji = emoji;

    const front = document.createElement("div");
    front.classList.add("front");
    front.textContent = "?";

    const back = document.createElement("div");
    back.classList.add("back");
    back.textContent = emoji;

    card.appendChild(front);
    card.appendChild(back);
    card.addEventListener("click", flipCard);

    gameBoard.appendChild(card);
  });

  loadBestScore();
}

// 🔹 Flip card
function flipCard() {
  if (this.classList.contains("flipped") || flippedCards.length === 2) return;

  this.classList.add("flipped");
  flippedCards.push(this);

  if (flippedCards.length === 2) {
    checkMatch();
  }
}

// 🔹 Check match
function checkMatch() {
  const [card1, card2] = flippedCards;
  if (card1.dataset.emoji === card2.dataset.emoji) {
    score++;
    scoreEl.textContent = score;
    matchedPairs++;
    flippedCards = [];

    if (matchedPairs === gameBoard.children.length / 2) {
      clearInterval(timerInterval);
      saveBestScore();
      setTimeout(() => {
        finalStats.textContent = `Time: ${timer}s | Score: ${score}`;
        winPopup.style.display = "flex";
      }, 500);
    }
  } else {
    setTimeout(() => {
      card1.classList.remove("flipped");
      card2.classList.remove("flipped");
      flippedCards = [];
    }, 800);
  }
}

// 🔹 High Score
function saveBestScore() {
  const key = `memoryGame_${gridSize}`;
  const best = JSON.parse(localStorage.getItem(key)) || {time: Infinity, score: 0};
  if (timer < best.time) {
    localStorage.setItem(key, JSON.stringify({time: timer, score: score}));
  }
}

function loadBestScore() {
  const key = `memoryGame_${gridSize}`;
  const best = JSON.parse(localStorage.getItem(key));
  if (best) {
    bestScoreEl.textContent = `${best.score} (⏱ ${best.time}s)`;
  } else {
    bestScoreEl.textContent = "—";
  }
}

// 🔹 Popup Close
function closePopup() {
  winPopup.style.display = "none";
  startGame();
}

// 🔹 Events
startBtn.addEventListener("click", () => {
  startGame();
  startBtn.style.display = "none";   // hide start
  restartBtn.style.display = "inline-block"; // show restart
});

restartBtn.addEventListener("click", startGame);

// Difficulty change -> only restart if already started
difficultySelect.addEventListener("change", (e) => {
  gridSize = e.target.value;
  if (restartBtn.style.display === "inline-block") {
    startGame();
  }
});

// 🔹 Dark/Light Mode
modeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  modeToggle.textContent = document.body.classList.contains("light")
    ? "🌙 Dark Mode"
    : "☀ Light Mode";
});
