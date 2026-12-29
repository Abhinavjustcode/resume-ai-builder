// You do NOT need to edit this file.

document.getElementById('toggleEye').addEventListener('click', () => {
  const pw = document.getElementById('password');
  pw.type = pw.type === 'password' ? 'text' : 'password';
});

document.getElementById('signupBtn').addEventListener('click', async () => {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const msgEl = document.getElementById('msg');
  msgEl.textContent = '';

  if (!name || !email || !password) {
    msgEl.textContent = 'Please fill in all fields.';
    return;
  }

  try {
    const data = await apiRequest('/auth/signup', 'POST', { name, email, password });
    setToken(data.token);
    clearCurrentResumeId();
    window.location.href = 'templates.html'; // first resume ever, so start the creation flow directly
  } catch (err) {
    msgEl.textContent = err.message;
  }
});
