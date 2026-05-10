// content.js - Task-Based Focus Timer with Pause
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
      <h3>🍅 Focus Timer</h3>
      <button class="close-btn">×</button>
    </div>

    <div class="overlay-body">
      <div class="current-time" id="currentTime">--:--</div>
      
      <p>Time remaining:</p>
      <h2 id="timer">00:00</h2>
      
      <div class="controls">
        <button class="control-btn" id="pauseBtn">Pause</button>
        <button class="control-btn secondary" id="clearBtn">Clear Tasks</button>
      </div>
    </div>
  `;
  console.log("🔥 content.js is finished overlay");

  overlay.style.display = "none";
  document.body.appendChild(overlay);

  // =========================
  // TIMER LOGIC
  // =========================
  let timeLeft = 0;
  let isPaused = false;
  let savedTasks = [];
  const timerEl = overlay.querySelector("#timer");
  const pauseBtn = overlay.querySelector("#pauseBtn");
  const currentTimeEl = overlay.querySelector("#currentTime");

  // Update current time display
  function updateCurrentTime() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    
    currentTimeEl.textContent = 
      `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  }

  setInterval(updateCurrentTime, 1000);
  updateCurrentTime();

  function updateTimer() {
    if (isPaused) return; // Don't count down when paused
    
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    timerEl.textContent =
      `${minutes}:${seconds.toString().padStart(2, "0")}`;

    if (timeLeft <= 0) {
    clearInterval(timerInterval);
    onTimerEnd();
    return;
    }
    timeLeft--;
    }

  let timerInterval = null;

  function onTimerEnd() {
    timerEl.textContent = "DONE! 🎉";
    pauseBtn.style.display = 'none';
    
    // Spawn one ball per task
    savedTasks.forEach((task, index) => {
      setTimeout(() => spawnBall(task), index * 150); // Stagger spawning
    });
    
    console.log("Timer finished! Spawning", savedTasks.length, "balls with tasks");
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
  // BALL SYSTEM (TASK-BASED)
  // =========================

  const balls = []; // List of all balls

  function spawnBall(taskText) {
    const ball = document.createElement("div");

    ball.style.width = "50px";
    ball.style.height = "50px";
    ball.style.borderRadius = "50%";
    
    // Random colors for variety
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3'];
    ball.style.background = colors[Math.floor(Math.random() * colors.length)];
    
    ball.style.position = "fixed";
    ball.style.zIndex = "999999";
    ball.style.boxShadow = "0 6px 12px rgba(0,0,0,0.3)";
    ball.style.cursor = "pointer";
    ball.style.transition = "transform 0.1s";

    // Hover effect
    ball.addEventListener('mouseenter', () => {
      ball.style.transform = 'scale(1.1)';
    });
    ball.addEventListener('mouseleave', () => {
      ball.style.transform = 'scale(1)';
    });

    document.body.appendChild(ball);

    // Random start position
    let x = Math.random() * (window.innerWidth - 50);
    let y = Math.random() * (window.innerHeight - 50);

    // Random velocity
    let dx = (Math.random() - 0.5) * 3;
    let dy = (Math.random() - 0.5) * 3;

    // Store ball object with its task
    const obj = { el: ball, x, y, dx, dy, task: taskText };
    balls.push(obj);

    // Click → Show task and remove ball
    ball.addEventListener("click", () => {
      ball.remove();

      const index = balls.indexOf(obj);
      if (index > -1) {
        balls.splice(index, 1);
      }

      // Show the task in a popup
      showTaskPopup(taskText);
    });
  }

  function showTaskPopup(taskText) {
    const popup = document.createElement("div");

    popup.innerHTML = `
      <div style="font-size: 14px; color: #999; margin-bottom: 8px;">Break Task:</div>
      <div style="font-size: 18px; font-weight: 600;">${escapeHtml(taskText)}</div>
    `;

    popup.style.position = "fixed";
    popup.style.top = "20%";
    popup.style.left = "50%";
    popup.style.transform = "translateX(-50%)";
    popup.style.padding = "20px 30px";
    popup.style.background = "rgba(0,0,0,0.9)";
    popup.style.color = "white";
    popup.style.borderRadius = "12px";
    popup.style.zIndex = "9999999";
    popup.style.maxWidth = "80%";
    popup.style.textAlign = "center";
    popup.style.boxShadow = "0 10px 30px rgba(0,0,0,0.5)";
    popup.style.animation = "fadeIn 0.3s ease-in-out";

    // Add fade in animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; transform: translateX(-50%) translateY(-20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(popup);

    setTimeout(() => {
      popup.style.animation = "fadeOut 0.3s ease-in-out";
      setTimeout(() => popup.remove(), 300);
    }, 3000);
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // =========================
  // ANIMATION LOOP (ALL BALLS)
  // =========================

  function moveBalls() {
    for (let b of balls) {
      b.x += b.dx;
      b.y += b.dy;

      // Wall bounce
      if (b.x <= 0 || b.x >= window.innerWidth - 50) b.dx *= -1;
      if (b.y <= 0 || b.y >= window.innerHeight - 50) b.dy *= -1;

      b.el.style.left = b.x + "px";
      b.el.style.top = b.y + "px";
    }

    // Ball-to-ball collision detection
    for (let i = 0; i < balls.length; i++) {
      for (let j = i + 1; j < balls.length; j++) {
        const a = balls[i];
        const b = balls[j];

        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 50 && dist > 0) {
          // Swap velocities (simple collision physics)
          [a.dx, b.dx] = [b.dx, a.dx];
          [a.dy, b.dy] = [b.dy, a.dy];
        }
      }
    }

    requestAnimationFrame(moveBalls);
  }

  // Start animation loop
  moveBalls();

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

  overlay.querySelector('#clearBtn').addEventListener('click', () => {
    // Clear all balls
    for (const b of balls) {
      b.el.remove();
    }
    balls.length = 0;
  });

  // =========================
  // POPUP COMMUNICATION
  // =========================
  chrome.runtime.onMessage.addListener((request) => {

    // Start focus mode
    if (request.action === 'startFocus') {

      // Stop previous timer
      clearInterval(timerInterval);

      // Clear old balls
      for (const b of balls) {
        b.el.remove();
      }
      balls.length = 0;

      // Save tasks for when timer ends
      savedTasks = request.tasks;

      // Reset pause state
      isPaused = false;
      pauseBtn.textContent = 'Pause';
      pauseBtn.classList.remove('paused');
      pauseBtn.style.display = 'inline-block';

      // Set new timer
      timeLeft = request.timer * 60;

      // Update immediately
      updateTimer();

      // Start countdown
      timerInterval = setInterval(updateTimer, 1000);

      // Show overlay
      overlay.style.display = 'block';

      console.log("Started focus mode");
      console.log("Timer:", request.timer, "minutes");
      console.log("Tasks:", savedTasks);
    }

  });

  // =========================
  // CENTER START POSITION
  // =========================
  overlay.style.position = "fixed";
  overlay.style.top = "50%";
  overlay.style.left = "50%";
  overlay.style.transform = "translate(-50%, -50%)";

})();