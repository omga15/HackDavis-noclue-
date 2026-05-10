// content.js - Overlay + Timer + Ball Hook
console.log("🔥 content.js is running");

(function () {
  'use strict';

  // =========================
  // CREATE OVERLAY
  // =========================
  const overlay = document.createElement('div');
  overlay.id = 'my-extension-overlay';
  overlay.className = 'extension-overlay';

  overlay.innerHTML = `
    <div class="overlay-header">
      <h3>Motivational messages</h3>
      <button class="close-btn">×</button>
    </div>

    <div class="overlay-body">
      <p>Time remaining:</p>
      <h2 id="timer">00:00</h2>

    <div class="controls">
    <button class="control-btn" id="pauseBtn">Pause</button>
    </div>
      
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.style.display = "none";

  // =========================
  // TIMER LOGIC
  // =========================
  chrome.runtime.onMessage.addListener((request) => {
     if (request.action === "startFocus") {

    timeLeft = request.timer * 60;

    ballAmount = request.ballCount;

    clearInterval(timerInterval);

    updateTimer();

    timerInterval = setInterval(updateTimer, 1000);

    overlay.style.display = "block";
    
     } 
  if (request.action === 'toggleOverlay') {
    overlay.style.display =
      request.enabled ? 'block' : 'none';
  }
  
 if (request.action === "clearBalls") {
    document.querySelectorAll(".motivational-ball").forEach(ball => {
      ball.remove();
    });
    
  }
});

let isPaused = false;
let timeLeft = 0;
let ballAmount = 0;
let timerInterval = null;

const timerEl = overlay.querySelector("#timer");
const pauseBtn = overlay.querySelector("#pauseBtn");

  function updateTimer() {
    if (isPaused) {
    return;
  }
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerEl.textContent =
      `${minutes}:${seconds.toString().padStart(2, "0")}`;

    if (timeLeft > 0) {
      timeLeft--;
    } else {
      clearInterval(timerInterval);
      onTimerEnd();
    }
  }

  function onTimerEnd() {
    timerEl.textContent = "DONE!";
    for(let i = 0; i < ballAmount; i++){
      spawnBall(); // trigger your ball system here
    } 
    console.log("Timer finished!");
  }
  // =========================
  // PAUSE/RESUME
  // =========================
  pauseBtn.addEventListener('click', () => {
    isPaused = !isPaused;
    pauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
    pauseBtn.classList.toggle('paused', isPaused);
  });


  // =========================
  // BALL (NO GRAVITY VERSION)
  // =========================
  function spawnBall() {
  const ball = document.createElement("div");
  ball.className = "motivational-ball"; 

  ball.style.width = "40px";
  ball.style.height = "40px";
  ball.style.borderRadius = "50%";
  ball.style.background = "red";
  ball.style.position = "fixed";
  ball.style.zIndex = "999999";

  document.body.appendChild(ball);
  
  //  RANDOM START POSITION
  let x = Math.random() * (window.innerWidth - 40);
  let y = Math.random() * (window.innerHeight - 40);

  //  RANDOM SPEED
  let dx = (Math.random() - 0.5) * 2.5;
  let dy = (Math.random() - 0.5) * 2.5;

  function move() {
    x += dx;
    y += dy;

    // bounce
    if (x <= 0 || x >= window.innerWidth - 40) dx *= -1;
    if (y <= 0 || y >= window.innerHeight - 40) dy *= -1;

    ball.style.left = x + "px";
    ball.style.top = y + "px";

    requestAnimationFrame(move);
  }
  move();
  
 

  ball.addEventListener("click", () => {
  const quoteBox = document.createElement("div");

  const quotes = [
    "Keep going — you're doing better than you think.",
    "Small steps still count.",
    "You are capable of more than you realize.",
    "Focus on progress, not perfection."
  ];

  const randomQuote =
    quotes[Math.floor(Math.random() * quotes.length)];

  quoteBox.textContent = randomQuote;

  // style it
  quoteBox.style.position = "fixed";
  quoteBox.style.top = "20%";
  quoteBox.style.left = "50%";
  quoteBox.style.transform = "translateX(-50%)";
  quoteBox.style.padding = "15px 20px";
  quoteBox.style.background = "rgba(0,0,0,0.85)";
  quoteBox.style.color = "white";
  quoteBox.style.borderRadius = "12px";
  quoteBox.style.fontSize = "16px";
  quoteBox.style.zIndex = "999999";
  quoteBox.style.textAlign = "center";

  document.body.appendChild(quoteBox);

  // remove after 3 seconds
  setTimeout(() => {
    quoteBox.remove();
  }, 3000);
});
}



  // =========================
  // DRAG FUNCTIONALITY
  // =========================
  let isDragging = false;
  let currentX = 0;
  let currentY = 0;
  let initialX = 0;
  let initialY = 0;
  let xOffset = 0;
  let yOffset = 0;

  const header = overlay.querySelector('.overlay-header');

  header.addEventListener('mousedown', dragStart);
  document.addEventListener('mousemove', drag);
  document.addEventListener('mouseup', dragEnd);

  function dragStart(e) {
    if (e.target.classList.contains('close-btn')) return;

    initialX = e.clientX - xOffset;
    initialY = e.clientY - yOffset;
    isDragging = true;
  }

  function drag(e) {
    if (!isDragging) return;

    e.preventDefault();

    currentX = e.clientX - initialX;
    currentY = e.clientY - initialY;

    xOffset = currentX;
    yOffset = currentY;

    overlay.style.transform = `translate(${currentX}px, ${currentY}px)`;
  }

  function dragEnd() {
    isDragging = false;
  }

  // =========================
  // BUTTONS
  // =========================
  overlay.querySelector('.close-btn').addEventListener('click', () => {
    overlay.style.display = 'none';
  });

  // =========================
  // POPUP COMMUNICATION
  // =========================
  
  

  // =========================
  // CENTER START POSITION
  // =========================
  overlay.style.position = "fixed";
  overlay.style.top = "50%";
  overlay.style.left = "50%";
  overlay.style.transform = "translate(-50%, -50%)";

})();