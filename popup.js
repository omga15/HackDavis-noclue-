// popup.js - Task Management & Timer Control

let tasks = [];

// =========================
// LOAD TASKS FROM STORAGE
// =========================
chrome.storage.local.get(['tasks'], (result) => {
  if (result.tasks) {
    tasks = result.tasks;
    renderTaskList();
  }
});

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
    `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

updateCurrentTime();
setInterval(updateCurrentTime, 1000);

// =========================
// TASK MANAGEMENT
// =========================

function saveTasks() {
  chrome.storage.local.set({ tasks: tasks });
}

function renderTaskList() {
  const taskList = document.getElementById('taskList');
  
  if (tasks.length === 0) {
    taskList.innerHTML = '<div class="empty-state">No tasks yet. Add one above!</div>';
    return;
  }
  
  taskList.innerHTML = tasks.map((task, index) => `
    <div class="task-item">
      <span class="task-text">${escapeHtml(task)}</span>
      <button class="delete-task" data-index="${index}">×</button>
    </div>
  `).join('');
  
  // Add delete listeners
  taskList.querySelectorAll('.delete-task').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.target.dataset.index);
      tasks.splice(index, 1);
      saveTasks();
      renderTaskList();
    });
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// =========================
// ADD TASK
// =========================
document.getElementById('addTaskBtn').addEventListener('click', () => {
  const input = document.getElementById('taskInput');
  const taskText = input.value.trim();
  
  if (taskText) {
    tasks.push(taskText);
    saveTasks();
    renderTaskList();
    input.value = '';
  }
});

// Enter key to add task
document.getElementById('taskInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    document.getElementById('addTaskBtn').click();
  }
});

// //Toggle button
// document.getElementById("overlayToggle").addEventListener("change", (e) => {
//   chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
//     chrome.tabs.sendMessage(tabs[0].id, {
//       action: "toggleOverlay",
//       enabled: e.target.checked
//     });
//   });
// });

// =========================
// START BUTTON
// =========================
document.getElementById('startBtn').addEventListener('click', () => {
  const timer = document.getElementById('timer').value;
  
  if (tasks.length === 0) {
    alert('Please add at least one task!');
    return;
  }
  
  chrome.tabs.query(
    { active: true, currentWindow: true },
    (tabs) => {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: "startFocus",
        timer: Number(timer),
        tasks: [...tasks] // Send copy of tasks
      });
    }
  );
  
  // Optional: Close popup after starting
  //window.close();
});
