const messageList = document.querySelector('#message-list');
const input = document.querySelector('#message-input');
const form = document.querySelector('#chat-form');
const sendButton = document.querySelector('#send-button');
const characterCount = document.querySelector('#character-count');
const typingIndicator = document.querySelector('#typing-indicator');
const toast = document.querySelector('#toast');
const storageKey = 'orbit-chat-messages';

const responses = [
  'That is a thoughtful direction. I would start by choosing the smallest version you can try today, then review what worked after a week. Want me to turn this into a short checklist?',
  'Here is a practical way to approach it: define the outcome, pick one constraint, and create a first step that takes less than 15 minutes. Small, visible progress makes the next decision much easier.',
  'I can help you make this more concrete. What matters most right now: making a plan, exploring options, or getting an honest second opinion?'
];

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2200);
}

function updateComposer() {
  const length = input.value.length;
  characterCount.textContent = `${length.toLocaleString()} / 2,000`;
  sendButton.disabled = !input.value.trim();
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 120)}px`;
}

function saveMessages() {
  const messages = [...messageList.querySelectorAll('.message')].map((message) => ({
    role: message.classList.contains('user-message') ? 'user' : 'assistant',
    html: message.querySelector('.message-content').innerHTML
  }));
  localStorage.setItem(storageKey, JSON.stringify(messages));
}

function restoreMessages() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return;
  try {
    const messages = JSON.parse(saved);
    if (!Array.isArray(messages) || !messages.length) return;
    messageList.querySelectorAll('.message').forEach((message) => message.remove());
    messages.forEach(({ role, html }) => {
      if (!['user', 'assistant'].includes(role) || typeof html !== 'string') return;
      const article = document.createElement('article');
      article.className = `message ${role}-message`;
      article.innerHTML = role === 'user'
        ? `${html}<span class="avatar user-avatar">JD</span>`
        : `<div class="assistant-avatar" aria-hidden="true"><span></span></div>${html}`;
      messageList.insertBefore(article, typingIndicator);
    });
  } catch {
    localStorage.removeItem(storageKey);
  }
}

function addMessage(text, role) {
  const article = document.createElement('article');
  article.className = `message ${role}-message`;
  const avatar = role === 'user' ? '<span class="avatar user-avatar">JD</span>' : '<div class="assistant-avatar" aria-hidden="true"><span></span></div>';
  const safeText = text.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]));
  const content = `<div class="message-content"><p>${safeText}</p><time>${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>${role === 'assistant' ? '<div class="message-tools"><button title="Copy response" aria-label="Copy response">▣</button><button title="Good response" aria-label="Good response">♡</button><button title="Bad response" aria-label="Bad response">♧</button></div>' : ''}</div>`;
  article.innerHTML = role === 'user' ? content + avatar : avatar + content;
  messageList.insertBefore(article, typingIndicator);
  return article;
}

function sendMessage(text) {
  const cleanText = text.trim();
  if (!cleanText || cleanText.length > 2000) return;
  addMessage(cleanText, 'user');
  input.value = '';
  updateComposer();
  typingIndicator.hidden = false;
  messageList.parentElement.scrollTop = messageList.parentElement.scrollHeight;
  window.setTimeout(() => {
    typingIndicator.hidden = true;
    addMessage(responses[Math.floor(Math.random() * responses.length)], 'assistant');
    saveMessages();
    messageList.parentElement.scrollTop = messageList.parentElement.scrollHeight;
  }, 850);
}

form.addEventListener('submit', (event) => { event.preventDefault(); sendMessage(input.value); });
input.addEventListener('input', updateComposer);
input.addEventListener('keydown', (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(input.value); } });
document.querySelectorAll('.suggestion').forEach((button) => button.addEventListener('click', () => sendMessage(button.textContent.replace('→', '').trim())));
document.querySelector('#new-chat').addEventListener('click', () => { messageList.querySelectorAll('.message').forEach((message) => message.remove()); localStorage.removeItem(storageKey); showToast('New conversation started'); input.focus(); });
document.querySelector('#clear-history').addEventListener('click', () => { document.querySelectorAll('.history-item').forEach((item) => item.classList.remove('selected')); localStorage.removeItem(storageKey); showToast('Recent conversations cleared'); });
document.querySelector('#share-chat').addEventListener('click', async () => { try { await navigator.clipboard.writeText(window.location.href); showToast('Conversation link copied'); } catch { showToast('Share link ready'); } });
document.querySelector('#open-sidebar').addEventListener('click', () => document.querySelector('#sidebar').classList.add('open'));
document.querySelector('#close-sidebar').addEventListener('click', () => document.querySelector('#sidebar').classList.remove('open'));
document.querySelectorAll('.history-item').forEach((item) => item.addEventListener('click', () => { document.querySelectorAll('.history-item').forEach((entry) => entry.classList.remove('selected')); item.classList.add('selected'); document.querySelector('#conversation-name').textContent = item.innerText; if (window.innerWidth < 701) document.querySelector('#sidebar').classList.remove('open'); }));
document.querySelector('#more-options').addEventListener('click', () => showToast('More options are coming soon'));
const savedTheme = localStorage.getItem('orbit-theme') || 'dark';
document.body.classList.toggle('light', savedTheme === 'light');
document.querySelector('#theme-toggle').textContent = savedTheme === 'dark' ? '☼' : '☾';
document.querySelector('#theme-toggle').addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light');
  localStorage.setItem('orbit-theme', isLight ? 'light' : 'dark');
  document.querySelector('#theme-toggle').textContent = isLight ? '☾' : '☼';
});
restoreMessages();
updateComposer();