const API_BASE = window.NOVACHAT_API_BASE || '';
const welcome = document.getElementById('welcome');
const messagesEl = document.getElementById('messages');
const input = document.getElementById('promptInput');
const sendButton = document.getElementById('sendButton');
const usageText = document.getElementById('usageText');
let conversation = [];
let sending = false;
let remaining = 10;

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 3000);
}
function setUsage(data) {
  if (typeof data.remaining === 'number') remaining = data.remaining;
  usageText.textContent = `Free plan · ${remaining} message${remaining === 1 ? '' : 's'} remaining today`;
}
async function loadStatus() {
  try { const r = await fetch(`${API_BASE}/api/status`); if (r.ok) setUsage(await r.json()); }
  catch { usageText.textContent = 'Free plan · connect the chatbot server to start'; }
}
function speakText(text, button) {
  if (!('speechSynthesis' in window)) { showToast('Voice playback is not supported in this browser.'); return; }
  window.speechSynthesis.cancel();
  document.querySelectorAll('.speak-button').forEach(b => b.textContent = '▶ Listen to Luna');
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = /[\u0980-\u09FF]/.test(text) ? 'bn-BD' : 'en-US';
  utterance.rate = 0.96; utterance.pitch = 1.08;
  utterance.onstart = () => button.textContent = 'Ⅱ Speaking…';
  utterance.onend = () => button.textContent = '▶ Listen to Luna';
  utterance.onerror = () => { button.textContent = '▶ Listen to Luna'; showToast('Could not play voice. Check your browser voice settings.'); };
  window.speechSynthesis.speak(utterance);
}
function addMessage(role, content) {
  const row = document.createElement('div'); row.className = `message ${role}`;
  const avatar = document.createElement('div'); avatar.className = 'message-avatar';
  if (role === 'assistant') { const img = document.createElement('img'); img.src = '/luna-avatar.svg'; img.alt = 'Luna'; avatar.appendChild(img); } else avatar.textContent = 'G';
  const body = document.createElement('div'); body.className = 'message-body';
  const bubble = document.createElement('div'); bubble.className = 'message-content'; bubble.textContent = content;
  body.appendChild(bubble);
  if (role === 'assistant' && !content.includes('thinking')) { const speak = document.createElement('button'); speak.className = 'speak-button'; speak.type = 'button'; speak.textContent = '▶ Listen to Luna'; speak.setAttribute('aria-label', 'Listen to Luna answer'); speak.addEventListener('click', () => speakText(content, speak)); body.appendChild(speak); }
  row.append(avatar, body); messagesEl.appendChild(row); messagesEl.scrollTop = messagesEl.scrollHeight;
  return bubble;
}
function beginChat() { welcome.style.display = 'none'; messagesEl.style.display = 'flex'; }
async function sendMessage(text) {
  const content = String(text || '').trim();
  if (!content || sending) return;
  beginChat(); input.value = ''; input.style.height = 'auto';
  conversation.push({ role: 'user', content }); addMessage('user', content);
  const typing = addMessage('assistant', 'Luna is thinking…'); typing.classList.add('typing');
  sending = true; sendButton.disabled = true;
  try {
    const response = await fetch(`${API_BASE}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: conversation.slice(-20) }) });
    const data = await response.json();
    if (!response.ok) { typing.textContent = data.error || 'Unable to respond right now.'; if (data.limitReached) showToast('Daily free limit reached.'); }
    else { typing.textContent = data.reply; conversation.push({ role: 'assistant', content: data.reply }); const speak = document.createElement('button'); speak.className = 'speak-button'; speak.type = 'button'; speak.textContent = '▶ Listen to Luna'; speak.addEventListener('click', () => speakText(data.reply, speak)); typing.parentElement.appendChild(speak); setUsage(data); }
  } catch { typing.textContent = 'Could not connect to the chatbot server. Please check your connection and try again.'; }
  finally { typing.classList.remove('typing'); sending = false; sendButton.disabled = false; input.focus(); messagesEl.scrollTop = messagesEl.scrollHeight; }
}
sendButton.addEventListener('click', () => sendMessage(input.value));
input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input.value); } });
input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 140)}px`; });
document.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => sendMessage(button.dataset.prompt)));
document.getElementById('newChat').addEventListener('click', () => { conversation = []; window.speechSynthesis?.cancel(); messagesEl.innerHTML = ''; messagesEl.style.display = 'none'; welcome.style.display = ''; input.focus(); });
document.getElementById('themeButton').addEventListener('click', () => document.body.classList.toggle('light'));
document.getElementById('menuButton').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));
document.getElementById('upgradeButton').addEventListener('click', () => showToast('Pro checkout is a demo. Connect a payment provider to activate subscriptions.'));
document.getElementById('historyButton').addEventListener('click', () => showToast('Chat history is not persisted in this starter version.'));
loadStatus();
