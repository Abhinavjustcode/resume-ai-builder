// Floating AI help chatbot: suggestions, typing indicator, short history,
// and retry on failure. Works for guests too (server rate-limits guests).
function initChatWidget() {
  if (document.getElementById('chat-widget')) return;
  const widget = document.createElement('div');
  widget.id = 'chat-widget';
  widget.className = 'minimized';
  widget.innerHTML = `
    <button id="chat-icon-btn" class="chat-icon-btn" type="button" aria-label="Open AI help" title="Open AI Coach">✨</button>
    <div class="chat-body" role="dialog" aria-label="AI help chat">
      <div id="chat-header">
        <span>✨ ResumeAI Coach</span><small style='display:block;font-weight:600;opacity:.85'>ATS tips · templates · writing help</small>
        <button id="chat-minimize-btn" class="chat-minimize-btn" type="button" aria-label="Minimize chat" title="Minimize">—</button>
      </div>
      <div id="chat-messages" aria-live="polite"></div>
      <div id="chat-suggestions"></div>
      <form id="chat-input-row">
        <input type="text" id="chat-input" placeholder="Ask about resumes, ATS, templates…" aria-label="Chat message" maxlength="2000" autocomplete="off" />
        <button id="chat-send" type="submit">Send</button>
      </form>
    </div>`;
  document.body.appendChild(widget);

  const messagesEl = widget.querySelector('#chat-messages');
  const suggestionsEl = widget.querySelector('#chat-suggestions');
  const inputEl = widget.querySelector('#chat-input');
  const sendBtn = widget.querySelector('#chat-send');
  const history = [];
  let greeted = false;
  let sending = false;

  const SUGGESTIONS = ['How do I raise my ATS score?', 'Which template should I pick?', 'Write a strong summary tip', 'How do I download my resume?'];
  SUGGESTIONS.forEach((text) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chat-suggestion';
    chip.textContent = text;
    chip.addEventListener('click', () => { inputEl.value = text; sendMessage(); });
    suggestionsEl.appendChild(chip);
  });

  function addMessage(text, from) {
    const div = document.createElement('div');
    div.className = `chat-msg ${from}`;
    const bubble = document.createElement('span');
    bubble.className = 'chat-bubble';
    bubble.textContent = text;
    div.appendChild(bubble);
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  function setMinimized(minimized) {
    widget.classList.toggle('minimized', minimized);
    if (!minimized) {
      if (!greeted) {
        addMessage('Hi! I am your ResumeAI coach. Ask me about ATS scores, templates, or tap a suggestion below.', 'bot');
        greeted = true;
      }
      setTimeout(() => inputEl.focus(), 60);
    }
  }
  widget.querySelector('#chat-icon-btn').addEventListener('click', () => setMinimized(false));
  widget.querySelector('#chat-minimize-btn').addEventListener('click', () => setMinimized(true));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !widget.classList.contains('minimized')) setMinimized(true);
  });

  async function sendMessage(retryText) {
    const text = (retryText || inputEl.value).trim();
    if (!text || sending) return;
    sending = true;
    if (!retryText) { addMessage(text, 'user'); history.push({ role: 'user', content: text }); }
    inputEl.value = '';
    setBusy(sendBtn, true, '…');
    const typing = addMessage('Typing…', 'bot typing');
    try {
      const data = await apiRequest('/ai/chat', 'POST', { message: text, history: history.slice(-8) }, isLoggedIn());
      typing.remove();
      addMessage(data.reply || 'Sorry, I could not respond. Please try again.', 'bot');
      history.push({ role: 'assistant', content: data.reply || '' });
    } catch (err) {
      typing.remove();
      const div = addMessage(`Sorry, that failed: ${err.message}`, 'bot error');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'chat-retry';
      retry.textContent = 'Retry';
      retry.addEventListener('click', () => { div.remove(); sendMessage(text); });
      div.appendChild(retry);
    } finally {
      sending = false;
      setBusy(sendBtn, false);
      inputEl.focus();
    }
  }

  widget.querySelector('#chat-input-row').addEventListener('submit', (e) => {
    e.preventDefault();
    sendMessage();
  });
}

document.addEventListener('DOMContentLoaded', initChatWidget);
