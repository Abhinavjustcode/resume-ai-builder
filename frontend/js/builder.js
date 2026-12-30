// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

const msgEl = document.getElementById('msg');
let currentSkills = [];
let selectedTemplate = 'modern-ats';
let designAccent = '';
let designFont = '';
let previewZoom = 1;
const ACCENTS = ['#ff6b57','#2a9d8f','#e8a13a','#6fa860','#8f7fe8','#f27d9d','#1f6f7a','#22304a'];
let resumeType = 'base';

// ---------- Tabs ----------
function activateTab(name) {
  document.querySelectorAll('.tab-btn').forEach((b) => {
    const on = b.dataset.tab === name;
    b.classList.toggle('selected', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.tab-content').forEach((c) => {
    const on = c.id === 'tab-' + name;
    c.classList.toggle('active', on);
    c.classList.toggle('hidden', !on);
  });
}
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => activateTab(btn.dataset.tab));
});
activateTab('basic');

// ---------- Resume type toggle ----------
const baseBtn = document.getElementById('baseBtn');
const tailoredBtn = document.getElementById('tailoredBtn');
const targetJobTitleInput = document.getElementById('targetJobTitle');
const targetJobDescriptionInput = document.getElementById('targetJobDescription');

function setResumeType(type) {
  resumeType = type;
  baseBtn.classList.toggle('selected', type === 'base');
  tailoredBtn.classList.toggle('selected', type === 'tailored');
  targetJobTitleInput.style.display = type === 'tailored' ? 'block' : 'none';
  targetJobDescriptionInput.style.display = type === 'tailored' ? 'block' : 'none';
  schedulePreviewUpdate();
}
baseBtn.addEventListener('click', () => setResumeType('base'));
tailoredBtn.addEventListener('click', () => setResumeType('tailored'));

// ---------- Job category + skill suggestions ----------
const jobCategorySelect = document.getElementById('jobCategory');
getJobCategoryNames().forEach((cat) => {
  const opt = document.createElement('option');
  opt.value = cat;
  opt.textContent = cat;
  jobCategorySelect.appendChild(opt);
});

function renderSkillSuggestions() {
  const suggestions = getSuggestedSkills(jobCategorySelect.value);
  const box = document.getElementById('skillSuggestions');
  box.innerHTML = '';
  suggestions.forEach((skill) => {
    const chip = document.createElement('span');
    chip.className = 'chip suggestion';
    chip.textContent = '+ ' + skill;
    chip.addEventListener('click', () => addSkill(skill));
    box.appendChild(chip);
  });
}
jobCategorySelect.addEventListener('change', () => { renderSkillSuggestions(); schedulePreviewUpdate(); });

// ---------- Skills chips ----------
function renderSkillChips() {
  const box = document.getElementById('skillChips');
  box.innerHTML = '';
  currentSkills.forEach((skill, i) => {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = skill + ' ×';
    chip.addEventListener('click', () => {
      currentSkills.splice(i, 1);
      renderSkillChips();
      schedulePreviewUpdate();
    });
    box.appendChild(chip);
  });
}

function addSkill(skill) {
  skill = skill.trim();
  if (skill && !currentSkills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
    currentSkills.push(skill);
    renderSkillChips();
    schedulePreviewUpdate();
  }
}

document.getElementById('skillInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addSkill(e.target.value);
    e.target.value = '';
  }
});

// ---------- Dynamic Links entries ----------
function addLinkRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="link-label" placeholder="Label (e.g. Portfolio, Behance)" />
      <input type="text" class="link-url" placeholder="https://..." />
    </div>
    <div class="row-actions"><button type="button" class="move-btn" data-move="-1" aria-label="Move up">↑</button><button type="button" class="move-btn" data-move="1" aria-label="Move down">↓</button><button type="button" class="remove-btn">Remove</button></div>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  row.querySelector('.link-label').value=data.label||''; row.querySelector('.link-url').value=data.url||'';
  document.getElementById('linksList').appendChild(row);
}
document.getElementById('addLink').addEventListener('click', () => { addLinkRow(); schedulePreviewUpdate(); });

// ---------- Dynamic Certification entries ----------
function addCertificationRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="cert-name" placeholder="Certification name" />
      <input type="text" class="cert-issuer" placeholder="Issued by (e.g. CompTIA, Coursera)" />
      <input type="text" class="cert-date" placeholder="Date (e.g. April 2025)" />
      <input type="text" class="cert-link" placeholder="Verification link (optional)" />
    </div>
    <div class="row-actions"><button type="button" class="move-btn" data-move="-1" aria-label="Move up">↑</button><button type="button" class="move-btn" data-move="1" aria-label="Move down">↓</button><button type="button" class="remove-btn">Remove</button></div>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  row.querySelector('.cert-name').value=data.name||''; row.querySelector('.cert-issuer').value=data.issuer||''; row.querySelector('.cert-date').value=data.date||''; row.querySelector('.cert-link').value=data.link||'';
  document.getElementById('certificationsList').appendChild(row);
}
document.getElementById('addCertification').addEventListener('click', () => { addCertificationRow(); schedulePreviewUpdate(); });

// ---------- Dynamic Education entries ----------
function addEducationRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="edu-degree" placeholder="Degree (e.g. B.Tech Computer Science)" />
      <input type="text" class="edu-institution" placeholder="Institution name" />
      <input type="text" class="edu-year" placeholder="Year (e.g. 2022-2026)" />
      <input type="text" class="edu-percentage" placeholder="Percentage / CGPA" />
    </div>
    <div class="row-actions"><button type="button" class="move-btn" data-move="-1" aria-label="Move up">↑</button><button type="button" class="move-btn" data-move="1" aria-label="Move down">↓</button><button type="button" class="remove-btn">Remove</button></div>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  row.querySelector('.edu-degree').value=data.degree||''; row.querySelector('.edu-institution').value=data.institution||''; row.querySelector('.edu-year').value=data.year||''; row.querySelector('.edu-percentage').value=data.percentage||'';
  document.getElementById('educationList').appendChild(row);
}

// ---------- Dynamic Experience entries ----------
function addExperienceRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="exp-company" placeholder="Company name" />
      <input type="text" class="exp-role" placeholder="Role / Title" />
      <input type="text" class="exp-duration" placeholder="Duration (e.g. Jun 2025 - Aug 2025)" />
      <input type="text" class="exp-location" placeholder="Location (e.g. Remote, City)" />
    </div>
    <textarea class="exp-description" placeholder="What did you do? One achievement per line works best"></textarea>
    <div class="ai-improve-row"><button type="button" class="ai-improve-btn" data-improve="experience">✨ Improve with AI</button></div>
    <div class="ai-suggestion hidden" aria-live="polite"></div>
    <div class="row-actions"><button type="button" class="move-btn" data-move="-1" aria-label="Move up">↑</button><button type="button" class="move-btn" data-move="1" aria-label="Move down">↓</button><button type="button" class="remove-btn">Remove</button></div>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  row.querySelector('.exp-company').value=data.company||''; row.querySelector('.exp-role').value=data.role||''; row.querySelector('.exp-duration').value=data.duration||''; row.querySelector('.exp-location').value=data.location||''; row.querySelector('.exp-description').value=data.description||'';
  document.getElementById('experienceList').appendChild(row);
}

// ---------- Dynamic Project entries ----------
function addProjectRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <input type="text" class="proj-title" placeholder="Project title" />
    <textarea class="proj-description" placeholder="What you built, tech used, and the result — rough is fine, AI can polish it"></textarea>
    <div class="ai-improve-row"><button type="button" class="ai-improve-btn" data-improve="project">✨ Improve with AI</button></div>
    <div class="ai-suggestion hidden" aria-live="polite"></div>
    <div class="grid-2">
      <input type="text" class="proj-link" placeholder="Live demo / preview link" />
      <input type="text" class="proj-github" placeholder="GitHub / source code link" />
    </div>
    <div class="row-actions"><button type="button" class="move-btn" data-move="-1" aria-label="Move up">↑</button><button type="button" class="move-btn" data-move="1" aria-label="Move down">↓</button><button type="button" class="remove-btn">Remove</button></div>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  row.querySelector('.proj-title').value=data.title||''; row.querySelector('.proj-description').value=data.description||''; row.querySelector('.proj-link').value=data.link||''; row.querySelector('.proj-github').value=data.githubLink||'';
  document.getElementById('projectsList').appendChild(row);
}

document.getElementById('addEducation').addEventListener('click', () => { addEducationRow(); schedulePreviewUpdate(); });
document.getElementById('addExperience').addEventListener('click', () => { addExperienceRow(); schedulePreviewUpdate(); });
document.getElementById('addProject').addEventListener('click', () => { addProjectRow(); schedulePreviewUpdate(); });

// ---------- Collect current form data ----------
function collectFormData() {
  const education = Array.from(document.querySelectorAll('#educationList .entry-row')).map((row) => ({
    degree: row.querySelector('.edu-degree').value.trim(),
    institution: row.querySelector('.edu-institution').value.trim(),
    year: row.querySelector('.edu-year').value.trim(),
    percentage: row.querySelector('.edu-percentage').value.trim(),
  })).filter(e => e.degree || e.institution);

  const experience = Array.from(document.querySelectorAll('#experienceList .entry-row')).map((row) => ({
    company: row.querySelector('.exp-company').value.trim(),
    role: row.querySelector('.exp-role').value.trim(),
    duration: row.querySelector('.exp-duration').value.trim(),
    location: row.querySelector('.exp-location').value.trim(),
    description: row.querySelector('.exp-description').value.trim(),
  })).filter(e => e.company || e.role);

  const projects = Array.from(document.querySelectorAll('#projectsList .entry-row')).map((row) => ({
    title: row.querySelector('.proj-title').value.trim(),
    description: row.querySelector('.proj-description').value.trim(),
    link: row.querySelector('.proj-link').value.trim(),
    githubLink: row.querySelector('.proj-github').value.trim(),
  })).filter(p => p.title);

  const certifications = Array.from(document.querySelectorAll('#certificationsList .entry-row')).map((row) => ({
    name: row.querySelector('.cert-name').value.trim(),
    issuer: row.querySelector('.cert-issuer').value.trim(),
    date: row.querySelector('.cert-date').value.trim(),
    link: row.querySelector('.cert-link').value.trim(),
  })).filter(c => c.name);

  const links = Array.from(document.querySelectorAll('#linksList .entry-row')).map((row) => ({
    label: row.querySelector('.link-label').value.trim(),
    url: row.querySelector('.link-url').value.trim(),
  })).filter(l => l.label && l.url);

  return {
    title: document.getElementById('resumeTitle').value.trim() || 'Untitled Resume',
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    address: document.getElementById('address').value.trim(),
    linkedin: document.getElementById('linkedin').value.trim(),
    github: document.getElementById('github').value.trim(),
    links,
    jobCategory: jobCategorySelect.value,
    resumeType,
    targetJobTitle: document.getElementById('targetJobTitle').value.trim(),
    jobDescription: document.getElementById('targetJobDescription').value.trim(),
    summary: document.getElementById('summary').value.trim(),
    education,
    experience,
    projects,
    skills: currentSkills,
    certifications,
    template: selectedTemplate,
    designAccent,
    designFont,
  };
}


// ---------- Completion progress + autosave ----------
let autosaveTimer = null;
let builderReady = false;
function completionScore(data) {
  const checks = [
    ['Full name', !!data.fullName], ['Email', /.+@.+\..+/.test(data.email || '')],
    ['Phone', !!data.phone], ['Summary', (data.summary || '').length >= 60],
    ['Experience', data.experience.length > 0], ['Projects', data.projects.length > 0],
    ['Education', data.education.length > 0], ['5+ skills', data.skills.length >= 5],
    ['Links', !!(data.linkedin || data.github || data.links.length)],
  ];
  const done = checks.filter(([, ok]) => ok).length;
  return { pct: Math.round((done / checks.length) * 100), missing: checks.filter(([, ok]) => !ok).map(([n]) => n) };
}
function updateProgress() {
  const bar = document.getElementById('completionBar');
  const label = document.getElementById('completionLabel');
  const missingEl = document.getElementById('completionMissing');
  if (!bar || !label) return;
  const { pct, missing } = completionScore(collectFormData());
  bar.style.width = pct + '%';
  label.textContent = `Resume ${pct}% complete`;
  if (missingEl) missingEl.textContent = missing.length ? `Next: add ${missing.slice(0, 3).join(', ')}` : 'Looking complete — save and download!';
  const data = collectFormData();
  const sectionDone = {
    basic: !!(data.fullName && /[^@\s]+@[^@\s]+\.[^@\s]+/.test(data.email || '')),
    links: !!(data.linkedin || data.github || data.links.length),
    experience: data.experience.length > 0,
    projects: data.projects.length > 0,
    education: data.education.length > 0,
    skills: data.skills.length >= 5,
  };
  document.querySelectorAll('[data-check]').forEach((el) => {
    el.textContent = sectionDone[el.dataset.check] ? '✓' : '';
    el.closest('.tab-btn')?.classList.toggle('done', !!sectionDone[el.dataset.check]);
  });
  const sc = document.getElementById('summaryCount');
  if (sc) { const w = (data.summary || '').split(/\s+/).filter(Boolean).length; sc.textContent = w ? `(${w} words${w < 25 ? ' — aim for 40–70' : w > 90 ? ' — a bit long' : ' — good length'})` : ''; }
}
function scheduleAutosave() {
  if (!builderReady) return;
  const status = document.getElementById('msg');
  if (status) status.textContent = 'Unsaved changes…';
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(async () => {
    try {
      await saveCurrentResume(collectFormData());
      if (status) status.textContent = '✓ Autosaved ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    } catch { if (status) status.textContent = 'Autosave failed — click Save to retry.'; }
  }, 3500);
}
function validateForDownload(data) {
  if (!data.fullName) return 'Add your full name in Basic Info before downloading.';
  if (!/.+@.+\..+/.test(data.email || '')) return 'Add a valid email in Basic Info before downloading.';
  return '';
}

// ---------- Live preview ----------
let previewTimer = null;
function schedulePreviewUpdate() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    document.getElementById('resumePreview').innerHTML = renderResumeTemplate(selectedTemplate, collectFormData());
    if (window._applyPreviewZoom) window._applyPreviewZoom();
    updateProgress();
  }, 200);
}

// Use event delegation so dynamically-added rows also trigger live preview
document.querySelector('.builder-form-panel').addEventListener('input', () => { schedulePreviewUpdate(); scheduleAutosave(); });
document.querySelector('.builder-top')?.addEventListener('input', () => { schedulePreviewUpdate(); scheduleAutosave(); });

// ---------- File upload (PDF/DOCX/TXT) ----------
document.getElementById('importFile').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  const statusEl = document.getElementById('fileImportStatus');
  if (!file) return;

  statusEl.textContent = 'Reading file...';
  try {
    const text = await extractTextFromFile(file);
    if (!text || !text.trim()) {
      statusEl.textContent = 'Could not find any text in that file — try pasting the text directly instead.';
      return;
    }
    document.getElementById('importText').value = text.trim();
    statusEl.textContent = `Loaded "${file.name}". Click "Auto-fill Form with AI" below to continue.`;
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  }
});

// ---------- AI Auto-fill ----------
document.getElementById('importBtn').addEventListener('click', async () => {
  const rawText = document.getElementById('importText').value.trim();
  const statusEl = document.getElementById('importStatus');
  if (!rawText) {
    statusEl.textContent = 'Paste some text first.';
    return;
  }
  statusEl.textContent = 'AI is reading your text...';
  const importBtn = document.getElementById('importBtn'); setBusy(importBtn, true, 'Auto-filling…');

  try {
    const data = await apiRequest('/ai/extract', 'POST', { rawText }, true);
    const ex = data.extracted || {};

    if (ex.fullName) document.getElementById('fullName').value = ex.fullName;
    if (ex.email) document.getElementById('email').value = ex.email;
    if (ex.phone) document.getElementById('phone').value = ex.phone;
    if (ex.address) document.getElementById('address').value = ex.address;
    if (ex.linkedin) document.getElementById('linkedin').value = ex.linkedin;
    if (ex.github) document.getElementById('github').value = ex.github;
    if (ex.summary) document.getElementById('summary').value = ex.summary;

    document.getElementById('educationList').innerHTML = '';
    (ex.education || []).forEach((edu) => addEducationRow(edu));
    if (!(ex.education || []).length) addEducationRow();

    document.getElementById('experienceList').innerHTML = '';
    (ex.experience || []).forEach((exp) => addExperienceRow(exp));
    if (!(ex.experience || []).length) addExperienceRow();

    document.getElementById('projectsList').innerHTML = '';
    (ex.projects || []).forEach((proj) => addProjectRow(proj));
    if (!(ex.projects || []).length) addProjectRow();

    document.getElementById('certificationsList').innerHTML = '';
    (ex.certifications || []).forEach((cert) => addCertificationRow(cert));

    document.getElementById('linksList').innerHTML = '';
    (ex.links || []).forEach((link) => addLinkRow(link));

    if (ex.skills && ex.skills.length) {
      currentSkills = ex.skills;
      renderSkillChips();
    }

    statusEl.textContent = data.notice || 'Done! Review the tabs below and adjust anything needed.';
    schedulePreviewUpdate(); scheduleAutosave();
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  } finally { setBusy(document.getElementById('importBtn'), false); }
});


// ---------- Design controls: template / accent / font / zoom ----------
function initDesignControls() {
  const sel = document.getElementById('templateSelect');
  if (sel && typeof TEMPLATE_CATALOG !== 'undefined') {
    TEMPLATE_CATALOG.forEach((tpl) => {
      const o = document.createElement('option');
      o.value = tpl.id; o.textContent = tpl.name + (ATS_SAFE_TEMPLATES.includes(tpl.id) ? ' · ATS' : '');
      sel.appendChild(o);
    });
    sel.value = selectedTemplate;
    sel.addEventListener('change', () => { selectedTemplate = sel.value; schedulePreviewUpdate(); scheduleAutosave(); });
  }
  const fontSel = document.getElementById('fontSelect');
  if (fontSel) fontSel.addEventListener('change', () => { designFont = fontSel.value; schedulePreviewUpdate(); scheduleAutosave(); });
  const row = document.getElementById('accentRow');
  if (row) ACCENTS.forEach((hex) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'accent-dot'; b.style.background = hex;
    b.title = 'Accent ' + hex; b.setAttribute('aria-label', 'Accent color ' + hex);
    b.addEventListener('click', () => {
      designAccent = designAccent === hex ? '' : hex;
      row.querySelectorAll('.accent-dot').forEach((d) => d.classList.toggle('selected', d === b && !!designAccent));
      schedulePreviewUpdate(); scheduleAutosave();
    });
    row.appendChild(b);
  });
  const applyZoom = () => {
    const inner = document.querySelector('#resumePreview > div');
    if (inner) inner.style.transform = `scale(${previewZoom})`;
  };
  document.getElementById('zoomInBtn')?.addEventListener('click', () => { previewZoom = Math.min(1.6, previewZoom + 0.1); applyZoom(); });
  document.getElementById('zoomOutBtn')?.addEventListener('click', () => { previewZoom = Math.max(0.55, previewZoom - 0.1); applyZoom(); });
  window._applyPreviewZoom = applyZoom;
}
function syncDesignControls() {
  const sel = document.getElementById('templateSelect'); if (sel) sel.value = selectedTemplate;
  const fontSel = document.getElementById('fontSelect'); if (fontSel) fontSel.value = designFont || '';
  document.querySelectorAll('#accentRow .accent-dot').forEach((d, i) => d.classList.toggle('selected', ACCENTS[i] === designAccent));
}

// ---------- Load existing resume ----------
async function loadResume() {
  try {
    const data = await loadCurrentResume();
    if (data && data._id) {
      document.getElementById('resumeTitle').value = data.title || '';
      document.getElementById('fullName').value = data.fullName || '';
      document.getElementById('email').value = data.email || '';
      document.getElementById('phone').value = data.phone || '';
      document.getElementById('address').value = data.address || '';
      document.getElementById('linkedin').value = data.linkedin || '';
      document.getElementById('github').value = data.github || '';
      document.getElementById('summary').value = data.summary || '';
      document.getElementById('targetJobTitle').value = data.targetJobTitle || '';
      document.getElementById('targetJobDescription').value = data.jobDescription || '';

      if (data.jobCategory) jobCategorySelect.value = data.jobCategory;
      renderSkillSuggestions();

      currentSkills = data.skills || [];
      renderSkillChips();

      (data.education || []).forEach((edu) => addEducationRow(edu));
      (data.experience || []).forEach((exp) => addExperienceRow(exp));
      (data.projects || []).forEach((proj) => addProjectRow(proj));
      (data.certifications || []).forEach((cert) => addCertificationRow(cert));
      (data.links || []).forEach((link) => addLinkRow(link));

      selectedTemplate = typeof normalizeTemplateId === 'function' ? normalizeTemplateId(data.template) : (data.template || 'modern-ats');
      designAccent = data.designAccent || '';
      designFont = data.designFont || '';
      setResumeType(data.resumeType || 'base');
    }
  } catch (err) {
    console.error(err);
  }
  if (document.getElementById('educationList').children.length === 0) addEducationRow();
  if (document.getElementById('experienceList').children.length === 0) addExperienceRow();
  if (document.getElementById('projectsList').children.length === 0) addProjectRow();
  if (!jobCategorySelect.value) renderSkillSuggestions();

  syncDesignControls();
  schedulePreviewUpdate();
  builderReady = true;
}

document.getElementById('newResumeBtn').addEventListener('click', () => {
  if (confirm('Start a new resume? Your currently open resume is already saved separately, so nothing will be lost.')) {
    clearCurrentResumeId();
    window.location.href = 'templates.html';
  }
});

// ---------- Save ----------
document.getElementById('saveBtn').addEventListener('click', async (e) => {
  const data = collectFormData();
  if (!data.fullName && !data.email && !data.summary) { showToast('Add at least your name, email, or summary before saving.', 'error'); return; }
  setBusy(e.currentTarget, true, 'Saving…');
  try {
    await saveCurrentResume(data);
    document.getElementById('msg').textContent = '✓ Saved ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    showToast('Resume saved successfully!', 'success');
  } catch (err) { showToast(err.message, 'error'); }
  finally { setBusy(e.currentTarget, false); }
});

// ---------- Download (PDF or Word, via dropdown) ----------
function downloadHint() {
  const problem = validateForDownload(collectFormData());
  if (problem) showToast(problem + ' Downloading anyway — you can fix it and re-download.', 'info');
}
document.getElementById('downloadBtn').addEventListener('click', (e) => {
  downloadHint();
  showDownloadMenu(e.currentTarget, selectedTemplate, collectFormData);
});
document.getElementById('downloadPdfBtn')?.addEventListener('click', () => {
  downloadHint();
  try { downloadResumeAsPdf(collectFormData(), selectedTemplate); showToast('PDF downloaded — ATS-ready selectable text.', 'success'); }
  catch (err) { showToast('PDF failed: ' + err.message, 'error'); }
});
document.getElementById('downloadWordBtn')?.addEventListener('click', () => {
  downloadHint();
  try { downloadResumeAsWord(selectedTemplate, collectFormData()); showToast('Word file downloaded.', 'success'); }
  catch (err) { showToast('Word download failed: ' + err.message, 'error'); }
});
document.getElementById('stickySaveBtn')?.addEventListener('click', () => document.getElementById('saveBtn').click());

// ---------- Full Screen Preview ----------
document.getElementById('fullscreenBtn').addEventListener('click', () => {
  const overlay = document.createElement('div');
  overlay.className = 'fullscreen-preview-overlay';
  overlay.innerHTML = `
    <button type="button" class="fullscreen-preview-close" id="closeFullscreen">✕</button>
    <div class="fullscreen-preview-inner">${renderResumeTemplate(selectedTemplate, collectFormData())}</div>
  `;
  document.body.appendChild(overlay);

  function close() { overlay.remove(); }
  document.getElementById('closeFullscreen').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
});

document.getElementById('sampleDataBtn')?.addEventListener('click', () => {
  if (!confirm('Load sample data into the form? Your saved resume will not change until you click Save.')) return;
  const s = SAMPLE_RESUME_DATA;
  document.getElementById('fullName').value = s.fullName;
  document.getElementById('email').value = s.email;
  document.getElementById('phone').value = s.phone;
  document.getElementById('address').value = s.address;
  document.getElementById('linkedin').value = s.linkedin;
  document.getElementById('github').value = s.github;
  document.getElementById('summary').value = s.summary;
  jobCategorySelect.value = s.jobCategory;
  renderSkillSuggestions();
  currentSkills = [...s.skills]; renderSkillChips();
  document.getElementById('educationList').innerHTML = ''; s.education.forEach(addEducationRow);
  document.getElementById('experienceList').innerHTML = ''; s.experience.forEach(addExperienceRow);
  document.getElementById('projectsList').innerHTML = ''; s.projects.forEach(addProjectRow);
  document.getElementById('certificationsList').innerHTML = ''; s.certifications.forEach(addCertificationRow);
  document.getElementById('linksList').innerHTML = ''; s.links.forEach(addLinkRow);
  schedulePreviewUpdate();
  showToast('Sample data loaded — edit it to make it yours.', 'info');
});

// ---------- AI suggestions (Improve with AI) ----------
function aiContextFor(type, row) {
  const data = collectFormData();
  return {
    role: row?.querySelector('.exp-role')?.value || data.targetJobTitle || data.jobCategory || '',
    title: row?.querySelector('.proj-title')?.value || data.targetJobTitle || '',
    keywords: data.jobDescription ? data.jobDescription.slice(0, 600) : (data.targetJobTitle || ''),
    skills: data.skills,
  };
}
function showAiSuggestion(panel, improved, source, onApply) {
  panel.classList.remove('hidden');
  panel.innerHTML = '';
  const head = document.createElement('div');
  head.className = 'ai-suggestion-head';
  head.textContent = source === 'ai' ? '✨ AI suggestion — ATS-friendly version' : '✨ Suggestion (generated locally)';
  const body = document.createElement('div');
  body.className = 'ai-suggestion-body';
  body.textContent = improved;
  const actions = document.createElement('div');
  actions.className = 'ai-suggestion-actions';
  const mk = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.addEventListener('click', fn); actions.appendChild(b); return b; };
  mk('Apply', 'ai-apply-btn', () => { onApply(improved); panel.classList.add('hidden'); schedulePreviewUpdate(); scheduleAutosave(); showToast('Applied — review and tweak before saving.', 'success'); });
  mk('Copy', 'secondary-btn', async () => { try { await navigator.clipboard.writeText(improved); showToast('Copied.', 'success'); } catch { showToast('Copy failed — select the text manually.', 'error'); } });
  mk('Dismiss', 'secondary-btn', () => panel.classList.add('hidden'));
  panel.append(head, body, actions);
}
async function runAiImprove(btn) {
  const type = btn.dataset.improve;
  const row = btn.closest('.entry-row');
  let target = null; let panel = null; let text = '';
  if (type === 'summary') { target = document.getElementById('summary'); panel = document.getElementById('suggest-summary'); text = target.value; }
  else if (type === 'skills') { panel = document.getElementById('suggest-skills'); text = currentSkills.join(', '); }
  else if (type === 'experience') { target = row?.querySelector('.exp-description'); panel = row?.querySelector('.ai-suggestion'); text = target?.value || ''; }
  else if (type === 'project') { target = row?.querySelector('.proj-description'); panel = row?.querySelector('.ai-suggestion'); text = target?.value || ''; }
  if (!panel) return;
  if (type !== 'skills' && text.trim().length < 12) { showToast('Write a rough line first — AI will polish it.', 'info'); target?.focus(); return; }
  setBusy(btn, true, '✨ Thinking…');
  try {
    const data = await apiRequest('/ai/improve', 'POST', { type, text, context: aiContextFor(type, row) }, true);
    showAiSuggestion(panel, data.improved || '', data.source, (improved) => {
      if (type === 'skills') {
        improved.split(',').map((x) => x.trim()).filter(Boolean).forEach(addSkill);
      } else if (target) { target.value = improved; }
    });
    const regen = document.createElement('button');
    regen.type = 'button'; regen.className = 'secondary-btn'; regen.textContent = 'Regenerate';
    regen.addEventListener('click', () => runAiImprove(btn));
    panel.querySelector('.ai-suggestion-actions')?.appendChild(regen);
  } catch (err) {
    showToast('AI suggestion failed: ' + err.message, 'error');
  } finally { setBusy(btn, false); }
}
document.addEventListener('click', (e) => {
  const aiBtn = e.target.closest?.('[data-improve]');
  if (aiBtn) { runAiImprove(aiBtn); return; }
  const moveBtn = e.target.closest?.('.move-btn');
  if (moveBtn) {
    const row = moveBtn.closest('.entry-row');
    const dir = Number(moveBtn.dataset.move);
    const sibling = dir < 0 ? row.previousElementSibling : row.nextElementSibling;
    if (row && sibling) {
      if (dir < 0) row.parentNode.insertBefore(row, sibling);
      else row.parentNode.insertBefore(sibling, row);
      schedulePreviewUpdate(); scheduleAutosave();
    }
  }
});

// Defensive init: one failing widget must never kill the form.
function safeInit(fn, label) { try { fn(); } catch (err) { console.error(label, err); } }
safeInit(initDesignControls, 'design controls');
safeInit(() => { loadResume(); }, 'load resume');
