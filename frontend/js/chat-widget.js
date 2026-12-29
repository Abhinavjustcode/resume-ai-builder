// This creates the floating "AI Help" chat box that appears on pages
// that include this script. Starts as a small icon; expands on click;
// auto-minimizes back to an icon 5 seconds after the person clicks
// elsewhere on the page to keep working.
// You do NOT need to edit this file.

function initChatWidget() {
  const widget = document.createElement('div');
  widget.id = 'chat-widget';
  widget.className = 'minimized';
  widget.innerHTML = `
    <button id="chat-icon-btn" class="chat-icon-btn" title="Open AI Help">💬</button>
    <div class="chat-body">
      <div id="chat-header">
        <span>💬 AI Help</span>
        <span id="chat-minimize-btn" class="chat-minimize-btn" title="Minimize">—</span>
      </div>
      <div id="chat-messages"></div>
      <div id="chat-input-row">
        <input type="text" id="chat-input" placeholder="Ask me anything..." />
        <button id="chat-send">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(widget);

  const messagesEl = document.getElementById('chat-messages');
  const inputEl = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  const iconBtn = document.getElementById('chat-icon-btn');
  const minimizeBtn = document.getElementById('chat-minimize-btn');

  let hasGreeted = false;
  let minimizeTimer = null;

  function setMinimized(minimized) {
    widget.classList.toggle('minimized', minimized);
    clearTimeout(minimizeTimer);
    if (!minimized && !hasGreeted) {
      addMessage('Hi! Ask me how to use this site or for resume tips.', 'bot');
      hasGreeted = true;
    }
  }

  iconBtn.addEventListener('click', () => setMinimized(false));
  minimizeBtn.addEventListener('click', () => setMinimized(true));

  // Auto-minimize 5 seconds after the person clicks elsewhere to keep working.
  // Clicking back into the widget cancels the countdown.
  document.addEventListener('click', (e) => {
    if (widget.classList.contains('minimized')) return;
    if (widget.contains(e.target)) {
      clearTimeout(minimizeTimer);
    } else {
      clearTimeout(minimizeTimer);
      minimizeTimer = setTimeout(() => setMinimized(true), 5000);
    }
  });

  function addMessage(text, from) {
    const div = document.createElement('div');
    div.className = `chat-msg ${from}`;
    div.textContent = text;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text) return;
    addMessage(text, 'user');
    inputEl.value = '';

    try {
      const data = await apiRequest('/ai/chat', 'POST', { message: text }, true);
      addMessage(data.reply, 'bot');
    } catch (err) {
      addMessage('Sorry, I could not respond: ' + err.message, 'bot');
    }
  }

  sendBtn.addEventListener('click', sendMessage);
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
}

document.addEventListener('DOMContentLoaded', initChatWidget);
