
// Getting size of canvas for ball bounce

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const activeTab = tabs[0];
  console.log(`Width: ${activeTab.width}, Height: ${activeTab.height}`);
});

// content.js - This runs on every web page

(function() {
  'use strict';

  // Create overlay container
  const overlay = document.createElement('div');
  overlay.id = 'my-extension-overlay';
  overlay.className = 'extension-overlay';
  
  // Create overlay content
  overlay.innerHTML = `
    <div class="overlay-header">
      <h3>My Overlay</h3>
      <button class="close-btn">×</button>
    </div>
    <div class="overlay-body">
      <p>This is your overlay content!</p>
      <p>It appears on top of any webpage.</p>
      <button class="demo-btn">Click Me</button>
    </div>
  `;

  // Append to body
  document.body.appendChild(overlay);

  // Make it draggable
  let isDragging = false;
  let currentX;
  let currentY;
  let initialX;
  let initialY;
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
    if (isDragging) {
      e.preventDefault();
      currentX = e.clientX - initialX;
      currentY = e.clientY - initialY;
      xOffset = currentX;
      yOffset = currentY;
      
      setTranslate(currentX, currentY, overlay);
    }
  }

  function dragEnd(e) {
    initialX = currentX;
    initialY = currentY;
    isDragging = false;
  }

  function setTranslate(xPos, yPos, el) {
    el.style.transform = `translate(${xPos}px, ${yPos}px)`;
  }

  // Close button functionality
  overlay.querySelector('.close-btn').addEventListener('click', () => {
    overlay.style.display = 'none';
  });

  // Demo button functionality
  overlay.querySelector('.demo-btn').addEventListener('click', () => {
    alert('Button clicked in overlay!');
  });

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'toggleOverlay') {
      overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
    }
  });

  // Initial position (center of screen)
  const centerX = (window.innerWidth - overlay.offsetWidth) / 2;
  const centerY = (window.innerHeight - overlay.offsetHeight) / 2;
  setTranslate(centerX, centerY, overlay);
  xOffset = centerX;
  yOffset = centerY;

})();