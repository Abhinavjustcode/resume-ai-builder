// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

document.getElementById('logoutBtn').addEventListener('click', () => {
  logout();
});

document.getElementById('toggleEye1').addEventListener('click', () => {
  const el = document.getElementById('currentPassword');
  el.type = el.type === 'password' ? 'text' : 'password';
});
document.getElementById('toggleEye2').addEventListener('click', () => {
  const el = document.getElementById('newPassword');
  el.type = el.type === 'password' ? 'text' : 'password';
});

const msgEl = document.getElementById('msg');

async function loadProfile() {
  try {
    const user = await apiRequest('/auth/me', 'GET', null, true);
    document.getElementById('name').value = user.name || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('phone').value = user.phone || '';
    document.getElementById('address').value = user.address || '';
    document.getElementById('linkedin').value = user.linkedin || '';
    document.getElementById('github').value = user.github || '';
    document.getElementById('portfolio').value = user.portfolio || '';
    document.getElementById('industry').value = user.industry || '';
    document.getElementById('masterQualifications').value = user.masterQualifications || '';
  } catch (err) {
    msgEl.className = 'error';
    msgEl.textContent = err.message;
  }
}

document.getElementById('saveBtn').addEventListener('click', async (e) => {
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const address = document.getElementById('address').value.trim();
  const linkedin = document.getElementById('linkedin').value.trim();
  const github = document.getElementById('github').value.trim();
  const portfolio = document.getElementById('portfolio').value.trim();
  const industry = document.getElementById('industry').value.trim();
  const masterQualifications = document.getElementById('masterQualifications').value.trim();
  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;

  msgEl.textContent = '';

  const payload = { name, phone, address, linkedin, github, portfolio, industry, masterQualifications };
  if (newPassword) {
    payload.currentPassword = currentPassword;
    payload.newPassword = newPassword;
  }

  if (!name) { msgEl.className = 'error'; msgEl.textContent = 'Name cannot be empty.'; return; }
  if (newPassword && newPassword.length < 6) { msgEl.className = 'error'; msgEl.textContent = 'New password must be at least 6 characters.'; return; }
  setBusy(e.currentTarget, true, 'Saving…');
  try {
    await apiRequest('/auth/me', 'PUT', payload, true);
    showToast('Profile updated successfully!', 'success');
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
  } catch (err) {
    msgEl.className = 'error';
    msgEl.textContent = err.message;
  } finally { setBusy(e.currentTarget, false); }
});

// ---------- Saved resumes list ----------
document.getElementById('newResumeBtn').addEventListener('click', () => {
  clearCurrentResumeId();
  window.location.href = 'templates.html';
});

async function loadResumeList() {
  const listEl = document.getElementById('resumeList');
  const emptyEl = document.getElementById('emptyState');
  try {
    const resumes = await apiRequest('/resume/list', 'GET', null, true);

    const query = (document.getElementById('resumeSearch')?.value || '').trim().toLowerCase();
    const visible = query ? resumes.filter((r) => [r.title, r.fullName, r.template, r.targetJobTitle].join(' ').toLowerCase().includes(query)) : resumes;
    if (!visible || visible.length === 0) {
      emptyEl.textContent = query ? 'No resumes match your search.' : 'You haven\'t saved any resumes yet. Click "Create New Resume" to get started.';
      emptyEl.style.display = 'block';
      listEl.innerHTML = '';
      return;
    }
    emptyEl.style.display = 'none';

    listEl.innerHTML = visible.map((r) => {
      const typeLabel = r.resumeType === 'tailored'
        ? `Tailored${r.targetJobTitle ? ' — ' + escapeHtml(r.targetJobTitle) : ''}`
        : 'Base';
      const updated = r.updatedAt ? new Date(r.updatedAt).toLocaleString() : '';
      return `
        <div class="resume-summary-card" data-id="${r._id}">
          <div>
            <strong>${escapeHtml(r.title || r.fullName || 'Untitled Resume')}</strong>
            <p class="hint" style="margin:4px 0 0;">${typeLabel} · Template: ${escapeHtml(r.template || 'modern')} ${updated ? '· Updated ' + updated : ''}</p>
          </div>
          <div class="rs-actions">
            <button type="button" class="secondary-btn edit-btn">Edit</button>
            <button type="button" class="secondary-btn preview-btn">Preview</button>
            <button type="button" class="secondary-btn download-btn">Download</button>
            <button type="button" class="secondary-btn duplicate-btn">Duplicate</button>
            <button type="button" class="remove-btn delete-btn">Delete</button>
          </div>
        </div>`;
    }).join('');

    // Wire up each card's buttons
    listEl.querySelectorAll('.resume-summary-card').forEach((card) => {
      const id = card.dataset.id;

      card.querySelector('.edit-btn').addEventListener('click', () => {
        setCurrentResumeId(id);
        window.location.href = 'builder.html';
      });

      card.querySelector('.preview-btn').addEventListener('click', () => {
        setCurrentResumeId(id);
        window.location.href = 'preview.html';
      });

      card.querySelector('.download-btn').addEventListener('click', async (e) => {
        try {
          const fullResume = await apiRequest(`/resume/${id}`, 'GET', null, true);
          showDownloadMenu(e.currentTarget, typeof normalizeTemplateId === 'function' ? normalizeTemplateId(fullResume.template) : (fullResume.template || 'modern-ats'), () => fullResume);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      card.querySelector('.duplicate-btn').addEventListener('click', async (e) => {
        setBusy(e.currentTarget, true, 'Copying…');
        try {
          const full = await apiRequest(`/resume/${id}`, 'GET', null, true);
          const { _id, user, createdAt, updatedAt, __v, ...copy } = full;
          copy.title = (copy.title || 'Untitled Resume') + ' (copy)';
          await apiRequest('/resume', 'POST', copy, true);
          showToast('Resume duplicated.', 'success');
          loadResumeList();
        } catch (err) { showToast(err.message, 'error'); setBusy(e.currentTarget, false); }
      });

      card.querySelector('.delete-btn').addEventListener('click', async () => {
        if (!confirm('Delete this resume permanently? This cannot be undone.')) return;
        try {
          await apiRequest(`/resume/${id}`, 'DELETE', null, true);
          if (getCurrentResumeId() === id) clearCurrentResumeId();
          showToast('Resume deleted.', 'success');
          loadResumeList();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  } catch (err) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'block';
    emptyEl.textContent = 'Could not load your resumes: ' + err.message;
  }
}

document.getElementById('resumeSearch')?.addEventListener('input', loadResumeList);
loadProfile();
loadResumeList();
