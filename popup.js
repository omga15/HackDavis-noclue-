// popup.js

// =========================
// CURRENT TIME DISPLAY
// =========================
function updateCurrentTime() {

  const now = new Date();

  const hours = now.getHours();
  const minutes = now.getMinutes();

  const ampm = hours >= 12 ? 'PM' : 'AM';

  const displayHours = hours % 12 || 12;

  document.getElementById('currentTime').textContent =
    `${displayHours}:${minutes
      .toString()
      .padStart(2, '0')} ${ampm}`;
}

updateCurrentTime();

setInterval(updateCurrentTime, 1000);


// =========================
// START BUTTON
// =========================
document.getElementById('startBtn')
.addEventListener('click', () => {

  const timer =
    Number(document.getElementById('timer').value);

  const ballCount =
    Number(document.getElementById('ballCount').value);

  chrome.tabs.query(
    { active: true, currentWindow: true },

    (tabs) => {

      chrome.tabs.sendMessage(
        tabs[0].id,
        {
          action: "startFocus",
          timer: timer,
          ballCount: ballCount
        }
      );

    }
  );

});

// =========================
// Clear BUTTON
// =========================
document.getElementById("clearBallsBtn")
.addEventListener("click", () => {

  chrome.tabs.query(
    { active: true, currentWindow: true },
    (tabs) => {

      chrome.tabs.sendMessage(
        tabs[0].id,
        {
          action: "clearBalls"
        }
      );

    }
  );

});