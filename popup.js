// Popup functionality for GitHub Comment Collapser

let collapsedUsers = [];

// Load users from storage
function loadUsers() {
  chrome.storage.sync.get(['collapsedUsers'], (result) => {
    collapsedUsers = result.collapsedUsers || [];
    renderUsers();
  });
}

// Save users to storage
function saveUsers() {
  chrome.storage.sync.set({ collapsedUsers }, () => {
    renderUsers();
    notifyContentScript();
  });
}

// Render the list of users
function renderUsers() {
  const usersList = document.getElementById('usersList');
  const userCount = document.getElementById('userCount');

  userCount.textContent = collapsedUsers.length;

  if (collapsedUsers.length === 0) {
    usersList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <p>No users added yet</p>
        <p class="empty-hint">Add a username above to start collapsing their comments</p>
      </div>
    `;
    return;
  }

  usersList.innerHTML = collapsedUsers
    .map(username => `
      <div class="user-item" data-username="${username}">
        <div class="user-info">
          <div class="user-avatar">${username.charAt(0).toUpperCase()}</div>
          <span class="username">@${username}</span>
        </div>
        <button class="remove-btn" title="Remove user">×</button>
      </div>
    `)
    .join('');

  // Add event listeners to remove buttons
  usersList.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const userItem = e.target.closest('.user-item');
      const username = userItem.dataset.username;
      removeUser(username);
    });
  });
}

// Add a new user
function addUser(username) {
  const trimmed = username.trim().toLowerCase();

  if (!trimmed) {
    showError('Please enter a username');
    return;
  }

  if (collapsedUsers.includes(trimmed)) {
    showError('User already in list');
    return;
  }

  if (trimmed.includes('@')) {
    showError("Don't include the @ symbol");
    return;
  }

  collapsedUsers.push(trimmed);
  saveUsers();
  document.getElementById('usernameInput').value = '';
  showSuccess(`@${trimmed} added`);
}

// Remove a user
function removeUser(username) {
  collapsedUsers = collapsedUsers.filter(u => u !== username);
  saveUsers();
  showSuccess(`@${username} removed`);
}

// Clear all users
function clearAll() {
  if (collapsedUsers.length === 0) return;

  if (confirm(`Remove all ${collapsedUsers.length} users from the list?`)) {
    collapsedUsers = [];
    saveUsers();
    showSuccess('All users cleared');
  }
}

// Show error message
function showError(message) {
  const input = document.getElementById('usernameInput');
  input.style.borderColor = '#d73a49';
  input.placeholder = message;

  setTimeout(() => {
    input.style.borderColor = '#e1e4e8';
    input.placeholder = 'Enter GitHub username...';
  }, 2000);
}

// Show success message
function showSuccess(message) {
  const input = document.getElementById('usernameInput');
  const originalPlaceholder = input.placeholder;

  input.style.borderColor = '#28a745';
  input.placeholder = `✓ ${message}`;

  setTimeout(() => {
    input.style.borderColor = '#e1e4e8';
    input.placeholder = originalPlaceholder;
  }, 1500);
}

// Notify content script to reload settings
function notifyContentScript() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('github.com')) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'reloadSettings' }, () => {
        // Ignore errors if content script isn't ready
        if (chrome.runtime.lastError) {
          // Silently fail - the page will reload on next navigation
        }
      });
    }
  });
}

// Reload the active GitHub tab
function reloadActiveTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('github.com')) {
      chrome.tabs.reload(tabs[0].id);
      showSuccess('Page reloaded');
    } else {
      showError('No GitHub tab active');
    }
  });
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
  loadUsers();

  // Add button
  document.getElementById('addBtn').addEventListener('click', () => {
    const input = document.getElementById('usernameInput');
    addUser(input.value);
  });

  // Enter key in input
  document.getElementById('usernameInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addUser(e.target.value);
    }
  });

  // Clear all button
  document.getElementById('clearAllBtn').addEventListener('click', clearAll);

  // Reload button
  document.getElementById('reloadBtn').addEventListener('click', reloadActiveTab);
});
