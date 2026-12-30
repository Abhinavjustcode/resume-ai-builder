// These functions turn saved resume data into HTML for each template design.
// You CAN edit colors/fonts here later if you want to tweak the look,
// but you don't need to touch this to get things working.

// Which templates are safe to submit through automated ATS job portals
// (single column, plain text, no icons/tables) vs which are best for
// networking/portfolio use where a human will actually open the PDF.
const ATS_SAFE_TEMPLATES = ['classic','minimal','ats-compact','corporate','modern-ats','tech-ats','minimal-pro','executive-ats','compact-ats','elegant-ats','data-ats','fresher-ats'];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function safeHref(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^(https?:\/\/|mailto:)/i.test(raw)) return escapeHtml(raw);
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return '#';
  return escapeHtml('https://' + raw.replace(/^\/+/, ''));
}

function listOrEmpty(arr, renderItem) {
  if (!arr || arr.length === 0) return '';
  return arr.map(renderItem).join('');
}

function renderCertList(certs, style = 'plain') {
  if (!certs || certs.length === 0) return '';
  return certs.map((c) => {
    const label = [escapeHtml(c.name), c.issuer ? `— ${escapeHtml(c.issuer)}` : ''].filter(Boolean).join(' ');
    const date = c.date ? `<span class="r-muted"> (${escapeHtml(c.date)})</span>` : '';
    const link = c.link ? ` <a href="${safeHref(c.link)}" class="r-link">${escapeHtml(c.link)}</a>` : '';
    return `<li>${label}${date}${link}</li>`;
  }).join('');
}

function renderLinksInline(links) {
  if (!links || links.length === 0) return '';
  return links.map((l) => `${escapeHtml(l.label)}: ${escapeHtml(l.url)}`).join(' &nbsp;|&nbsp; ');
}

function renderLinksList(links) {
  if (!links || links.length === 0) return '';
  return `<ul>${links.map((l) => `<li>${escapeHtml(l.label)}: <a href="${safeHref(l.url)}" class="r-link">${escapeHtml(l.url)}</a></li>`).join('')}</ul>`;
}

// Renders a project's live-demo / GitHub links as plain inline hyperlinks —
// same as how a real (LaTeX-style) resume presents links: small clickable
// text woven into the line, never a button or badge.
function renderProjectLinks(p) {
  const parts = [];
  if (p.link) parts.push(`<a href="${safeHref(p.link)}" class="proj-link" target="_blank" rel="noopener">${escapeHtml(p.link)}</a>`);
  if (p.githubLink) parts.push(`<a href="${safeHref(p.githubLink)}" class="proj-link" target="_blank" rel="noopener">${escapeHtml(p.githubLink)}</a>`);
  if (parts.length === 0) return '';
  return ` <span class="proj-links-inline">| ${parts.join(' | ')}</span>`;
}

// ---------- MODERN template: dark sidebar + white main area ----------
function renderModernTemplate(data) {
  const skills = listOrEmpty(data.skills, (s) => `<li>${escapeHtml(s)}</li>`);
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.degree)}</strong>
      <div>${escapeHtml(e.institution)} ${e.year ? '· ' + escapeHtml(e.year) : ''}</div>
      ${e.percentage ? `<div>${escapeHtml(e.percentage)}</div>` : ''}
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.role)}</strong> — ${escapeHtml(e.company)}
      <div class="r-muted">${escapeHtml(e.duration)} ${e.location ? '· ' + escapeHtml(e.location) : ''}</div>
      <div>${escapeHtml(e.description)}</div>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item">
      <strong>${escapeHtml(p.title)}</strong>
      <div>${escapeHtml(p.description)}</div>
      ${renderProjectLinks(p)}
    </div>`);

  return `
  <div style="display:flex; font-family:Arial, sans-serif; min-height:600px;">
    <div style="background:#1e2a4a; color:white; width:32%; padding:28px;">
      <h2 style="margin:0 0 4px;">${escapeHtml(data.fullName)}</h2>
      <p style="opacity:0.8; margin-bottom:20px;">${escapeHtml(data.jobCategory)}</p>

      <h4 style="border-bottom:1px solid rgba(255,255,255,0.3); padding-bottom:4px;">Contact</h4>
      <p style="font-size:13px; line-height:1.8;">
        ${data.email ? `<i class="fa-solid fa-envelope" style="width:16px;"></i> ${escapeHtml(data.email)}<br/>` : ''}
        ${data.phone ? `<i class="fa-solid fa-phone" style="width:16px;"></i> ${escapeHtml(data.phone)}<br/>` : ''}
        ${data.address ? `<i class="fa-solid fa-location-dot" style="width:16px;"></i> ${escapeHtml(data.address)}<br/>` : ''}
        ${data.linkedin ? `<i class="fa-brands fa-linkedin" style="width:16px;"></i> ${escapeHtml(data.linkedin)}<br/>` : ''}
        ${data.github ? `<i class="fa-brands fa-github" style="width:16px;"></i> ${escapeHtml(data.github)}<br/>` : ''}
        ${(data.links || []).map(l => l.url ? `<i class="fa-solid fa-link" style="width:16px;"></i> ${escapeHtml(l.url)}<br/>` : '').join('')}
      </p>

      <h4 style="border-bottom:1px solid rgba(255,255,255,0.3); padding-bottom:4px; margin-top:20px;">Skills</h4>
      <ul style="font-size:13px; padding-left:18px;">${skills}</ul>

      ${certs ? `<h4 style="border-bottom:1px solid rgba(255,255,255,0.3); padding-bottom:4px; margin-top:20px;">Certifications</h4><ul style="font-size:13px; padding-left:18px;">${certs}</ul>` : ''}
    </div>

    <div style="width:68%; padding:28px; color:#1e2430;">
      <h4 style="color:#1e2a4a;">Summary</h4>
      <p>${escapeHtml(data.summary)}</p>

      <h4 style="color:#1e2a4a; margin-top:20px;">Experience</h4>
      ${experience || '<p class="r-muted">—</p>'}

      <h4 style="color:#1e2a4a; margin-top:20px;">Education</h4>
      ${education || '<p class="r-muted">—</p>'}

      ${projects ? `<h4 style="color:#1e2a4a; margin-top:20px;">Projects</h4>${projects}` : ''}
    </div>
  </div>
  <style>.r-item{margin-bottom:12px;} .r-muted{color:#888; font-size:13px;} .r-link{color:inherit;}</style>
  `;
}

// ---------- CLASSIC template: traditional, top header, black & white (ATS SAFE) ----------
function renderClassicTemplate(data) {
  const skills = (data.skills || []).join(' • ');
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.degree)}</strong>, ${escapeHtml(e.institution)}
      <div class="r-muted">${escapeHtml(e.year)} ${e.percentage ? '· ' + escapeHtml(e.percentage) : ''}</div>
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.role)}</strong>, ${escapeHtml(e.company)} ${e.location ? '(' + escapeHtml(e.location) + ')' : ''}
      <div class="r-muted">${escapeHtml(e.duration)}</div>
      <div>${escapeHtml(e.description)}</div>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item">
      <strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.description)}
      ${renderProjectLinks(p)}
    </div>`);

  return `
  <div style="font-family:'Times New Roman', serif; padding:30px; color:#111;">
    <div style="text-align:center; border-bottom:2px solid #111; padding-bottom:14px; margin-bottom:16px;">
      <h1 style="margin:0;">${escapeHtml(data.fullName)}</h1>
      <p style="margin:4px 0;">${escapeHtml(data.jobCategory)}</p>
      <p style="font-size:13px;">${escapeHtml(data.email)} | ${escapeHtml(data.phone)} | ${escapeHtml(data.address)} ${data.linkedin ? '| ' + escapeHtml(data.linkedin) : ''}</p>
      ${renderLinksInline(data.links) ? `<p style="font-size:13px;">${renderLinksInline(data.links)}</p>` : ''}
    </div>

    <h3 style="border-bottom:1px solid #999;">Professional Summary</h3>
    <p>${escapeHtml(data.summary)}</p>

    <h3 style="border-bottom:1px solid #999;">Experience</h3>
    ${experience || '<p class="r-muted">—</p>'}

    <h3 style="border-bottom:1px solid #999;">Education</h3>
    ${education || '<p class="r-muted">—</p>'}

    ${projects ? `<h3 style="border-bottom:1px solid #999;">Projects</h3>${projects}` : ''}

    <h3 style="border-bottom:1px solid #999;">Skills</h3>
    <p>${escapeHtml(skills)}</p>

    ${certs ? `<h3 style="border-bottom:1px solid #999;">Certifications</h3><ul>${certs}</ul>` : ''}
  </div>
  <style>.r-item{margin-bottom:10px;} .r-muted{color:#555; font-size:13px;} .r-link{color:#111;}</style>
  `;
}

// ---------- MINIMAL template: clean single column (ATS SAFE) ----------
function renderMinimalTemplate(data) {
  const skills = listOrEmpty(data.skills, (s) => `<span class="min-tag">${escapeHtml(s)}</span>`);
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(e.degree)}</strong><span class="r-muted">${escapeHtml(e.year)}</span>
      </div>
      <div class="r-muted">${escapeHtml(e.institution)} ${e.percentage ? '· ' + escapeHtml(e.percentage) : ''}</div>
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(e.role)} · ${escapeHtml(e.company)}</strong><span class="r-muted">${escapeHtml(e.duration)}</span>
      </div>
      <div>${escapeHtml(e.description)}</div>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.description)}${renderProjectLinks(p)}</div>`);

  return `
  <div style="font-family:'Helvetica', Arial, sans-serif; padding:30px; color:#222;">
    <h1 style="margin:0; font-weight:300; letter-spacing:1px;">${escapeHtml(data.fullName)}</h1>
    <p style="color:#666; margin-top:2px;">${escapeHtml(data.jobCategory)} &nbsp;|&nbsp; ${escapeHtml(data.email)} &nbsp;|&nbsp; ${escapeHtml(data.phone)}</p>
    ${renderLinksInline(data.links) ? `<p style="color:#666; font-size:13px;">${renderLinksInline(data.links)}</p>` : ''}
    <hr style="margin:16px 0; border:none; border-top:1px solid #eee;" />

    <p>${escapeHtml(data.summary)}</p>

    <h4 style="text-transform:uppercase; letter-spacing:1px; color:#999; margin-top:24px;">Experience</h4>
    ${experience || ''}

    <h4 style="text-transform:uppercase; letter-spacing:1px; color:#999; margin-top:24px;">Education</h4>
    ${education || ''}

    ${projects ? `<h4 style="text-transform:uppercase; letter-spacing:1px; color:#999; margin-top:24px;">Projects</h4>${projects}` : ''}

    <h4 style="text-transform:uppercase; letter-spacing:1px; color:#999; margin-top:24px;">Skills</h4>
    <div>${skills}</div>

    ${certs ? `<h4 style="text-transform:uppercase; letter-spacing:1px; color:#999; margin-top:24px;">Certifications</h4><ul>${certs}</ul>` : ''}
  </div>
  <style>
    .r-item{margin-bottom:14px;}
    .r-muted{color:#999; font-size:13px;}
    .r-link{color:#222;}
    .min-tag{display:inline-block; background:#f2f2f2; padding:4px 10px; margin:0 6px 6px 0; border-radius:4px; font-size:13px;}
  </style>
  `;
}

// ---------- CREATIVE template: colorful gradient header ----------
function renderCreativeTemplate(data) {
  const skills = listOrEmpty(data.skills, (s) => `<span class="cr-tag">${escapeHtml(s)}</span>`);
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.degree)}</strong>
      <div class="r-muted">${escapeHtml(e.institution)} ${e.year ? '· ' + escapeHtml(e.year) : ''} ${e.percentage ? '· ' + escapeHtml(e.percentage) : ''}</div>
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.role)}</strong> @ ${escapeHtml(e.company)}
      <div class="r-muted">${escapeHtml(e.duration)}</div>
      <div>${escapeHtml(e.description)}</div>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item">
      <strong>${escapeHtml(p.title)}</strong>
      <div>${escapeHtml(p.description)}</div>
      ${renderProjectLinks(p)}
    </div>`);

  return `
  <div style="font-family:'Poppins', Arial, sans-serif; color:#222;">
    <div style="background:linear-gradient(135deg,#FF6EC7 0%, #6C5CE7 50%, #00D9C0 100%); padding:36px 30px; color:white;">
      <h1 style="margin:0; font-size:30px;">${escapeHtml(data.fullName)}</h1>
      <p style="opacity:0.95; margin-top:4px;">${escapeHtml(data.jobCategory)}</p>
      <p style="font-size:13px; opacity:0.9; margin-top:10px;">${escapeHtml(data.email)} &nbsp;|&nbsp; ${escapeHtml(data.phone)} &nbsp;|&nbsp; ${escapeHtml(data.address)}</p>
    </div>
    <div style="padding:28px 30px;">
      <p style="font-size:15px;">${escapeHtml(data.summary)}</p>

      <h4 style="color:#6C5CE7; margin-top:22px;">Skills</h4>
      <div>${skills}</div>

      <h4 style="color:#6C5CE7; margin-top:22px;">Experience</h4>
      ${experience || '<p class="r-muted">—</p>'}

      <h4 style="color:#6C5CE7; margin-top:22px;">Education</h4>
      ${education || '<p class="r-muted">—</p>'}

      ${projects ? `<h4 style="color:#6C5CE7; margin-top:22px;">Projects</h4>${projects}` : ''}

      ${certs ? `<h4 style="color:#6C5CE7; margin-top:22px;">Certifications</h4><ul>${certs}</ul>` : ''}
    </div>
  </div>
  <style>
    .r-item{margin-bottom:12px;}
    .r-muted{color:#888; font-size:13px;}
    .r-link{color:#6C5CE7;}
    .cr-tag{display:inline-block; background:#f5f3ff; color:#6C5CE7; padding:5px 12px; margin:0 6px 6px 0; border-radius:16px; font-size:13px; font-weight:500;}
  </style>
  `;
}

// ---------- EXECUTIVE template: elegant serif with gold accent line ----------
function renderExecutiveTemplate(data) {
  const skills = (data.skills || []).join('   ·   ');
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(e.degree)}</strong><span class="r-muted">${escapeHtml(e.year)}</span>
      </div>
      <div class="r-muted">${escapeHtml(e.institution)} ${e.percentage ? '· ' + escapeHtml(e.percentage) : ''}</div>
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(e.role)}, ${escapeHtml(e.company)}</strong><span class="r-muted">${escapeHtml(e.duration)}</span>
      </div>
      <div>${escapeHtml(e.description)}</div>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.description)}${renderProjectLinks(p)}</div>`);

  return `
  <div style="font-family:'Georgia', 'Times New Roman', serif; padding:36px; color:#1a1a2e;">
    <div style="text-align:center;">
      <h1 style="margin:0; letter-spacing:2px; font-weight:400;">${escapeHtml((data.fullName || '').toUpperCase())}</h1>
      <p style="color:#666; letter-spacing:1px; margin-top:4px;">${escapeHtml(data.jobCategory)}</p>
    </div>
    <div style="height:3px; background:linear-gradient(90deg, transparent, #d4af37, transparent); margin:18px 0;"></div>
    <p style="text-align:center; font-size:13px; color:#666;">${escapeHtml(data.email)} &nbsp;•&nbsp; ${escapeHtml(data.phone)} &nbsp;•&nbsp; ${escapeHtml(data.address)}</p>

    <h3 style="margin-top:26px; letter-spacing:1px; color:#8a6d1f; font-weight:400; text-transform:uppercase; font-size:15px;">Profile</h3>
    <p>${escapeHtml(data.summary)}</p>

    <h3 style="margin-top:22px; letter-spacing:1px; color:#8a6d1f; font-weight:400; text-transform:uppercase; font-size:15px;">Experience</h3>
    ${experience || '<p class="r-muted">—</p>'}

    <h3 style="margin-top:22px; letter-spacing:1px; color:#8a6d1f; font-weight:400; text-transform:uppercase; font-size:15px;">Education</h3>
    ${education || '<p class="r-muted">—</p>'}

    ${projects ? `<h3 style="margin-top:22px; letter-spacing:1px; color:#8a6d1f; font-weight:400; text-transform:uppercase; font-size:15px;">Projects</h3>${projects}` : ''}

    <h3 style="margin-top:22px; letter-spacing:1px; color:#8a6d1f; font-weight:400; text-transform:uppercase; font-size:15px;">Skills</h3>
    <p>${escapeHtml(skills)}</p>

    ${certs ? `<h3 style="margin-top:22px; letter-spacing:1px; color:#8a6d1f; font-weight:400; text-transform:uppercase; font-size:15px;">Certifications</h3><ul>${certs}</ul>` : ''}
  </div>
  <style>.r-item{margin-bottom:12px;} .r-muted{color:#777; font-size:13px;} .r-link{color:#8a6d1f;}</style>
  `;
}

// ---------- ATS COMPACT template: "Jake's Resume" style — the most parser-safe
// layout there is: plain text, right-aligned dates, no color, no columns.
function renderAtsCompactTemplate(data) {
  const skills = (data.skills || []).join(', ');
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(e.institution)}</strong><span>${escapeHtml(e.year)}</span>
      </div>
      <div style="display:flex; justify-content:space-between;">
        <em>${escapeHtml(e.degree)}</em><span>${escapeHtml(e.percentage)}</span>
      </div>
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(e.company)}</strong><span>${escapeHtml(e.duration)}</span>
      </div>
      <div style="display:flex; justify-content:space-between;">
        <em>${escapeHtml(e.role)}</em><span>${escapeHtml(e.location)}</span>
      </div>
      <ul style="margin-top:3px;">${(e.description || '').split('\n').filter(Boolean).map(line => `<li>${escapeHtml(line)}</li>`).join('') || `<li>${escapeHtml(e.description)}</li>`}</ul>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong>${escapeHtml(p.title)}</strong>
        <span class="ac-contact">${renderProjectLinks(p).replace(/^ /, '')}</span>
      </div>
      <ul style="margin-top:3px;"><li>${escapeHtml(p.description)}</li></ul>
    </div>`);

  const contactParts = [];
  if (data.phone) contactParts.push(`<span class="ac-contact-item"><i class="fa-solid fa-phone"></i> ${escapeHtml(data.phone)}</span>`);
  if (data.email) contactParts.push(`<span class="ac-contact-item"><i class="fa-solid fa-envelope"></i> ${escapeHtml(data.email)}</span>`);
  if (data.linkedin) contactParts.push(`<span class="ac-contact-item"><i class="fa-brands fa-linkedin"></i> ${escapeHtml(data.linkedin)}</span>`);
  if (data.github) contactParts.push(`<span class="ac-contact-item"><i class="fa-brands fa-github"></i> ${escapeHtml(data.github)}</span>`);
  (data.links || []).forEach((l) => {
    if (l.url) contactParts.push(`<span class="ac-contact-item"><i class="fa-solid fa-link"></i> ${escapeHtml(l.url)}</span>`);
  });

  return `
  <div style="font-family:'Helvetica', Arial, sans-serif; padding:34px; color:#000; font-size:13px; line-height:1.32;">
    <div style="text-align:center;">
      <h1 style="margin:0; font-size:26px; letter-spacing:0.5px;">${escapeHtml(data.fullName)}</h1>
      <p class="ac-contact" style="margin-top:5px;">${contactParts.join(' &nbsp;|&nbsp; ')}</p>
    </div>

    ${data.summary ? `<h3 class="ac-head">Summary</h3><p>${escapeHtml(data.summary)}</p>` : ''}

    <h3 class="ac-head">Education</h3>
    ${education || '<p>—</p>'}

    <h3 class="ac-head">Experience</h3>
    ${experience || '<p>—</p>'}

    ${projects ? `<h3 class="ac-head">Projects</h3>${projects}` : ''}

    <h3 class="ac-head">Technical Skills</h3>
    <p><strong>Skills:</strong> ${escapeHtml(skills)}</p>

    ${certs ? `<h3 class="ac-head">Certifications</h3><ul>${certs}</ul>` : ''}
  </div>
  <style>
    .ac-head{ border-bottom:1px solid #000; margin-top:14px; margin-bottom:5px; font-size:13.5px; text-transform:uppercase; letter-spacing:0.5px; }
    .ac-contact{ font-size:11.5px; color:#222; }
    .ac-contact-item i{ color:#555; margin-right:2px; }
    .r-item{margin-bottom:8px;}
    .r-link{color:#000;}
    ul{margin:0; padding-left:18px;}
    li{margin-bottom:1px;}
    ul{margin:0; padding-left:18px;}
  </style>
  `;
}

// ---------- CORPORATE template: blue headers, boxed border, right-aligned contact
function renderCorporateTemplate(data) {
  const skills = (data.skills || []).join(' • ');
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.degree)}</strong> — ${escapeHtml(e.institution)}${e.year ? ', ' + escapeHtml(e.year) : ''}
    </div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <div style="display:flex; justify-content:space-between;">
        <strong style="color:#1a4d8f;">${escapeHtml(e.company)}, ${escapeHtml(e.role)}</strong>
        <span class="r-muted">${escapeHtml(e.duration)}</span>
      </div>
      <ul style="margin-top:4px;">${(e.description || '').split('\n').filter(Boolean).map(line => `<li>${escapeHtml(line)}</li>`).join('') || `<li>${escapeHtml(e.description)}</li>`}</ul>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}:</strong> ${escapeHtml(p.description)}${renderProjectLinks(p)}</div>`);

  return `
  <div style="font-family:Arial, sans-serif; padding:0; border:1px solid #1a4d8f; color:#1a1a1a;">
    <div style="padding:24px 28px; display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #1a4d8f;">
      <h2 style="margin:0; color:#1a4d8f;">${escapeHtml(data.fullName)}</h2>
      <div style="text-align:right; font-size:12.5px;">
        <div>Email: ${escapeHtml(data.email)}</div>
        <div>Phone: ${escapeHtml(data.phone)}</div>
        ${data.linkedin ? `<div>LinkedIn: ${escapeHtml(data.linkedin)}</div>` : ''}
      </div>
    </div>
    <div style="padding:24px 28px;">
      <h3 class="co-head">Professional Summary</h3>
      <p>${escapeHtml(data.summary)}</p>

      <h3 class="co-head">Education</h3>
      ${education || '<p class="r-muted">—</p>'}

      <h3 class="co-head">Work Experience</h3>
      ${experience || '<p class="r-muted">—</p>'}

      ${projects ? `<h3 class="co-head">Projects</h3>${projects}` : ''}

      <h3 class="co-head">Skills</h3>
      <p>${escapeHtml(skills)}</p>

      ${certs ? `<h3 class="co-head">Certifications</h3><ul>${certs}</ul>` : ''}
    </div>
  </div>
  <style>
    .co-head{ color:#1a4d8f; border-bottom:1px solid #cfe0f5; padding-bottom:4px; margin-top:20px; }
    .r-item{margin-bottom:10px;}
    .r-muted{color:#666; font-size:13px;}
    .r-link{color:#1a4d8f;}
    ul{margin:0; padding-left:18px;}
  </style>
  `;
}

// ---------- TEAL COLUMN template: colored section headers, two-column skills
function renderTealColumnTemplate(data) {
  const half = Math.ceil((data.skills || []).length / 2);
  const col1 = (data.skills || []).slice(0, half);
  const col2 = (data.skills || []).slice(half);
  const certs = renderCertList(data.certifications);

  const education = listOrEmpty(data.education, (e) => `
    <div class="r-item"><strong>${escapeHtml(e.degree)}</strong> ${e.year ? '<span class="r-muted">(' + escapeHtml(e.year) + ')</span>' : ''}<br/>${escapeHtml(e.institution)}</div>`);

  const experience = listOrEmpty(data.experience, (e) => `
    <div class="r-item">
      <strong>${escapeHtml(e.role)}</strong>
      <div class="r-muted">${escapeHtml(e.company)} ${e.duration ? '· ' + escapeHtml(e.duration) : ''}</div>
      <ul>${(e.description || '').split('\n').filter(Boolean).map(line => `<li>${escapeHtml(line)}</li>`).join('') || `<li>${escapeHtml(e.description)}</li>`}</ul>
    </div>`);

  const projects = listOrEmpty(data.projects, (p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}</strong> — ${escapeHtml(p.description)}${renderProjectLinks(p)}</div>`);

  return `
  <div style="font-family:Arial, sans-serif; padding:30px; color:#222;">
    <div style="text-align:center; padding-bottom:16px; border-bottom:2px solid #14b8a6;">
      <h1 style="margin:0; color:#14b8a6;">${escapeHtml(data.fullName)}</h1>
      <p style="font-size:13px; margin-top:6px;">${escapeHtml(data.email)} &nbsp;|&nbsp; ${escapeHtml(data.phone)} &nbsp;|&nbsp; ${escapeHtml(data.address)}</p>
    </div>

    <h3 class="tc-head">Profile Summary</h3>
    <p>${escapeHtml(data.summary)}</p>

    <h3 class="tc-head">Skills</h3>
    <div style="display:flex; gap:30px;">
      <ul style="flex:1;">${col1.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
      <ul style="flex:1;">${col2.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
    </div>

    <h3 class="tc-head">Work Experience</h3>
    ${experience || '<p class="r-muted">—</p>'}

    <h3 class="tc-head">Education</h3>
    ${education || '<p class="r-muted">—</p>'}

    ${projects ? `<h3 class="tc-head">Projects</h3>${projects}` : ''}

    ${certs ? `<h3 class="tc-head">Certifications</h3><ul>${certs}</ul>` : ''}
  </div>
  <style>
    .tc-head{ color:#14b8a6; border-bottom:1px solid #ccf3ec; padding-bottom:4px; margin-top:20px; }
    .r-item{margin-bottom:10px;}
    .r-muted{color:#666; font-size:13px;}
    .r-link{color:#14b8a6;}
    ul{margin:0; padding-left:18px;}
  </style>
  `;
}

// ---------- 2026 ATS template family: one parser-safe engine, 8 designs ----------
// Single column, standard headings, real text, no tables/icons — varied
// accent, typography, header alignment, section order and skills style.
const TEMPLATE_CATALOG = [
  { id:'modern-ats', name:'Modern ATS', cat:'ats modern', ats:98, desc:'Violet accent, clean sans, balanced sections — the 2026 default.' },
  { id:'tech-ats', name:'Tech ATS', cat:'ats tech', ats:97, desc:'Skills-first layout built for software and IT roles.' },
  { id:'minimal-pro', name:'Minimal Pro', cat:'ats modern', ats:96, desc:'Quiet slate typography, generous whitespace, zero clutter.' },
  { id:'executive-ats', name:'Executive ATS', cat:'ats executive', ats:95, desc:'Serif elegance with gold rule — senior, parser-safe.' },
  { id:'compact-ats', name:'Compact ATS', cat:'ats', ats:99, desc:'Dense one-page layout for experienced candidates.' },
  { id:'elegant-ats', name:'Elegant ATS', cat:'ats creative', ats:94, desc:'Centered rose-serif header, still fully ATS-readable.' },
  { id:'data-ats', name:'Data / Analyst ATS', cat:'ats tech', ats:96, desc:'Teal accents, projects and metrics up front.' },
  { id:'fresher-ats', name:'Fresher / Student ATS', cat:'ats', ats:95, desc:'Education and projects first — perfect for first jobs.' },
  { id:'ats-compact', name:'ATS Compact', cat:'ats', ats:99, desc:'The classic Jake-style layout, maximum parse-ability.' },
  { id:'classic', name:'Classic', cat:'ats executive', ats:93, desc:'Traditional serif, accepted in every industry.' },
  { id:'corporate', name:'Corporate', cat:'ats executive', ats:92, desc:'Boxed border, blue headers, contact top-right.' },
  { id:'minimal', name:'Minimal', cat:'ats modern', ats:94, desc:'Clean single column, great for tech roles.' },
  { id:'modern', name:'Modern Sidebar', cat:'modern creative', ats:78, desc:'Dark sidebar with skills and contact — human-first.' },
  { id:'teal-column', name:'Teal Two-Column', cat:'modern', ats:82, desc:'Teal headers with two-column skills list.' },
  { id:'creative', name:'Creative Gradient', cat:'creative', ats:72, desc:'Bold gradient header for design and marketing.' },
  { id:'executive', name:'Executive Gold', cat:'executive creative', ats:80, desc:'Elegant serif with gold accents for senior roles.' },
];

const ATS_VARIANTS = {
  'modern-ats':    { accent:'#6d4bd8', font:"'Inter',Arial,sans-serif", align:'left',   order:['summary','experience','projects','education','skills','certifications'], skills:'chips' },
  'tech-ats':      { accent:'#0284c7', font:"'Inter',Arial,sans-serif", align:'left',   order:['summary','skills','experience','projects','education','certifications'], skills:'chips', mono:true },
  'minimal-pro':   { accent:'#475569', font:"'Inter',Helvetica,Arial,sans-serif", align:'left', order:['summary','experience','education','projects','skills','certifications'], skills:'plain' },
  'executive-ats': { accent:'#b45309', font:"Georgia,'Times New Roman',serif", align:'center', order:['summary','experience','education','skills','projects','certifications'], skills:'plain' },
  'compact-ats':   { accent:'#111827', font:"Arial,Helvetica,sans-serif", align:'center', order:['education','experience','projects','skills','certifications','summary'], skills:'plain', dense:true },
  'elegant-ats':   { accent:'#be185d', font:"Georgia,serif", align:'center', order:['summary','experience','projects','education','skills','certifications'], skills:'chips' },
  'data-ats':      { accent:'#0f766e', font:"'Inter',Arial,sans-serif", align:'left',   order:['summary','skills','projects','experience','education','certifications'], skills:'chips' },
  'fresher-ats':   { accent:'#059669', font:"'Inter',Arial,sans-serif", align:'left',   order:['summary','education','projects','skills','experience','certifications'], skills:'chips' },
};

function bulletLines(text) {
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return '';
  return `<ul style="margin:4px 0 0;padding-left:18px;">${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`;
}

function renderAtsVariant(data, v) {
  const accent = /^#[0-9a-f]{6}$/i.test(data.designAccent || '') ? data.designAccent : v.accent;
  const size = v.dense ? 12.5 : 13.5;
  const head = (title) => `<h3 style="font-size:${size + 1}px;text-transform:uppercase;letter-spacing:1.2px;color:${accent};border-bottom:2px solid ${accent};padding-bottom:4px;margin:20px 0 10px;${v.mono ? "font-family:'Courier New',monospace;" : ''}">${title}</h3>`;
  const contact = [data.email, data.phone, data.address, data.linkedin, data.github].filter(Boolean).map(escapeHtml).join(' &nbsp;|&nbsp; ');
  const sections = {
    summary: data.summary ? `${head('Professional Summary')}<p>${escapeHtml(data.summary)}</p>` : '',
    experience: (data.experience || []).length ? `${head('EXPERIENCE')}` + data.experience.map((e) => `
      <div class="r-item"><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
      <strong>${escapeHtml(e.role)}${e.role && e.company ? ' — ' : ''}${escapeHtml(e.company)}</strong><span class="r-muted">${escapeHtml(e.duration)}</span></div>
      ${e.location ? `<div class="r-muted">${escapeHtml(e.location)}</div>` : ''}${bulletLines(e.description)}</div>`).join('') : '',
    projects: (data.projects || []).length ? `${head('PROJECTS')}` + data.projects.map((p) => `
      <div class="r-item"><strong>${escapeHtml(p.title)}</strong>${renderProjectLinks(p)}${bulletLines(p.description)}</div>`).join('') : '',
    education: (data.education || []).length ? `${head('EDUCATION')}` + data.education.map((e) => `
      <div class="r-item"><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
      <strong>${escapeHtml(e.degree)}</strong><span class="r-muted">${escapeHtml(e.year)}</span></div>
      <div class="r-muted">${escapeHtml(e.institution)}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</div></div>`).join('') : '',
    skills: (data.skills || []).length ? `${head('SKILLS')}` + (v.skills === 'chips'
      ? `<div>${data.skills.map((s) => `<span style="display:inline-block;border:1px solid ${accent};color:${accent};padding:3px 11px;margin:0 6px 7px 0;border-radius:999px;font-size:${size - 1}px;font-weight:600;">${escapeHtml(s)}</span>`).join('')}</div>`
      : `<p>${escapeHtml(data.skills.join('  •  '))}</p>`) : '',
    certifications: (data.certifications || []).length ? `${head('CERTIFICATIONS')}<ul style="padding-left:18px;">${renderCertList(data.certifications)}</ul>` : '',
  };
  return `<div style="font-family:${v.font};padding:${v.dense ? 30 : 38}px;color:#17192e;font-size:${size}px;line-height:1.5;background:#fff;">
    <div style="text-align:${v.align};${v.align === 'left' ? `border-left:6px solid ${accent};padding-left:18px;` : ''}">
      <h1 style="margin:0;font-size:${v.dense ? 26 : 32}px;letter-spacing:-.5px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
      ${data.jobCategory ? `<p style="color:${accent};font-weight:700;margin:4px 0;">${escapeHtml(data.jobCategory)}</p>` : ''}
      ${contact ? `<p style="font-size:${size - 1}px;color:#4b4f6e;">${contact}</p>` : ''}
      ${renderLinksInline(data.links) ? `<p style="font-size:${size - 1}px;color:#4b4f6e;">${renderLinksInline(data.links)}</p>` : ''}
    </div>
    ${v.order.map((k) => sections[k] || '').join('')}
  </div><style>.r-item{margin-bottom:12px}.r-muted{color:#6b7094;font-size:${size - .5}px}.r-link,.proj-link{color:${accent}}</style>`;
}

const DESIGN_FONTS = {
  sans: "'Inter',Arial,sans-serif",
  serif: "Georgia,'Times New Roman',serif",
  mono: "'Courier New',monospace",
  classic: "'Times New Roman',serif",
};

function renderResumeTemplate(templateName, data) {
  data = data || {};
  let html;
  if (ATS_VARIANTS[templateName]) html = renderAtsVariant(data, ATS_VARIANTS[templateName]);
  else if (templateName === 'classic') html = renderClassicTemplate(data);
  else if (templateName === 'minimal') html = renderMinimalTemplate(data);
  else if (templateName === 'creative') html = renderCreativeTemplate(data);
  else if (templateName === 'executive') html = renderExecutiveTemplate(data);
  else if (templateName === 'ats-compact') html = renderAtsCompactTemplate(data);
  else if (templateName === 'corporate') html = renderCorporateTemplate(data);
  else if (templateName === 'teal-column') html = renderTealColumnTemplate(data);
  else if (templateName === 'ref-classic-serif') html = renderRefClassicSerif(data);
  else if (templateName === 'ref-teal-consultant') html = renderRefTealConsultant(data);
  else if (templateName === 'ref-medical') html = renderRefMedical(data);
  else if (templateName === 'ref-academic') html = renderRefAcademic(data);
  else if (templateName === 'ref-teal-creative') html = renderRefTealCreative(data);
  else if (templateName === 'ref-dense-engineer') html = renderRefDenseEngineer(data);
  else if (templateName === 'ref-nasa-engineering') html = renderRefNasa(data);
  else if (templateName === 'ref-sidebar-analyst') html = renderRefSidebarAnalyst(data);
  else html = renderModernTemplate(data);
  const font = DESIGN_FONTS[data.designFont];
  return font ? `<div style="font-family:${font};">${html}</div>` : html;
}

// ---------- Reference templates: 8 layouts recreated from real resume
// references (placement, columns, heading style, rules, alignment and
// section order matched to the reference; content is the user's own data).
function refBullets(text, extraStyle) {
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return '';
  return `<ul style="margin:4px 0 0;padding-left:20px;${extraStyle || ''}">${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`;
}
function refContact(data, sep) {
  return [data.email, data.phone, data.address, data.linkedin, data.github].filter(Boolean).map(escapeHtml).join(sep || ' | ');
}
function refAccent(data, fallback) {
  return /^#[0-9a-f]{6}$/i.test(data.designAccent || '') ? data.designAccent : fallback;
}

// 1. Classic Serif Executive — centered header, thin rules, serif body.
function renderRefClassicSerif(data) {
  const head = (t, caps) => `<h3 style="font-size:15px;font-weight:700;${caps ? 'text-transform:uppercase;letter-spacing:.4px;' : ''}border-top:1px solid #444;padding-top:8px;margin:18px 0 8px;">${t}</h3>`;
  const exp = (data.experience || []).map((e) => `
    <div class="r-item"><strong>${escapeHtml(e.role)}</strong>
      <div style="display:flex;justify-content:space-between;gap:16px;"><span>${escapeHtml(e.company)}${e.location ? ' · ' + escapeHtml(e.location) : ''}</span><span>${escapeHtml(e.duration)}</span></div>
      ${refBullets(e.description)}</div>`).join('');
  const certs = (data.certifications || []).map((c) => `
    <div style="display:flex;justify-content:space-between;gap:16px;"><span>${escapeHtml(c.name)}${c.issuer ? ' — ' + escapeHtml(c.issuer) : ''}</span><span>${escapeHtml(c.date)}</span></div>`).join('');
  const edu = (data.education || []).map((e) => `
    <div class="r-item"><div style="display:flex;justify-content:space-between;gap:16px;"><strong>${escapeHtml(e.degree)}</strong><span>${escapeHtml(e.year)}</span></div>
      <div>${escapeHtml(e.institution)}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</div></div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><div>${escapeHtml(p.title)}${renderProjectLinks(p)}</div>${refBullets(p.description)}</div>`).join('');
  return `<div style="font-family:'Times New Roman',Times,serif;padding:40px 44px;color:#111;font-size:14.5px;line-height:1.45;background:#fff;">
    <div style="text-align:center;">
      <h1 style="margin:0;font-size:27px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
      ${data.jobCategory ? `<div style="font-size:14px;">${escapeHtml(data.jobCategory)}</div>` : ''}
      <div style="font-size:13px;">${refContact(data)}</div>
      ${renderLinksInline(data.links) ? `<div style="font-size:13px;">${renderLinksInline(data.links)}</div>` : ''}
    </div>
    ${data.summary ? `${head('Professional Summary')}<p>${escapeHtml(data.summary)}</p>` : ''}
    ${(data.skills || []).length ? `${head('SKILLS', true)}<p>${escapeHtml(data.skills.join(', '))}</p>` : ''}
    ${exp ? `${head('EXPERIENCE', true)}${exp}` : ''}
    ${certs ? `${head('CERTIFICATIONS', true)}${certs}` : ''}
    ${edu ? `${head('EDUCATION', true)}${edu}` : ''}
    ${proj ? `${head('MY PROJECTS', true)}${proj}` : ''}
  </div><style>.r-item{margin-bottom:12px}.r-link,.proj-link{color:#111}</style>`;
}

// 2. Teal Consultant — full teal border frame, contact top-right.
function renderRefTealConsultant(data) {
  const teal = refAccent(data, '#1f6f7a');
  const head = (t) => `<h3 style="font-size:16.5px;font-weight:700;color:${teal};margin:20px 0 8px;">${t}</h3>`;
  const edu = (data.education || []).length ? `${head('EDUCATION')}<ul style="margin:0;padding-left:20px;">${data.education.map((e) =>
    `<li><strong>${escapeHtml(e.degree)}</strong> – ${escapeHtml(e.institution)}${e.year ? ', ' + escapeHtml(e.year) : ''}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</li>`).join('')}</ul>` : '';
  const exp = (data.experience || []).map((e) => `
    <div class="r-item">
      <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
        <strong style="color:${teal};">${escapeHtml(e.company)}${e.company && e.role ? ', ' : ''}${escapeHtml(e.role)}</strong>
        <strong style="color:${teal};">${escapeHtml(e.duration)}</strong></div>
      ${e.location ? `<div style="font-style:italic;color:#444;">${escapeHtml(e.location)}</div>` : ''}
      ${refBullets(e.description)}</div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><strong style="color:${teal};">${escapeHtml(p.title)}</strong>${renderProjectLinks(p)}${refBullets(p.description)}</div>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;padding:14px;background:#fff;">
   <div style="border:2.5px solid ${teal};padding:30px 34px;color:#1c1c1c;font-size:14px;line-height:1.5;">
    <div style="display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;">
      <div><h1 style="margin:0;font-size:26px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
        ${data.jobCategory ? `<div style="color:${teal};font-weight:700;">${escapeHtml(data.jobCategory)}</div>` : ''}
        ${data.linkedin ? `<div style="margin-top:8px;"><strong>LinkedIn:</strong> ${escapeHtml(data.linkedin)}</div>` : ''}
        ${data.github ? `<div><strong>GitHub:</strong> ${escapeHtml(data.github)}</div>` : ''}</div>
      <div style="text-align:left;">
        ${data.email ? `<div><strong>Email:</strong> ${escapeHtml(data.email)}</div>` : ''}
        ${data.phone ? `<div style="margin-top:8px;"><strong>Phone:</strong> ${escapeHtml(data.phone)}</div>` : ''}
        ${data.address ? `<div style="margin-top:8px;"><strong>Location:</strong> ${escapeHtml(data.address)}</div>` : ''}</div>
    </div>
    ${data.summary ? `${head('Professional Summary')}<p>${escapeHtml(data.summary)}</p>` : ''}
    ${edu}
    ${exp ? `${head('Work Experience')}${exp}` : ''}
    ${(data.skills || []).length ? `${head('SKILLS')}<p>${escapeHtml(data.skills.join(' · '))}</p>` : ''}
    ${proj ? `${head('PROJECTS')}${proj}` : ''}
    ${(data.certifications || []).length ? `${head('CERTIFICATIONS')}<ul style="margin:0;padding-left:20px;">${renderCertList(data.certifications)}</ul>` : ''}
   </div></div><style>.r-item{margin-bottom:14px}.r-link,.proj-link{color:${teal}}</style>`;
}

// 3. Medical Professional — clinical sections, italic roles, reference footer.
function renderRefMedical(data) {
  const head = (t) => `<h3 style="font-size:15.5px;font-weight:800;text-transform:uppercase;letter-spacing:.3px;border-bottom:1px solid #bbb;padding-bottom:5px;margin:20px 0 10px;">${t}</h3>`;
  const roleBlock = (title, org, date, desc) => `
    <div class="r-item">
      <div style="display:flex;justify-content:space-between;gap:16px;"><span style="color:#555;">${escapeHtml(org)}</span><span style="color:#555;">${escapeHtml(date)}</span></div>
      <div style="font-style:italic;font-weight:700;">${escapeHtml(title)}</div>
      ${refBullets(desc)}</div>`;
  const exp = (data.experience || []).map((e) => roleBlock(e.role, e.company, e.duration, e.description)).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><div style="font-weight:800;">${escapeHtml(p.title)}</div>${refBullets(p.description)}${renderProjectLinks(p)}</div>`).join('');
  const edu = (data.education || []).map((e) => `
    <div class="r-item"><div style="display:flex;justify-content:space-between;gap:16px;"><span style="color:#555;">${escapeHtml(e.institution)}</span><span style="font-style:italic;">${escapeHtml(e.year)}</span></div>
      <div style="font-style:italic;">${escapeHtml(e.degree)}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</div></div>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;padding:40px 44px;color:#161616;font-size:14px;line-height:1.5;background:#fff;">
    <div style="text-align:center;border-bottom:2px solid #999;padding-bottom:14px;">
      <h1 style="margin:0;font-size:25px;text-transform:uppercase;">${escapeHtml(data.fullName || 'Your Name')}</h1>
      ${data.jobCategory ? `<div style="font-weight:800;text-transform:uppercase;margin-top:4px;">${escapeHtml(data.jobCategory)}</div>` : ''}
      <div style="font-size:12.5px;color:#555;margin-top:6px;">${refContact(data)}</div>
    </div>
    ${data.summary ? `<p style="margin-top:16px;">${escapeHtml(data.summary)}</p>` : ''}
    ${exp ? `${head('CLINICAL EXPERIENCE')}${exp}` : ''}
    ${proj ? `${head('VOLUNTEER EXPERIENCE')}${proj}` : ''}
    ${edu ? `${head('EDUCATION')}${edu}` : ''}
    ${(data.skills || []).length ? `${head('SKILLS')}<ul style="margin:0;padding-left:20px;">${data.skills.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>` : ''}
    ${(data.certifications || []).length ? `<h3 style="font-size:15.5px;font-weight:800;margin:20px 0 8px;">Certifications &amp; Machines Handled</h3>
      <ul style="margin:0;padding-left:20px;">${data.certifications.map((c) => `<li>${escapeHtml(c.name)}${c.issuer ? ': ' + escapeHtml(c.issuer) : ''}${c.date ? ' (' + escapeHtml(c.date) + ')' : ''}</li>`).join('')}</ul>` : ''}
    <p style="font-style:italic;margin-top:22px;">Reference available upon request</p>
  </div><style>.r-item{margin-bottom:14px}.r-link,.proj-link{color:#161616}</style>`;
}

// 4. Academic Serif — education first, rules under headings.
function renderRefAcademic(data) {
  const head = (t) => `<h3 style="font-size:15px;font-weight:700;text-transform:uppercase;border-bottom:1px solid #333;padding-bottom:3px;margin:20px 0 9px;">${t}</h3>`;
  const edu = (data.education || []).map((e) => `
    <div class="r-item">
      <div style="display:flex;justify-content:space-between;gap:16px;"><strong>${escapeHtml(e.institution)}</strong><strong>${escapeHtml(e.year)}</strong></div>
      <div style="font-style:italic;">${escapeHtml(e.degree)}</div>
      ${e.percentage ? `<ul style="margin:3px 0 0;padding-left:20px;"><li>${escapeHtml(e.percentage)}</li></ul>` : ''}</div>`).join('');
  const exp = (data.experience || []).map((e) => `
    <div class="r-item">
      <div style="display:flex;justify-content:space-between;gap:16px;"><strong>${escapeHtml(e.company)}</strong><strong>${escapeHtml(e.location)}</strong></div>
      <div style="display:flex;justify-content:space-between;gap:16px;"><span style="font-style:italic;">${escapeHtml(e.role)}</span><span style="font-style:italic;">${escapeHtml(e.duration)}</span></div>
      ${refBullets(e.description)}</div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><div style="text-transform:uppercase;">${escapeHtml(p.title)}</div>
      <div style="font-style:italic;">Project${renderProjectLinks(p)}</div>${refBullets(p.description)}</div>`).join('');
  return `<div style="font-family:'Times New Roman',Times,serif;padding:40px 44px;color:#111;font-size:14.5px;line-height:1.45;background:#fff;">
    <div style="text-align:center;">
      <h1 style="margin:0;font-size:26px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
      <div style="font-size:13px;">${refContact(data)}</div>
      ${data.jobCategory ? `<div style="font-style:italic;">${escapeHtml(data.jobCategory)}</div>` : ''}
    </div>
    ${data.summary ? `<p style="margin-top:14px;">${escapeHtml(data.summary)}</p>` : ''}
    ${edu ? `${head('EDUCATION')}${edu}` : ''}
    ${exp ? `${head('WORK EXPERIENCE')}${exp}` : ''}
    ${proj ? `${head('ORGANIZATIONAL EXPERIENCE / AWARDS')}${proj}` : ''}
    ${(data.certifications || []).length ? `${head('CERTIFICATIONS')}<ul style="margin:0;padding-left:20px;">${renderCertList(data.certifications)}</ul>` : ''}
    ${(data.skills || []).length ? `${head('SKILLS & INTERESTS')}<div><strong>Skills:</strong></div>
      <ul style="margin:4px 0 0;padding-left:20px;">${data.skills.map((s) => `<li><strong>${escapeHtml(s)}</strong></li>`).join('')}</ul>` : ''}
  </div><style>.r-item{margin-bottom:12px}.r-link,.proj-link{color:#111}</style>`;
}

// 5. Teal Creative Professional — initials block, two-column skills.
function renderRefTealCreative(data) {
  const teal = refAccent(data, '#2e8b94');
  const head = (t) => `<div style="display:flex;align-items:center;gap:14px;margin:22px 0 10px;">
    <h3 style="font-size:17px;font-weight:700;color:${teal};margin:0;white-space:nowrap;">${t}</h3>
    <div style="flex:1;border-top:1.5px solid ${teal};"></div></div>`;
  const initials = (data.fullName || 'Y N').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const skills = data.skills || [];
  const half = Math.ceil(skills.length / 2);
  const skillCol = (arr) => `<ul style="margin:0;padding-left:18px;display:grid;grid-template-columns:1fr 1fr;gap:2px 18px;">${arr.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>`;
  const edu = (data.education || []).map((e) => `
    <div class="r-item"><div style="display:flex;justify-content:space-between;gap:16px;">
      <strong>${escapeHtml(e.degree)}</strong><span style="color:${teal};font-style:italic;">${escapeHtml(e.year)}</span></div>
      <div>${escapeHtml(e.institution)}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</div></div>`).join('');
  const exp = (data.experience || []).map((e) => `
    <div class="r-item"><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;">
      <strong>${escapeHtml(e.role)}</strong><span style="color:${teal};font-style:italic;">${escapeHtml(e.duration)}</span></div>
      <div>${escapeHtml(e.company)}${e.location ? ' · ' + escapeHtml(e.location) : ''}</div>
      ${refBullets(e.description)}</div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}</strong>${renderProjectLinks(p)}${refBullets(p.description)}</div>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;padding:38px 42px;color:#1d1d1d;font-size:14px;line-height:1.5;background:#fff;">
    <div style="display:flex;gap:24px;align-items:stretch;">
      <div style="flex:0 0 104px;min-height:104px;background:linear-gradient(150deg,${teal},#57b8a2);color:#fff;
        display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:800;border-radius:6px;">${escapeHtml(initials)}</div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;">
        <h1 style="margin:0;font-size:30px;color:#3c4a52;">${escapeHtml(data.fullName || 'Your Name')}</h1>
        ${data.jobCategory ? `<div style="color:${teal};font-weight:700;">${escapeHtml(data.jobCategory)}</div>` : ''}
        <div style="border-top:1.5px solid ${teal};margin-top:12px;padding-top:8px;font-size:13px;">
          ${[data.email, data.phone, data.address].filter(Boolean).map(escapeHtml).join(' &nbsp;|&nbsp; ')}</div>
      </div>
    </div>
    ${data.summary ? `${head('Profile Summary')}<p>${escapeHtml(data.summary)}</p>` : ''}
    ${skills.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:26px;">
      <div>${head('Professional Skills')}${skillCol(skills.slice(0, half))}</div>
      <div>${head('Relevant Skills')}${skillCol(skills.slice(half))}</div></div>` : ''}
    ${edu ? `${head('EDUCATION')}${edu}` : ''}
    ${exp ? `${head('Work Experience')}${exp}` : ''}
    ${proj ? `${head('PROJECTS')}${proj}` : ''}
    ${(data.certifications || []).length ? `${head('CERTIFICATIONS')}<ul style="margin:0;padding-left:20px;">${renderCertList(data.certifications)}</ul>` : ''}
    ${(data.links || []).length ? `${head('Interests')}<ul style="margin:0;padding-left:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:2px 18px;">
      ${data.links.map((l) => `<li>${escapeHtml(l.label)}: ${escapeHtml(l.url)}</li>`).join('')}</ul>` : ''}
  </div><style>.r-item{margin-bottom:13px}.r-link,.proj-link{color:${teal}}</style>`;
}

// 6. Dense Engineer ATS — compact, maximum content, bold dates in parentheses.
function renderRefDenseEngineer(data) {
  const head = (t) => `<h3 style="font-size:13.5px;font-weight:800;text-transform:uppercase;border-bottom:1px solid #333;padding-bottom:2px;margin:14px 0 6px;">${t}</h3>`;
  const exp = (data.experience || []).map((e) => `
    <div class="r-item"><strong>${escapeHtml(e.company)}</strong>
      <div style="display:flex;justify-content:space-between;gap:16px;"><span>${escapeHtml(e.role)}${e.location ? ' · ' + escapeHtml(e.location) : ''}</span><strong>(${escapeHtml(e.duration)})</strong></div>
      ${refBullets(e.description)}</div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}</strong>${renderProjectLinks(p)}${refBullets(p.description)}</div>`).join('');
  const edu = (data.education || []).map((e) => `
    <div class="r-item"><strong>${escapeHtml(e.degree)}</strong>
      <div>${escapeHtml(e.institution)}${e.year ? ' (' + escapeHtml(e.year) + ')' : ''}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</div></div>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;padding:32px 38px;color:#111;font-size:12.8px;line-height:1.38;background:#fff;">
    <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:baseline;">
      <h1 style="margin:0;font-size:21px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
      <span style="font-size:12px;">${refContact(data)}</span></div>
    ${data.jobCategory ? `<div style="font-weight:700;">${escapeHtml(data.jobCategory)}</div>` : ''}
    ${data.summary ? `${head('SUMMARY')}<p>${escapeHtml(data.summary)}</p>` : ''}
    ${(data.skills || []).length ? `${head('TECHNICAL SKILLS')}
      <ul style="margin:0;padding-left:20px;"><li><strong>Core Skills:</strong> ${escapeHtml(data.skills.join(', '))}</li>
      ${(data.certifications || []).length ? `<li><strong>Certifications:</strong> ${escapeHtml(data.certifications.map((c) => c.name).join(', '))}</li>` : ''}</ul>` : ''}
    ${exp ? `${head('EXPERIENCE')}${exp}` : ''}
    ${proj ? `${head('PROJECTS')}${proj}` : ''}
    ${edu ? `${head('EDUCATION')}${edu}` : ''}
  </div><style>.r-item{margin-bottom:9px}.r-link,.proj-link{color:#111}ul{margin-top:3px}li{margin-bottom:2px}</style>`;
}

// 7. NASA / Engineering Classic — underlined headings, Location/Duration columns.
function renderRefNasa(data) {
  const head = (t) => `<h3 style="font-size:15.5px;font-weight:700;text-decoration:underline;margin:18px 0 8px;">${t}</h3>`;
  const edu = (data.education || []).map((e) => `
    <div class="r-item">
      <div style="display:flex;justify-content:space-between;gap:16px;"><span><strong>${escapeHtml(e.institution)}</strong></span><span><strong>Location:</strong> ${escapeHtml(data.address || '')}</span></div>
      <div style="display:flex;justify-content:space-between;gap:16px;"><span><strong>Degree:</strong> ${escapeHtml(e.degree)}</span><span><strong>Graduated:</strong> ${escapeHtml(e.year)}</span></div>
      ${e.percentage ? `<div><strong>GPA / Score:</strong> ${escapeHtml(e.percentage)}</div>` : ''}</div>`).join('');
  const exp = (data.experience || []).map((e) => `
    <div class="r-item">
      <div style="display:flex;justify-content:space-between;gap:16px;"><strong>${escapeHtml(e.company)}</strong><span><strong>Location:</strong> ${escapeHtml(e.location || '')}</span></div>
      <div style="display:flex;justify-content:space-between;gap:16px;"><span><strong>Position:</strong> ${escapeHtml(e.role)}</span><span><strong>Duration:</strong> ${escapeHtml(e.duration)}</span></div>
      ${refBullets(e.description, 'padding-left:34px;')}</div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><strong>${escapeHtml(p.title)}</strong>${renderProjectLinks(p)}${refBullets(p.description, 'padding-left:34px;')}</div>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;padding:40px 44px;color:#111;font-size:14px;line-height:1.45;background:#fff;">
    <div style="text-align:center;">
      <h1 style="margin:0;font-size:27px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
      <div style="font-size:13px;">${[data.phone, data.email, data.linkedin].filter(Boolean).map(escapeHtml).join(' | ')}</div>
      ${data.jobCategory ? `<div style="font-weight:700;">${escapeHtml(data.jobCategory)}</div>` : ''}
    </div>
    ${data.summary ? `${head('Professional Summary')}<p>${escapeHtml(data.summary)}</p>` : ''}
    ${edu ? `${head('EDUCATION')}${edu}` : ''}
    ${exp ? `${head('Relevant Work Experience')}${exp}` : ''}
    ${proj ? `${head('PROJECTS')}${proj}` : ''}
    ${(data.skills || []).length ? `${head('TECHNICAL SKILLS')}<p>${escapeHtml(data.skills.join(', '))}</p>` : ''}
    ${(data.certifications || []).length ? `${head('CERTIFICATIONS')}<ul style="margin:0;padding-left:20px;">${renderCertList(data.certifications)}</ul>` : ''}
  </div><style>.r-item{margin-bottom:13px}.r-link,.proj-link{color:#111}</style>`;
}

// 8. Two-Column Sidebar Analyst — contact/skills/education/certifications left.
function renderRefSidebarAnalyst(data) {
  const sideHead = (t) => `<h3 style="font-size:16px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;margin:24px 0 10px;">${t}</h3>`;
  const mainHead = (t) => `<h3 style="font-size:17px;font-weight:800;letter-spacing:2.5px;text-transform:uppercase;border-bottom:1.5px solid #222;padding-bottom:7px;margin:0 0 14px;">${t}</h3>`;
  const contact = [
    data.phone ? `☎&nbsp; ${escapeHtml(data.phone)}` : '',
    data.email ? `✉&nbsp; ${escapeHtml(data.email)}` : '',
    data.address ? `📍&nbsp; ${escapeHtml(data.address)}` : '',
    data.linkedin ? `🌐&nbsp; ${escapeHtml(data.linkedin)}` : '',
    data.github ? `🌐&nbsp; ${escapeHtml(data.github)}` : '',
    ...(data.links || []).map((l) => l.url ? `🔗&nbsp; ${escapeHtml(l.url)}` : ''),
  ].filter(Boolean).map((c) => `<div style="margin-bottom:8px;word-break:break-word;">${c}</div>`).join('');
  const edu = (data.education || []).map((e) => `
    <div class="r-item"><div style="text-transform:uppercase;font-weight:600;">${escapeHtml(e.institution)}</div>
      <div>${escapeHtml(e.degree)}</div><div>${escapeHtml(e.year)}${e.percentage ? ' · ' + escapeHtml(e.percentage) : ''}</div></div>`).join('');
  const certs = (data.certifications || []).map((c) => `
    <div class="r-item"><div>${escapeHtml(c.name)}${c.issuer ? ' (' + escapeHtml(c.issuer) + ')' : ''}</div>
      ${c.date ? `<div style="color:#444;">${escapeHtml(c.date)}</div>` : ''}</div>`).join('');
  const exp = (data.experience || []).map((e) => `
    <div class="r-item">
      <div style="font-weight:600;">${escapeHtml(e.role)}${e.role && e.company ? ' | ' : ''}${escapeHtml(e.company)}${e.location ? ', ' + escapeHtml(e.location) : ''}</div>
      <div style="text-transform:uppercase;color:#333;">${escapeHtml(e.duration)}</div>
      ${refBullets(e.description)}</div>`).join('');
  const proj = (data.projects || []).map((p) => `
    <div class="r-item"><div style="font-weight:600;">${escapeHtml(p.title)}</div>${refBullets(p.description)}${renderProjectLinks(p)}</div>`).join('');
  return `<div style="font-family:Arial,Helvetica,sans-serif;color:#161616;font-size:13.8px;line-height:1.5;background:#fff;padding:38px 40px;">
    <h1 style="margin:0;font-size:29px;letter-spacing:.5px;">${escapeHtml(data.fullName || 'Your Name')}</h1>
    ${data.jobCategory ? `<div style="font-size:17px;letter-spacing:2px;text-transform:uppercase;margin:4px 0 10px;">${escapeHtml(data.jobCategory)}</div>` : ''}
    <div style="display:flex;gap:38px;align-items:flex-start;">
      <div style="width:31%;flex:0 0 31%;">
        ${sideHead('CONTACT')}${contact}
        ${(data.skills || []).length ? `${sideHead('SKILLS')}<ul style="margin:0;padding-left:18px;">${data.skills.map((s) => `<li style="margin-bottom:5px;">${escapeHtml(s)}</li>`).join('')}</ul>` : ''}
        ${edu ? `${sideHead('EDUCATION')}${edu}` : ''}
        ${certs ? `${sideHead('CERTIFICATIONS')}${certs}` : ''}
      </div>
      <div style="flex:1;min-width:0;">
        ${data.summary ? `${mainHead('PROFILE')}<p>${escapeHtml(data.summary)}</p>` : ''}
        ${exp ? `<div style="margin-top:26px;">${mainHead('WORK EXPERIENCE')}${exp}</div>` : ''}
        ${proj ? `<div style="margin-top:26px;">${mainHead('PROJECTS')}${proj}</div>` : ''}
      </div>
    </div>
  </div><style>.r-item{margin-bottom:14px}.r-link,.proj-link{color:#161616}</style>`;
}

TEMPLATE_CATALOG.push(
  { id:'ref-classic-serif', name:'Classic Serif Executive', cat:'reference ats executive', ats:94, desc:'Reference layout — centered serif header, thin rules, certifications & projects.' },
  { id:'ref-teal-consultant', name:'Teal Consultant', cat:'reference executive modern', ats:88, desc:'Reference layout — full teal border frame, consultant style.' },
  { id:'ref-medical', name:'Medical Professional', cat:'reference ats', ats:93, desc:'Reference layout — clinical experience, skills, machines handled.' },
  { id:'ref-academic', name:'Academic Serif', cat:'reference ats executive', ats:95, desc:'Reference layout — education first, awards, skills & interests.' },
  { id:'ref-teal-creative', name:'Teal Creative Professional', cat:'reference creative modern', ats:84, desc:'Reference layout — initials block, two-column skills, interests.' },
  { id:'ref-dense-engineer', name:'Dense Engineer ATS', cat:'reference ats tech', ats:97, desc:'Reference layout — compact engineer format, maximum content.' },
  { id:'ref-nasa-engineering', name:'Engineering Classic', cat:'reference ats tech', ats:96, desc:'Reference layout — underlined headings, location & duration columns.' },
  { id:'ref-sidebar-analyst', name:'Sidebar Analyst', cat:'reference modern creative', ats:80, desc:'Reference layout — two-column sidebar with contact, skills, education.' },
);
ATS_SAFE_TEMPLATES.push('ref-classic-serif','ref-medical','ref-academic','ref-dense-engineer','ref-nasa-engineering');
