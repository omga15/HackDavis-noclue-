// popup.js - Script for the extension popup

document.getElementById('toggleBtn').addEventListener('click', () => {
  // Send message to content script to toggle overlay
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, {action: 'toggleOverlay'});
  });
});
