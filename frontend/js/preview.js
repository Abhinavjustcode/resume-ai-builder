// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

const msgEl = document.getElementById('msg');
const previewEl = document.getElementById('resumePreview');
let loadedResumeData = null;
let loadedTemplate = 'modern-ats';

async function loadAndRender() {
  try {
    const data = await loadCurrentResume();
    if (!data || !data._id) {
      msgEl.className = 'error';
      msgEl.innerHTML = 'No resume selected yet. <a href="builder.html">Start building</a> or open a saved resume from your <a href="profile.html">Profile</a>.';
      return;
    }
    loadedResumeData = data;
    loadedTemplate = typeof normalizeTemplateId === 'function' ? normalizeTemplateId(data.template) : (data.template || 'modern-ats');
    previewEl.innerHTML = renderResumeTemplate(loadedTemplate, data);
  } catch (err) {
    msgEl.className = 'error';
    msgEl.textContent = err.message;
  }
}

document.getElementById('downloadBtn').addEventListener('click', (e) => {
  if (!loadedResumeData) {
    showToast('No resume to download yet.', 'error');
    return;
  }
  showDownloadMenu(e.currentTarget, loadedTemplate, () => loadedResumeData);
});

loadAndRender();

document.getElementById('printBtn')?.addEventListener('click', () => window.print());
