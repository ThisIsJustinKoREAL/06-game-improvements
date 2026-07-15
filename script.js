// Variables to control game state
let gameRunning = false; // Keeps track of whether game is active or not
let dropMaker; // Will store our timer that creates drops regularly
let countdownMaker; // Will store our timer that decrements the countdown
let score = document.getElementById("score");
let timer = document.getElementById("time");
const winMessages = ["Great job!, You're a watchful water winner!", "Nice water work! Keep it up!", "Congrats! You're the ultimate water drop master!"];
const loseMessages = ["Not enough drops caught! Try again!", "You missed too many droplets, give it another go!", "Too many drops dropped, don't be downhearted! Try again!"];

const difficultySettings = {
  easy: { label: "Easy", targetScore: 10, timeLimit: 25, dropInterval: 1400, badDropChance: 0.08 },
  medium: { label: "Medium", targetScore: 20, timeLimit: 30, dropInterval: 1000, badDropChance: 0.12 },
  hard: { label: "Hard", targetScore: 30, timeLimit: 40, dropInterval: 700, badDropChance: 0.18 }
};

let currentDifficulty = "medium";
let targetScore = difficultySettings[currentDifficulty].targetScore;
let timeLimit = difficultySettings[currentDifficulty].timeLimit;
let dropInterval = difficultySettings[currentDifficulty].dropInterval;
let badDropChance = difficultySettings[currentDifficulty].badDropChance;
let timeLeft = timeLimit;
const difficultyButtons = Array.from(document.querySelectorAll(".difficulty-btn"));
const bubbleSound = document.getElementById("bubble-sound");

function playBubbleSound() {
  if (!bubbleSound) return;

  try {
    bubbleSound.currentTime = 0;
    const playPromise = bubbleSound.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay restrictions or browser blocking.
      });
    }
  } catch (error) {
    console.warn("Audio playback failed:", error);
  }
}

// Wait for button click to start or reset the game
document.getElementById("start-btn").addEventListener("click", startGame);
document.getElementById("reset-btn").addEventListener("click", resetGame);

difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateDifficulty(button.dataset.difficulty);
  });
});

function updateDifficulty(selectedDifficulty) {
  const setting = difficultySettings[selectedDifficulty];
  if (!setting) return;

  currentDifficulty = selectedDifficulty;
  targetScore = setting.targetScore;
  timeLimit = setting.timeLimit;
  dropInterval = setting.dropInterval;
  badDropChance = setting.badDropChance;
  timeLeft = timeLimit;

  difficultyButtons.forEach((button) => {
    const isActive = button.dataset.difficulty === selectedDifficulty;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });

  resetGame();
}

function resetGame() {
  clearInterval(dropMaker);
  clearInterval(countdownMaker);
  gameRunning = false;
  timeLeft = timeLimit;
  score.textContent = "0";
  timer.textContent = `${timeLeft}`;

  const gameContainer = document.getElementById("game-container");
  gameContainer.querySelectorAll(".water-drop, .bad-drop, .confetti-piece").forEach((drop) => drop.remove());
}

function startGame() {
  // Prevent multiple games from running at once
  if (gameRunning) return;

  gameRunning = true;
  timeLeft = timeLimit;
  timer.textContent = timeLeft;

  const gameContainer = document.getElementById("game-container");
  gameContainer.querySelectorAll(".water-drop, .bad-drop, .confetti-piece").forEach((drop) => drop.remove());

  // Create new drops according to the current difficulty
  clearInterval(dropMaker);
  clearInterval(countdownMaker);
  dropMaker = setInterval(createDrop, dropInterval);

  countdownMaker = setInterval(() => {
    timeLeft -= 1;
    timer.textContent = timeLeft;

    if (timeLeft <= 0) {
      timer.textContent = "0";
      stopGame();
    }
  }, 1000);
}

function createDrop() {
  // Create a new div element that will be our water drop
  const drop = document.createElement("div");
  const isBadDrop = Math.random() < badDropChance;
  drop.className = isBadDrop ? "bad-drop" : "water-drop";
  drop.addEventListener("click", function (event) {
    event.stopPropagation();

    if (isBadDrop) {
      score.textContent = Math.max(0, parseInt(score.textContent, 10) - 1);
    } else {
      score.textContent = parseInt(score.textContent, 10) + 1;
    }

    playBubbleSound();
    drop.remove();
  });

  // Make drops different sizes for visual variety
  const initialSize = 60;
  const sizeMultiplier = Math.random() * 0.8 + 0.5;
  const size = initialSize * sizeMultiplier;
  drop.style.width = drop.style.height = `${size}px`;

  // Position the drop randomly across the game width
  // Subtract 60 pixels to keep drops fully inside the container
  const gameWidth = document.getElementById("game-container").offsetWidth;
  const xPosition = Math.random() * (gameWidth - 60);
  drop.style.left = xPosition + "px";

  // Make drops fall for 4 seconds
  drop.style.animationDuration = "4s";

  // Add the new drop to the game screen
  document.getElementById("game-container").appendChild(drop);

  // Remove drops that reach the bottom (weren't clicked)
  drop.addEventListener("animationend", () => {
    drop.remove(); // Clean up drops that weren't caught
  });
}

function createConfetti() {
  const gameContainer = document.getElementById("game-container");
  gameContainer.querySelectorAll(".confetti-piece").forEach((piece) => piece.remove());

  const colors = ["#FFC907", "#FF902A", "#F16061", "#4FCB53", "#8BD1CB", "#ffffff"];

  for (let i = 0; i < 36; i += 1) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width = `${8 + Math.random() * 8}px`;
    piece.style.height = `${10 + Math.random() * 10}px`;
    piece.style.setProperty("--x-offset", `${(Math.random() - 0.5) * 220}px`);
    piece.style.setProperty("--rotation", `${Math.random() * 720 - 360}deg`);
    piece.style.animationDelay = `${Math.random() * 0.1}s`;
    gameContainer.appendChild(piece);

    piece.addEventListener("animationend", () => {
      piece.remove();
    });
  }
}

function stopGame() {
  clearInterval(dropMaker);
  clearInterval(countdownMaker);
  gameRunning = false;

  const gameContainer = document.getElementById("game-container");
  gameContainer.querySelectorAll(".water-drop, .bad-drop").forEach((drop) => drop.remove());

  if (parseInt(score.textContent, 10) >= targetScore) {
    createConfetti();
    alert(winMessages[Math.floor(Math.random() * winMessages.length)]);
  } else {
    alert(loseMessages[Math.floor(Math.random() * loseMessages.length)]);
  }
  score.textContent = "0";
  timer.textContent = `${timeLimit}`;
}

updateDifficulty(currentDifficulty);
