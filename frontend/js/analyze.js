// You do NOT need to edit this file.

if (!isLoggedIn()) {
  window.location.href = 'login.html';
}

const msgEl = document.getElementById('msg');
const resultBox = document.getElementById('resultBox');

function scoreColor(v) {
  if (v >= 75) return '#00b368';
  if (v >= 50) return '#f0a500';
  return '#FF375F';
}

const CIRCUMFERENCE = 283; // 2 * PI * 45, matches the SVG radius below

function renderScoreRing(label, value) {
  const color = scoreColor(value);
  const offset = CIRCUMFERENCE - (value / 100) * CIRCUMFERENCE;
  return `
    <div class="score-ring-wrap">
      <div class="score-ring">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle class="bg" cx="60" cy="60" r="45"></circle>
          <circle class="fg" cx="60" cy="60" r="45" stroke="${color}" style="stroke-dashoffset:${offset};"></circle>
        </svg>
        <div class="score-ring-value" style="color:${color};">${value}</div>
      </div>
      <div class="hint" style="margin-top:-6px;">${label}</div>
    </div>`;
}

function renderScoreBar(label, value) {
  const color = scoreColor(value);
  return `
    <div style="margin-bottom:16px;">
      <div style="display:flex; justify-content:space-between; font-size:13.5px; margin-bottom:5px;">
        <span>${label}</span><strong style="color:${color};">${value}/100</strong>
      </div>
      <div class="score-bar-track">
        <div class="score-bar-fill" style="width:${value}%; background:${color};"></div>
      </div>
    </div>`;
}

function renderList(items, emptyText) {
  if (!items || items.length === 0) return `<p class="hint">${emptyText}</p>`;
  return `<ul style="padding-left:20px;">${items.map((i) => `<li style="margin-bottom:6px;">${i}</li>`).join('')}</ul>`;
}

function renderAnalysis(a) {
  const breakdown = a.scoreBreakdown || {};

  const bullets = (a.rewrittenBulletExamples || []).map((b) => `
    <div class="entry-row" style="background:white;">
      <p class="hint" style="margin-bottom:4px;">Original:</p>
      <p style="margin-bottom:12px;">${b.original}</p>
      <p class="hint" style="margin-bottom:4px;">Improved:</p>
      <p style="color:#00b368; font-weight:500;">${b.improved}</p>
    </div>
  `).join('');

  const keywords = (a.missingKeywords || []).map((k) => `<span class="chip suggestion">${k}</span>`).join('');

  resultBox.innerHTML = `
    <div class="analysis-box">
      <div class="score-ring-row">
        ${renderScoreRing('Overall Score', a.overallScore ?? 0)}
        ${renderScoreRing('ATS Parse Score', a.atsScore ?? 0)}
      </div>

      <h3 style="margin-top:0;">Score Breakdown</h3>
      ${renderScoreBar('Content Quality', breakdown.content || 0)}
      ${renderScoreBar('ATS Formatting', breakdown.atsFormatting || 0)}
      ${renderScoreBar('Impact & Quantification', breakdown.impactQuantification || 0)}
      ${renderScoreBar('Keyword Match', breakdown.keywordMatch || 0)}

      <div class="result-section strengths">
        <h4 style="margin-bottom:8px;">Strengths</h4>
        ${renderList(a.strengths, 'No strengths returned.')}
      </div>

      <div class="result-section weaknesses">
        <h4 style="margin-bottom:8px;">Weaknesses</h4>
        ${renderList(a.weaknesses, 'No weaknesses returned.')}
      </div>

      <div class="result-section keywords">
        <h4 style="margin-bottom:10px;">Missing Keywords</h4>
        <div class="chip-row">${keywords || '<p class="hint">None found.</p>'}</div>
      </div>

      <div class="result-section warnings">
        <h4 style="margin-bottom:8px;">ATS Formatting Warnings</h4>
        ${renderList(a.atsWarnings, 'No formatting risks detected.')}
      </div>

      <div class="result-section suggestions">
        <h4 style="margin-bottom:8px;">Suggestions</h4>
        ${renderList(a.suggestions, 'No suggestions returned.')}
      </div>

      ${bullets ? `<div class="result-section bullets"><h4 style="margin-bottom:10px;">Rewritten Bullet Examples</h4>${bullets}</div>` : ''}
    </div>
  `;
}

document.getElementById('analyzeBtn').addEventListener('click', async () => {
  const resumeText = document.getElementById('resumeText').value.trim();
  const jobTitle = document.getElementById('jobTitle').value.trim();
  const jobDescription = document.getElementById('jobDescription').value.trim();

  msgEl.textContent = '';
  resultBox.innerHTML = '';

  if (!resumeText) {
    msgEl.className = 'error';
    msgEl.textContent = 'Please paste your resume text first.';
    return;
  }

  msgEl.className = '';
  msgEl.textContent = 'Analyzing... this can take a few seconds.';

  try {
    const data = await apiRequest('/ai/analyze', 'POST', { resumeText, jobTitle, jobDescription }, true);
    msgEl.textContent = '';
    renderAnalysis(data.analysis);
  } catch (err) {
    msgEl.className = 'error';
    msgEl.textContent = err.message;
  }
});
