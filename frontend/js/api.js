const API_BASE = '/api';

function getToken() { return localStorage.getItem('token'); }
function setToken(token) { localStorage.setItem('token', token); }
function clearToken() { localStorage.removeItem('token'); }
function isLoggedIn() { return !!getToken(); }
function logout() {
  clearToken();
  clearCurrentResumeId();
  window.location.href = 'login.html';
}
function getCurrentResumeId() { return localStorage.getItem('currentResumeId'); }
function setCurrentResumeId(id) { localStorage.setItem('currentResumeId', id); }
function clearCurrentResumeId() { localStorage.removeItem('currentResumeId'); }

// Escape any user/AI text before it is placed into innerHTML.
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// Only allow http(s)/mailto links; add https:// to bare domains so
// portfolio/GitHub links typed without a scheme still work.
function safeUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:)/i.test(raw)) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return '';
  return 'https://' + raw.replace(/^\/+/, '');
}
function setBusy(btn, busy, busyText) {
  if (!btn) return;
  if (busy) {
    btn.dataset.originalText = btn.textContent;
    btn.disabled = true;
    btn.classList.add('is-loading');
    if (busyText) btn.textContent = busyText;
  } else {
    btn.disabled = false;
    btn.classList.remove('is-loading');
    if (btn.dataset.originalText) btn.textContent = btn.dataset.originalText;
  }
}

async function loadCurrentResume() {
  const id = getCurrentResumeId();
  if (!id) return null;
  try {
    return await apiRequest(`/resume/${id}`, 'GET', null, true);
  } catch (err) {
    if (/not found/i.test(err.message)) clearCurrentResumeId();
    return null;
  }
}

async function saveCurrentResume(data) {
  const id = getCurrentResumeId();
  if (id) return apiRequest(`/resume/${id}`, 'PUT', data, true);
  const result = await apiRequest('/resume', 'POST', data, true);
  setCurrentResumeId(result._id);
  return result;
}

async function apiRequest(path, method = 'GET', body = null, auth = false) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method, headers, signal: controller.signal,
      body: body ? JSON.stringify(body) : null,
    });
  } catch (err) {
    throw new Error(err.name === 'AbortError'
      ? 'The request timed out. Please check your connection and try again.'
      : 'Could not reach the server. Please check your connection and try again.');
  } finally { clearTimeout(timer); }

  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = {}; }
  if (!res.ok) {
    if (res.status === 401 && auth && !/login\.html|signup\.html/.test(window.location.pathname)) {
      clearToken();
      window.location.href = 'login.html';
    }
    throw new Error(data.message || `Something went wrong (${res.status}). Please try again.`);
  }
  return data;
}

// Mark the current page in the nav for orientation.
document.addEventListener('DOMContentLoaded', () => {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a[href]').forEach((a) => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
});
