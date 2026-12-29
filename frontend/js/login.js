// You do NOT need to edit this file.

document.getElementById('toggleEye').addEventListener('click', () => {
  const pw = document.getElementById('password');
  pw.type = pw.type === 'password' ? 'text' : 'password';
});

document.getElementById('loginBtn').addEventListener('click', async () => {
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const msgEl = document.getElementById('msg');
  msgEl.textContent = '';

  if (!email || !password) {
    msgEl.textContent = 'Please fill in all fields.';
    return;
  }

  try {
    const data = await apiRequest('/auth/login', 'POST', { email, password });
    setToken(data.token);
    clearCurrentResumeId(); // avoid accidentally editing a resume from a previous session
    window.location.href = 'profile.html';
  } catch (err) {
    msgEl.textContent = err.message;
  }
});
