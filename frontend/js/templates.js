// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

let selectedTemplate = 'modern';
const cards = document.querySelectorAll('.template-card');

function markSelected() {
  cards.forEach((card) => {
    const on = card.dataset.template === selectedTemplate; card.classList.toggle('selected', on); card.setAttribute('aria-pressed', on);
  });
}

// Render a real (scaled-down) preview of each template using sample data,
// so people can see exactly what the design looks like before choosing it.
function renderThumbnails() {
  cards.forEach((card) => {
    const templateName = card.dataset.template;
    const thumb = card.querySelector('[data-thumb]');
    thumb.innerHTML = `<div class="thumb-scale-wrapper">${renderResumeTemplate(templateName, SAMPLE_RESUME_DATA)}</div>`;

    const wrapper = thumb.querySelector('.thumb-scale-wrapper');
    const scale = thumb.clientWidth / 700; // wrapper is authored at 700px wide
    wrapper.style.width = '700px';
    wrapper.style.transform = `scale(${scale})`;

    // Add a "View Full Size" button under the card text, once per card
    if (!card.querySelector('.view-full-btn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary-btn view-full-btn';
      btn.style.marginTop = '8px';
      btn.style.fontSize = '12.5px';
      btn.style.padding = '6px 14px';
      btn.textContent = '🔍 View Full Size';
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // don't also trigger card selection
        openFullSizePreview(templateName);
      });
      card.appendChild(btn);
    }
  });
}

function openFullSizePreview(templateName) {
  const overlay = document.createElement('div');
  overlay.className = 'fullscreen-preview-overlay';
  overlay.innerHTML = `
    <button type="button" class="fullscreen-preview-close" id="closeFullscreen">✕</button>
    <div class="fullscreen-preview-inner">${renderResumeTemplate(templateName, SAMPLE_RESUME_DATA)}</div>
  `;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  document.getElementById('closeFullscreen').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
}

cards.forEach((card) => {
  card.setAttribute('role', 'button');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', 'Choose ' + card.dataset.template + ' template');
  const choose = () => { selectedTemplate = card.dataset.template; markSelected(); };
  card.addEventListener('click', choose);
  card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
});

async function loadCurrentTemplate() {
  try {
    const data = await loadCurrentResume(); // null if this is a brand new resume
    if (data && data.template) {
      selectedTemplate = data.template;
    }
  } catch (err) {
    console.error(err);
  }
  markSelected();
}

document.getElementById('continueBtn').addEventListener('click', async (e) => { setBusy(e.currentTarget, true, 'Saving choice…');
  const msgEl = document.getElementById('msg');
  try {
    await saveCurrentResume({ template: selectedTemplate });
    window.location.href = 'builder.html';
  } catch (err) {
    msgEl.className = 'error';
    msgEl.textContent = err.message;
    setBusy(e.currentTarget, false);
  }
});

renderThumbnails();
loadCurrentTemplate();

// Re-scale thumbnails if the window is resized (cards reflow at different widths)
window.addEventListener('resize', () => {
  clearTimeout(window._thumbResizeTimer);
  window._thumbResizeTimer = setTimeout(renderThumbnails, 200);
});
