const toggleEye = document.getElementById('toggleEye');
toggleEye.addEventListener('click', () => {
  const pw = document.getElementById('password');
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  toggleEye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
});

document.getElementById('signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim().toLowerCase();
  const password = document.getElementById('password').value;
  const msgEl = document.getElementById('msg');
  const btn = document.getElementById('signupBtn');
  msgEl.textContent = '';
  if (name.length < 2) { msgEl.textContent = 'Please enter your full name.'; return; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msgEl.textContent = 'Please enter a valid email address.'; return; }
  if (password.length < 6) { msgEl.textContent = 'Password must be at least 6 characters.'; return; }
  setBusy(btn, true, 'Creating account…');
  try {
    const data = await apiRequest('/auth/signup', 'POST', { name, email, password });
    setToken(data.token);
    clearCurrentResumeId();
    window.location.href = 'templates.html';
  } catch (err) {
    msgEl.textContent = err.message;
    setBusy(btn, false);
  }
});
