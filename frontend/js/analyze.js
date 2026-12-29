if (!isLoggedIn()) window.location.href = 'login.html';

const msgEl = document.getElementById('msg');
const resultBox = document.getElementById('resultBox');
const resumeTextEl = document.getElementById('resumeText');
const countEl = document.getElementById('resumeCount');

function scoreColor(v) { return v >= 75 ? '#00a35c' : v >= 50 ? '#e8890c' : '#e0245e'; }
const CIRCUMFERENCE = 283;

function updateCount() {
  const words = resumeTextEl.value.trim() ? resumeTextEl.value.trim().split(/\s+/).length : 0;
  if (countEl) countEl.textContent = words ? `${words} words` : '';
}
resumeTextEl.addEventListener('input', updateCount);

function renderScoreRing(label, value) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const color = scoreColor(v);
  const offset = CIRCUMFERENCE - (v / 100) * CIRCUMFERENCE;
  return `<div class="score-ring-wrap"><div class="score-ring">
    <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label="${escapeHtml(label)} ${v} out of 100">
      <circle class="bg" cx="60" cy="60" r="45"></circle>
      <circle class="fg" cx="60" cy="60" r="45" stroke="${color}" style="stroke-dashoffset:${offset};"></circle>
    </svg><div class="score-ring-value" style="color:${color};">${v}</div></div>
    <div class="hint" style="margin-top:-6px;">${escapeHtml(label)}</div></div>`;
}
function renderScoreBar(label, value) {
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const color = scoreColor(v);
  return `<div class="score-bar-row"><div class="score-bar-label"><span>${escapeHtml(label)}</span><strong style="color:${color};">${v}/100</strong></div>
    <div class="score-bar-track"><div class="score-bar-fill" style="width:${v}%;background:${color};"></div></div></div>`;
}
function renderList(items, emptyText) {
  if (!items?.length) return `<p class="hint">${escapeHtml(emptyText)}</p>`;
  return `<ul class="result-list">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>`;
}
function chips(items, cls) {
  return (items || []).map((k) => `<span class="chip ${cls}">${escapeHtml(k)}</span>`).join('');
}

function renderAnalysis(a) {
  const b = a.scoreBreakdown || {};
  const bullets = (a.rewrittenBulletExamples || []).map((x) => `
    <div class="entry-row bullet-example">
      <p class="hint">Original:</p><p>${escapeHtml(x.original)}</p>
      <p class="hint">Improved:</p><p class="improved">${escapeHtml(x.improved)}</p>
    </div>`).join('');
  resultBox.innerHTML = `
  <div class="analysis-box">
    ${a.notice ? `<p class="notice">${escapeHtml(a.notice)}</p>` : ''}
    <div class="score-ring-row">
      ${renderScoreRing('Overall Score', a.overallScore)}
      ${renderScoreRing('ATS Parse Score', a.atsScore)}
    </div>
    ${a.verdict ? `<p class="verdict">${escapeHtml(a.verdict)}</p>` : ''}
    <h3>Score Breakdown</h3>
    ${renderScoreBar('Content Quality', b.content)}
    ${renderScoreBar('ATS Formatting', b.atsFormatting)}
    ${renderScoreBar('Impact & Quantification', b.impactQuantification)}
    ${renderScoreBar('Keyword Match', b.keywordMatch)}
    <div class="result-section strengths"><h4>✅ Strengths</h4>${renderList(a.strengths, 'No strengths returned.')}</div>
    <div class="result-section weaknesses"><h4>⚠️ Weaknesses</h4>${renderList(a.weaknesses, 'No weaknesses returned.')}</div>
    ${a.matchedKeywords?.length ? `<div class="result-section matched"><h4>🎯 Keywords already matched</h4><div class="chip-row">${chips(a.matchedKeywords, 'matched-chip')}</div></div>` : ''}
    <div class="result-section keywords"><h4>🔑 Missing Keywords</h4><div class="chip-row">${chips(a.missingKeywords, 'suggestion') || '<p class="hint">None found — great match.</p>'}</div></div>
    <div class="result-section warnings"><h4>🤖 ATS Formatting Warnings</h4>${renderList(a.atsWarnings, 'No formatting risks detected.')}</div>
    <div class="result-section suggestions"><h4>💡 Suggestions</h4>${renderList(a.suggestions, 'No suggestions returned.')}
      <button type="button" class="secondary-btn small-btn" id="copySuggestions">Copy suggestions</button></div>
    ${bullets ? `<div class="result-section bullets"><h4>✍️ Rewritten Bullet Examples</h4>${bullets}</div>` : ''}
  </div>`;
  document.getElementById('copySuggestions')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText((a.suggestions || []).map((s) => `• ${s}`).join('\n'));
      showToast('Suggestions copied.', 'success');
    } catch { showToast('Copy failed — select the text manually.', 'error'); }
  });
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.getElementById('sampleBtn')?.addEventListener('click', () => {
  resumeTextEl.value = `Priya Sharma\nSoftware Engineer | priya@example.com | Bengaluru, India\nSummary: Backend engineer with 4 years building Node.js APIs serving 2M requests/day.\nExperience: Software Engineer at TechNova (2023–Present). Led migration to microservices, cutting deployment time by 40%. Built analytics dashboard used by 50+ teams.\nSkills: JavaScript, Node.js, Express, MongoDB, PostgreSQL, Docker, AWS, Git\nProjects: TaskFlow — Kanban app with real-time sync, 300+ signups.\nEducation: B.Tech Computer Science, NIT Surathkal, 2022.`;
  document.getElementById('jobTitle').value = 'Backend Developer';
  document.getElementById('jobDescription').value = 'We need a backend developer with Node.js, Express, MongoDB, REST APIs, Docker, AWS, Redis, testing and CI/CD experience.';
  updateCount();
  showToast('Sample loaded — click Analyze Resume.', 'info');
});
document.getElementById('clearBtn')?.addEventListener('click', () => {
  resumeTextEl.value = '';
  document.getElementById('jobTitle').value = '';
  document.getElementById('jobDescription').value = '';
  resultBox.innerHTML = '';
  msgEl.textContent = '';
  updateCount();
  resumeTextEl.focus();
});

document.getElementById('analyzeBtn').addEventListener('click', async () => {
  const btn = document.getElementById('analyzeBtn');
  const resumeText = resumeTextEl.value.trim();
  const jobTitle = document.getElementById('jobTitle').value.trim();
  const jobDescription = document.getElementById('jobDescription').value.trim();
  msgEl.textContent = '';
  if (resumeText.length < 80) {
    msgEl.className = 'error';
    msgEl.textContent = 'Please paste a fuller resume first — or click “Load sample” to try it instantly.';
    resumeTextEl.focus();
    return;
  }
  resultBox.innerHTML = '<div class="analysis-box loading-box"><div class="spinner" aria-hidden="true"></div><p>Analyzing ATS parseability, keywords, and impact…</p></div>';
  setBusy(btn, true, 'Analyzing…');
  try {
    const data = await apiRequest('/ai/analyze', 'POST', { resumeText, jobTitle, jobDescription }, true);
    renderAnalysis(data.analysis);
    showToast('Analysis complete.', 'success');
  } catch (err) {
    resultBox.innerHTML = '';
    msgEl.className = 'error';
    msgEl.textContent = err.message;
  } finally { setBusy(btn, false); }
});
updateCount();
