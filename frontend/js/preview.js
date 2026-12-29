// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

const msgEl = document.getElementById('msg');
const previewEl = document.getElementById('resumePreview');
let loadedResumeData = null;
let loadedTemplate = 'modern';

async function loadAndRender() {
  try {
    const data = await loadCurrentResume();
    if (!data || !data._id) {
      msgEl.className = 'error';
      msgEl.textContent = 'No resume selected. Go to your Profile page and click "Preview" on a saved resume, or start a new one in the Builder.';
      return;
    }
    loadedResumeData = data;
    loadedTemplate = data.template || 'modern';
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
