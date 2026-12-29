// ============================================================
// Since your backend now also serves the frontend files (open
// http://localhost:5000 directly, not a separate Live Server), this can
// stay a relative path. Only change this if you deploy frontend and
// backend to two DIFFERENT domains later.
// ============================================================
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

function clearToken() {
  localStorage.removeItem('token');
}

function isLoggedIn() {
  return !!getToken();
}

function logout() {
  clearToken();
  clearCurrentResumeId();
  window.location.href = 'login.html';
}

// ---------- Which resume is currently being edited/viewed ----------
// A user can have multiple saved resumes. This tracks which one the
// Builder/Templates/Preview pages should load and save to.
function getCurrentResumeId() {
  return localStorage.getItem('currentResumeId');
}

function setCurrentResumeId(id) {
  localStorage.setItem('currentResumeId', id);
}

function clearCurrentResumeId() {
  localStorage.removeItem('currentResumeId');
}

// Loads the currently-selected resume, or null if this is a fresh/new one.
async function loadCurrentResume() {
  const id = getCurrentResumeId();
  if (!id) return null;
  try {
    return await apiRequest(`/resume/${id}`, 'GET', null, true);
  } catch (err) {
    // The resume may have been deleted elsewhere — start fresh instead of crashing.
    clearCurrentResumeId();
    return null;
  }
}

// Creates a new resume the first time, then updates that same one afterwards.
async function saveCurrentResume(data) {
  const id = getCurrentResumeId();
  let result;
  if (id) {
    result = await apiRequest(`/resume/${id}`, 'PUT', data, true);
  } else {
    result = await apiRequest('/resume', 'POST', data, true);
    setCurrentResumeId(result._id);
  }
  return result;
}

// Generic helper to call the backend.
// auth = true means "attach my login token to this request"
async function apiRequest(path, method = 'GET', body = null, auth = false) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}
