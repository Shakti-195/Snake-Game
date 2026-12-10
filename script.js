// ======= CANVAS SETUP =======
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 400;
canvas.height = 400;

const box = 20;

// ======= ELEMENTS =======
const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const highScoreDisplay = document.getElementById("highScore");
const finalScoreDisplay = document.getElementById("finalScore");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen");
const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const pauseButton = document.getElementById("pauseButton");

// ======= GAME VARIABLES =======
let snake, food, direction, score, level, gameMode, game, paused;
let speed = 150;

// ======= SOUNDS =======
// Use the included audio files instead of remote URLs. This keeps sound working
// after deployment even when a third-party audio host is unavailable.
const eatSound = new Audio("sounds/eat.mp3");
const gameOverSound = new Audio("sounds/gameover.mp3");
const backgroundSound = new Audio("sounds/background.mp3");
backgroundSound.loop = true;
backgroundSound.volume = 0.2;

function playSound(sound) {
    sound.currentTime = 0;
    // A rejected promise means the browser has blocked audio; avoid a console error.
    sound.play().catch(() => {});
}

function startBackgroundSound() {
    backgroundSound.play().catch(() => {});
}

// ======= INITIAL SETUP =======
function resetGame() {
    snake = [{ x: 9 * box, y: 10 * box }];
    direction = "RIGHT";
    food = {
        x: Math.floor(Math.random() * 19 + 1) * box,
        y: Math.floor(Math.random() * 19 + 1) * box
    };
    score = 0;
    level = 1;
    speed = 150;
    paused = false;
    updateUI();
}

// ======= DRAW FUNCTION =======
function drawGame() {
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--canvas-bg');
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw food
    ctx.fillStyle = "#dc3545";
    ctx.fillRect(food.x, food.y, box, box);

    // Draw snake
    for (let i = 0; i < snake.length; i++) {
        ctx.fillStyle = i === 0 ? "#28a745" : "#20c997";
        ctx.fillRect(snake[i].x, snake[i].y, box, box);
    }

    // Old head position
    let snakeX = snake[0].x;
    let snakeY = snake[0].y;

    if (direction === "LEFT") snakeX -= box;
    if (direction === "UP") snakeY -= box;
    if (direction === "RIGHT") snakeX += box;
    if (direction === "DOWN") snakeY += box;

    // Snake eats food
    if (snakeX === food.x && snakeY === food.y) {
        playSound(eatSound);
        score++;
        if (score % 5 === 0) {
            level++;
            speed = Math.max(80, speed - 10);
            clearInterval(game);
            game = setInterval(drawGame, speed);
        }
        food = {
            x: Math.floor(Math.random() * 19 + 1) * box,
            y: Math.floor(Math.random() * 19 + 1) * box
        };
    } else {
        snake.pop();
    }

    // Add new head
    const newHead = { x: snakeX, y: snakeY };

    // Game Over conditions
    if (
        snakeX < 0 || snakeY < 0 ||
        snakeX >= canvas.width || snakeY >= canvas.height ||
        collision(newHead, snake)
    ) {
        playSound(gameOverSound);
        backgroundSound.pause();
        clearInterval(game);
        gameOver();
        return;
    }

    snake.unshift(newHead);
    updateUI();
}

// ======= COLLISION DETECTION =======
function collision(head, array) {
    return array.some(segment => head.x === segment.x && head.y === segment.y);
}

// ======= UPDATE UI =======
function updateUI() {
    scoreDisplay.textContent = `Score: ${score}`;
    levelDisplay.textContent = `Level: ${level}`;
    const high = localStorage.getItem("snakeHighScore") || 0;
    if (score > high) localStorage.setItem("snakeHighScore", score);
    highScoreDisplay.textContent = `High Score: ${localStorage.getItem("snakeHighScore")}`;
}

// ======= INPUT HANDLING =======
document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "arrowleft" && direction !== "RIGHT") direction = "LEFT";
    else if (key === "arrowup" && direction !== "DOWN") direction = "UP";
    else if (key === "arrowright" && direction !== "LEFT") direction = "RIGHT";
    else if (key === "arrowdown" && direction !== "UP") direction = "DOWN";
    else if (key === "escape") togglePause();
});

// ======= TOUCH CONTROLS =======
document.getElementById("up").addEventListener("click", () => (direction !== "DOWN" ? direction = "UP" : null));
document.getElementById("down").addEventListener("click", () => (direction !== "UP" ? direction = "DOWN" : null));
document.getElementById("left").addEventListener("click", () => (direction !== "RIGHT" ? direction = "LEFT" : null));
document.getElementById("right").addEventListener("click", () => (direction !== "LEFT" ? direction = "RIGHT" : null));

// ======= PAUSE FUNCTION =======
function togglePause() {
    if (paused) {
        game = setInterval(drawGame, speed);
        pauseScreen.style.display = "none";
        startBackgroundSound();
    } else {
        clearInterval(game);
        pauseScreen.style.display = "flex";
        backgroundSound.pause();
    }
    paused = !paused;
}

// ======= GAME OVER =======
function gameOver() {
    finalScoreDisplay.textContent = `Your Score: ${score}`;
    gameOverScreen.style.display = "flex";
}

// ======= BUTTON ACTIONS =======
startButton.addEventListener("click", () => {
    gameMode = document.querySelector('input[name="gameMode"]:checked').value;
    resetGame();
    startScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    startBackgroundSound();
    game = setInterval(drawGame, speed);
});

restartButton.addEventListener("click", () => {
    resetGame();
    gameOverScreen.style.display = "none";
    startBackgroundSound();
    game = setInterval(drawGame, speed);
});

pauseButton.addEventListener("click", togglePause);
