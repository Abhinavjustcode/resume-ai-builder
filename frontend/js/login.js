const toggleEye = document.getElementById('toggleEye');
toggleEye.addEventListener('click', () => {
  const pw = document.getElementById('password');
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  toggleEye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const msgEl = document.getElementById('msg');
  const btn = document.getElementById('loginBtn');
  msgEl.textContent = '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msgEl.textContent = 'Please enter a valid email address.'; return; }
  if (!password) { msgEl.textContent = 'Please enter your password.'; return; }
  setBusy(btn, true, 'Logging in…');
  try {
    const data = await apiRequest('/auth/login', 'POST', { email, password });
    setToken(data.token);
    clearCurrentResumeId();
    window.location.href = 'profile.html';
  } catch (err) {
    msgEl.textContent = err.message;
    setBusy(btn, false);
  }
});
