// Template gallery: generated from TEMPLATE_CATALOG with filters + search.
if (!isLoggedIn()) window.location.href = 'login.html';

let selectedTemplate = 'modern-ats';
let activeFilter = 'all';
const grid = document.getElementById('templateGrid');

function buildCards() {
  grid.innerHTML = '';
  TEMPLATE_CATALOG.forEach((tpl) => {
    const card = document.createElement('div');
    card.className = 'template-card';
    card.dataset.template = tpl.id;
    card.dataset.cat = tpl.cat;
    card.dataset.name = tpl.name.toLowerCase();
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', 'Choose ' + tpl.name + ' template');
    const atsSafe = ATS_SAFE_TEMPLATES.includes(tpl.id);
    card.innerHTML = `
      <div class="template-preview-thumb" data-thumb></div>
      <strong></strong>
      <span class="${atsSafe ? 'badge-ats' : 'badge-visual'}">${atsSafe ? '🟢 ATS-Safe' : '🎨 Visual'}</span>
      <span class="badge-score">ATS ${tpl.ats}</span>${tpl.cat.includes('reference') ? '<span class="badge-ref">⭐ Reference</span>' : ''}
      <p class="hint" style="margin-top:8px"></p>
      <button type="button" class="secondary-btn view-full-btn">🔍 View Full Size</button>`;
    card.querySelector('strong').textContent = tpl.name;
    card.querySelector('p').textContent = tpl.desc;
    const choose = () => { selectedTemplate = tpl.id; markSelected(); };
    card.addEventListener('click', choose);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); }
    });
    card.querySelector('.view-full-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      openFullSizePreview(tpl.id);
    });
    grid.appendChild(card);
  });
}

function markSelected() {
  grid.querySelectorAll('.template-card').forEach((card) => {
    const on = card.dataset.template === selectedTemplate;
    card.classList.toggle('selected', on);
    card.setAttribute('aria-pressed', on);
  });
}

function renderThumbnails() {
  grid.querySelectorAll('.template-card:not([style*="none"])').forEach((card) => {
    const thumb = card.querySelector('[data-thumb]');
    if (!thumb || thumb.dataset.done) {
      if (thumb) rescale(thumb);
      return;
    }
    thumb.innerHTML = `<div class="thumb-scale-wrapper">${renderResumeTemplate(card.dataset.template, SAMPLE_RESUME_DATA)}</div>`;
    thumb.dataset.done = '1';
    rescale(thumb);
  });
}
function rescale(thumb) {
  const wrapper = thumb.querySelector('.thumb-scale-wrapper');
  if (!wrapper || !thumb.clientWidth) return;
  wrapper.style.width = '700px';
  wrapper.style.transform = `scale(${thumb.clientWidth / 700})`;
}

function openFullSizePreview(templateName) {
  const overlay = document.createElement('div');
  overlay.className = 'fullscreen-preview-overlay';
  overlay.innerHTML = `
    <button type="button" class="fullscreen-preview-close" aria-label="Close preview">✕</button>
    <div class="fullscreen-preview-inner">${renderResumeTemplate(templateName, SAMPLE_RESUME_DATA)}</div>`;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('.fullscreen-preview-close').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', function esc(e) {
    if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); }
  });
}

function applyFilter() {
  const q = (document.getElementById('templateSearch')?.value || '').trim().toLowerCase();
  let visible = 0;
  grid.querySelectorAll('.template-card').forEach((card) => {
    const matchCat = activeFilter === 'all' || card.dataset.cat.split(' ').includes(activeFilter);
    const matchQ = !q || card.dataset.name.includes(q) || card.dataset.cat.includes(q);
    const show = matchCat && matchQ;
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  });
  document.getElementById('noTemplates').style.display = visible ? 'none' : 'block';
  renderThumbnails();
}

document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');
    activeFilter = btn.dataset.filter;
    applyFilter();
  });
});
document.getElementById('templateSearch')?.addEventListener('input', applyFilter);

async function loadCurrentTemplate() {
  try {
    const data = await loadCurrentResume();
    if (data && data.template) selectedTemplate = typeof normalizeTemplateId === 'function' ? normalizeTemplateId(data.template) : data.template;
  } catch (err) { console.error(err); }
  markSelected();
}

document.getElementById('continueBtn').addEventListener('click', async (e) => {
  setBusy(e.currentTarget, true, 'Saving choice…');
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

buildCards();
renderThumbnails();
loadCurrentTemplate();
window.addEventListener('resize', () => {
  clearTimeout(window._thumbResizeTimer);
  window._thumbResizeTimer = setTimeout(renderThumbnails, 200);
});
