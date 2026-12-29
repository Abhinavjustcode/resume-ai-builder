// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

const msgEl = document.getElementById('msg');
let currentSkills = [];
let selectedTemplate = 'modern';
let resumeType = 'base';

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('selected'));
    document.querySelectorAll('.tab-content').forEach((c) => c.classList.add('hidden'));
    btn.classList.add('selected');
    document.getElementById('tab-' + btn.dataset.tab).classList.remove('hidden');
  });
});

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
  if (skill && !currentSkills.includes(skill)) {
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
      <input type="text" class="link-label" placeholder="Label (e.g. Portfolio, Behance)" value="${data.label || ''}" />
      <input type="text" class="link-url" placeholder="https://..." value="${data.url || ''}" />
    </div>
    <button type="button" class="remove-btn">Remove</button>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  document.getElementById('linksList').appendChild(row);
}
document.getElementById('addLink').addEventListener('click', () => { addLinkRow(); schedulePreviewUpdate(); });

// ---------- Dynamic Certification entries ----------
function addCertificationRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="cert-name" placeholder="Certification name" value="${data.name || ''}" />
      <input type="text" class="cert-issuer" placeholder="Issued by (e.g. CompTIA, Coursera)" value="${data.issuer || ''}" />
      <input type="text" class="cert-date" placeholder="Date (e.g. April 2025)" value="${data.date || ''}" />
      <input type="text" class="cert-link" placeholder="Verification link (optional)" value="${data.link || ''}" />
    </div>
    <button type="button" class="remove-btn">Remove</button>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  document.getElementById('certificationsList').appendChild(row);
}
document.getElementById('addCertification').addEventListener('click', () => { addCertificationRow(); schedulePreviewUpdate(); });

// ---------- Dynamic Education entries ----------
function addEducationRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="edu-degree" placeholder="Degree (e.g. B.Tech Computer Science)" value="${data.degree || ''}" />
      <input type="text" class="edu-institution" placeholder="Institution name" value="${data.institution || ''}" />
      <input type="text" class="edu-year" placeholder="Year (e.g. 2022-2026)" value="${data.year || ''}" />
      <input type="text" class="edu-percentage" placeholder="Percentage / CGPA" value="${data.percentage || ''}" />
    </div>
    <button type="button" class="remove-btn">Remove</button>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  document.getElementById('educationList').appendChild(row);
}

// ---------- Dynamic Experience entries ----------
function addExperienceRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <div class="grid-2">
      <input type="text" class="exp-company" placeholder="Company name" value="${data.company || ''}" />
      <input type="text" class="exp-role" placeholder="Role / Title" value="${data.role || ''}" />
      <input type="text" class="exp-duration" placeholder="Duration (e.g. Jun 2025 - Aug 2025)" value="${data.duration || ''}" />
      <input type="text" class="exp-location" placeholder="Location (e.g. Remote, City)" value="${data.location || ''}" />
    </div>
    <textarea class="exp-description" placeholder="What did you do? One achievement per line works best">${data.description || ''}</textarea>
    <button type="button" class="remove-btn">Remove</button>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
  document.getElementById('experienceList').appendChild(row);
}

// ---------- Dynamic Project entries ----------
function addProjectRow(data = {}) {
  const row = document.createElement('div');
  row.className = 'entry-row';
  row.innerHTML = `
    <input type="text" class="proj-title" placeholder="Project title" value="${data.title || ''}" />
    <textarea class="proj-description" placeholder="Short description">${data.description || ''}</textarea>
    <div class="grid-2">
      <input type="text" class="proj-link" placeholder="Live demo / preview link" value="${data.link || ''}" />
      <input type="text" class="proj-github" placeholder="GitHub / source code link" value="${data.githubLink || ''}" />
    </div>
    <button type="button" class="remove-btn">Remove</button>
  `;
  row.querySelector('.remove-btn').addEventListener('click', () => { row.remove(); schedulePreviewUpdate(); });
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
  };
}

// ---------- Live preview ----------
let previewTimer = null;
function schedulePreviewUpdate() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    document.getElementById('resumePreview').innerHTML = renderResumeTemplate(selectedTemplate, collectFormData());
  }, 200);
}

// Use event delegation so dynamically-added rows also trigger live preview
document.querySelector('.builder-form-panel').addEventListener('input', schedulePreviewUpdate);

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

    statusEl.textContent = 'Done! Review the tabs below and adjust anything needed.';
    schedulePreviewUpdate();
  } catch (err) {
    statusEl.textContent = 'Error: ' + err.message;
  }
});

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

      selectedTemplate = data.template || 'modern';
      setResumeType(data.resumeType || 'base');
    }
  } catch (err) {
    console.error(err);
  }
  if (document.getElementById('educationList').children.length === 0) addEducationRow();
  if (document.getElementById('experienceList').children.length === 0) addExperienceRow();
  if (document.getElementById('projectsList').children.length === 0) addProjectRow();
  if (!jobCategorySelect.value) renderSkillSuggestions();

  schedulePreviewUpdate();
}

document.getElementById('newResumeBtn').addEventListener('click', () => {
  if (confirm('Start a new resume? Your currently open resume is already saved separately, so nothing will be lost.')) {
    clearCurrentResumeId();
    window.location.href = 'templates.html';
  }
});

// ---------- Save ----------
document.getElementById('saveBtn').addEventListener('click', async () => {
  try {
    await saveCurrentResume(collectFormData());
    showToast('Resume saved successfully!', 'success');
  } catch (err) {
    showToast(err.message, 'error');
  }
});

// ---------- Download (PDF or Word, via dropdown) ----------
document.getElementById('downloadBtn').addEventListener('click', (e) => {
  showDownloadMenu(e.currentTarget, selectedTemplate, collectFormData);
});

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

loadResume();
