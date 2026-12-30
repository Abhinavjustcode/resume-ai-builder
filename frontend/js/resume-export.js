// Downloadable exports that render the CHOSEN template layout:
// - PDF: built with jsPDF primitives (real selectable text, ATS-readable),
//   with per-template font, accent, header alignment, heading style,
//   section order, border frame and sidebar column matched to the design.
// - Word (.doc): HTML-in-Word using the exact on-screen template markup.
// You do NOT need to edit this file.

const PDF_MARGIN = 44;
const PDF_PAGE_WIDTH = 595.28;  // A4 in points
const PDF_PAGE_HEIGHT = 841.89;
const PDF_CONTENT_WIDTH = PDF_PAGE_WIDTH - PDF_MARGIN * 2;

// Per-template PDF layout. heading: caps-rule | teal | caps | underline |
// spaced (letter-spaced + rule) | dense. exp: how experience rows are set.
const PDF_LAYOUTS = {
  'ref-classic-serif':   { font:'times', accent:[17,17,17], header:'center', heading:'caps-rule', exp:'role-first', skills:'comma', order:['summary','skills','experience','certifications','education','projects'] },
  'ref-teal-consultant': { font:'helvetica', accent:[31,111,122], header:'consultant', heading:'teal', exp:'company-role', skills:'dot', frame:true, order:['summary','education','experience','skills','projects','certifications'] },
  'ref-medical':         { font:'helvetica', accent:[22,22,22], header:'center-caps', heading:'caps', exp:'italic-role', skills:'bullets', footer:'Reference available upon request', labels:{experience:'Clinical Experience',projects:'Volunteer Experience',certifications:'Certifications & Machines Handled'}, order:['summary','experience','projects','education','skills','certifications'] },
  'ref-academic':        { font:'times', accent:[17,17,17], header:'center', heading:'caps-rule', exp:'academic', skills:'bullets', labels:{projects:'Organizational Experience / Awards',skills:'Skills & Interests'}, order:['summary','education','experience','projects','certifications','skills'] },
  'ref-teal-creative':   { font:'helvetica', accent:[46,139,148], header:'creative', heading:'teal-line', exp:'creative', skills:'twocol', labels:{summary:'Profile Summary'}, order:['summary','skills','education','experience','projects','certifications'] },
  'ref-dense-engineer':  { font:'helvetica', accent:[17,17,17], header:'dense', heading:'dense', exp:'dense', skills:'tech', dense:true, labels:{skills:'Technical Skills'}, order:['summary','skills','experience','projects','education','certifications'] },
  'ref-nasa-engineering':{ font:'helvetica', accent:[17,17,17], header:'center', heading:'underline', exp:'nasa', skills:'comma', labels:{experience:'Relevant Work Experience',skills:'Technical Skills'}, order:['summary','education','experience','projects','skills','certifications'] },
  'ref-sidebar-analyst': { font:'helvetica', accent:[22,22,22], header:'sidebar', heading:'spaced', exp:'sidebar', skills:'bullets', sidebar:true, labels:{summary:'Profile',experience:'Work Experience'}, order:['summary','experience','projects'] },
  'modern-ats':    { font:'helvetica', accent:[109,75,216], heading:'accent-rule', skills:'dot' },
  'tech-ats':      { font:'helvetica', accent:[2,132,199], heading:'accent-rule', skills:'dot', order:['summary','skills','experience','projects','education','certifications'] },
  'minimal-pro':   { font:'helvetica', accent:[71,85,105], heading:'accent-rule', skills:'dot' },
  'executive-ats': { font:'times', accent:[180,83,9], header:'center', heading:'accent-rule', skills:'dot' },
  'compact-ats':   { font:'helvetica', accent:[17,24,39], header:'center', heading:'dense', dense:true, skills:'dot', order:['education','experience','projects','skills','certifications'] },
  'elegant-ats':   { font:'times', accent:[190,24,93], header:'center', heading:'accent-rule', skills:'dot' },
  'data-ats':      { font:'helvetica', accent:[15,118,110], heading:'accent-rule', skills:'dot', order:['summary','skills','projects','experience','education','certifications'] },
  'fresher-ats':   { font:'helvetica', accent:[5,150,105], heading:'accent-rule', skills:'dot', order:['summary','education','projects','skills','experience','certifications'] },
  'ats-compact':   { font:'helvetica', accent:[0,0,0], header:'center', heading:'dense', dense:true, skills:'tech', labels:{skills:'Technical Skills'}, order:['summary','education','experience','projects','skills','certifications'] },
  'classic':       { font:'times', accent:[17,17,17], header:'center', heading:'caps-rule', skills:'dot' },
  'corporate':     { font:'helvetica', accent:[26,77,143], header:'consultant', heading:'teal', frame:true, skills:'dot', order:['summary','education','experience','projects','skills','certifications'] },
  'minimal':       { font:'helvetica', accent:[120,120,120], heading:'accent-rule', skills:'dot' },
  'modern':        { font:'helvetica', accent:[30,42,74], header:'sidebar', heading:'spaced', sidebar:true, skills:'bullets', labels:{summary:'Profile',experience:'Work Experience'}, order:['summary','experience','projects'] },
  'teal-column':   { font:'helvetica', accent:[20,184,166], header:'center', heading:'teal-line', skills:'twocol', labels:{summary:'Profile Summary'}, order:['summary','skills','experience','education','projects','certifications'] },
  'creative':      { font:'helvetica', accent:[108,92,231], heading:'teal', skills:'dot', order:['summary','skills','experience','education','projects','certifications'] },
  'executive':     { font:'times', accent:[138,109,31], header:'center', heading:'accent-rule', skills:'dot', labels:{summary:'Profile'} },
};
const PDF_DEFAULT_LAYOUT = { font:'helvetica', accent:[255,107,87], heading:'accent-rule', skills:'dot',
  order:['summary','experience','projects','education','skills','certifications'] };

function pdfLayoutFor(templateName, data) {
  const base = PDF_LAYOUTS[templateName] || {};
  const L = Object.assign({}, PDF_DEFAULT_LAYOUT, base);
  if (!L.order) L.order = PDF_DEFAULT_LAYOUT.order;
  const m = /^#([0-9a-f]{6})$/i.exec((data && data.designAccent) || '');
  if (m) L.accent = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  if (data && (data.designFont === 'serif' || data.designFont === 'classic')) L.font = 'times';
  if (data && data.designFont === 'mono') L.font = 'courier';
  if (data && data.designFont === 'sans') L.font = 'helvetica';
  return L;
}

function downloadResumeAsPdf(data, templateName) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const L = pdfLayoutFor(templateName, data);
  const F = L.font, A = L.accent;
  const body = L.dense ? 9.6 : 10.4, lead = L.dense ? 12.4 : 13.8;
  const M = L.frame ? 58 : PDF_MARGIN;
  const W = PDF_PAGE_WIDTH - M * 2;
  let y = L.frame ? 58 : PDF_MARGIN;

  const frame = () => {
    if (!L.frame) return;
    doc.setDrawColor(...A); doc.setLineWidth(2);
    doc.rect(34, 34, PDF_PAGE_WIDTH - 68, PDF_PAGE_HEIGHT - 68);
  };
  frame();
  const newPage = () => { doc.addPage(); frame(); return L.frame ? 58 : PDF_MARGIN; };
  const need = (h) => { if (y + h > PDF_PAGE_HEIGHT - M) y = newPage(); };
  const setF = (style, size, color) => {
    doc.setFont(F, style); doc.setFontSize(size);
    doc.setTextColor(...(color || [30, 30, 30]));
  };
  const para = (text, x, w, size, style, color) => {
    if (!text) return;
    setF(style || 'normal', size || body, color);
    doc.splitTextToSize(String(text), w).forEach((line) => {
      need(lead); doc.text(line, x, y); y += lead;
    });
  };
  const bullets = (text, x, w) => {
    const items = String(text || '').split('\n').map((s) => s.trim()).filter(Boolean);
    items.forEach((item) => {
      setF('normal', body);
      doc.splitTextToSize(item, w - 14).forEach((line, i) => {
        need(lead);
        if (i === 0) doc.text('•', x, y);
        doc.text(line, x + 14, y); y += lead;
      });
    });
  };
  const row = (left, right, x, w, opts) => {
    opts = opts || {};
    setF('normal', body - 0.6);
    const rw = right ? doc.getTextWidth(String(right)) : 0;
    setF(opts.style || 'bold', opts.size || body + 0.4, opts.color);
    const lines = doc.splitTextToSize(String(left || ''), Math.max(w - (right ? rw + 14 : 0), 60));
    need(lead * lines.length);
    const startY = y;
    lines.forEach((line, i) => doc.text(line, x, y + i * lead));
    if (right) {
      setF(opts.rightStyle || 'normal', body - 0.4, opts.rightColor || [70, 70, 70]);
      doc.text(String(right), x + w - rw, startY);
    }
    y = startY + lead * lines.length;
  };
  const heading = (text, x, w) => {
    need(30); y += L.dense ? 8 : 12;
    const label = (L.heading === 'caps' || L.heading === 'caps-rule' || L.heading === 'dense' || L.heading === 'spaced' || L.heading === 'accent-rule')
      ? text.toUpperCase() : text;
    if (L.heading === 'teal' || L.heading === 'teal-line') {
      setF('bold', 12.5, A); doc.text(label, x, y);
      if (L.heading === 'teal-line') {
        doc.setDrawColor(...A); doc.setLineWidth(1.1);
        doc.line(x + doc.getTextWidth(label) + 10, y - 4, x + w, y - 4);
      }
      y += 17; return;
    }
    if (L.heading === 'underline') {
      setF('bold', 12, [17, 17, 17]); doc.text(label, x, y);
      doc.setDrawColor(17, 17, 17); doc.setLineWidth(0.8);
      doc.line(x, y + 3, x + doc.getTextWidth(label), y + 3);
      y += 18; return;
    }
    if (L.heading === 'spaced') {
      setF('bold', 12.5, [22, 22, 22]);
      if (doc.setCharSpace) doc.setCharSpace(2.2); doc.text(label, x, y); if (doc.setCharSpace) doc.setCharSpace(0);
      doc.setDrawColor(34, 34, 34); doc.setLineWidth(1.1);
      doc.line(x, y + 6, x + w, y + 6);
      y += 22; return;
    }
    // caps-rule / caps / dense / accent-rule
    const col = L.heading === 'accent-rule' ? A : [20, 20, 20];
    setF('bold', L.dense ? 10.5 : 11.5, col);
    doc.text(label, x, y);
    doc.setDrawColor(...(L.heading === 'caps' ? [170, 170, 170] : col));
    doc.setLineWidth(L.heading === 'accent-rule' ? 1.4 : 0.8);
    doc.line(x, y + 4, x + w, y + 4);
    y += L.dense ? 15 : 19;
  };

  // ---------- Header ----------
  const name = data.fullName || 'Your Name';
  const contact = [data.email, data.phone, data.address, data.linkedin, data.github].filter(Boolean).join('  |  ');
  if (L.header === 'sidebar') {
    setF('bold', 23, [22, 22, 22]); doc.text(name, M, y); y += 24;
    if (data.jobCategory) { setF('normal', 12.5, [40, 40, 40]); if (doc.setCharSpace) doc.setCharSpace(2); doc.text(data.jobCategory.toUpperCase(), M, y); if (doc.setCharSpace) doc.setCharSpace(0); y += 20; }
  } else if (L.header === 'consultant') {
    const topY = y;
    setF('bold', 20, [20, 20, 20]); doc.text(name, M, y); y += 17;
    if (data.jobCategory) { setF('bold', 10.5, A); doc.text(data.jobCategory, M, y); y += 15; }
    if (data.linkedin) { setF('normal', body); doc.text('LinkedIn: ' + data.linkedin, M, y); y += lead; }
    if (data.github) { setF('normal', body); doc.text('GitHub: ' + data.github, M, y); y += lead; }
    let ry = topY;
    const rx = M + W * 0.58;
    [['Email:', data.email], ['Phone:', data.phone], ['Location:', data.address]].forEach(([k, v]) => {
      if (!v) return;
      setF('bold', body, [20, 20, 20]); doc.text(k, rx, ry);
      setF('normal', body);
      doc.splitTextToSize(String(v), M + W - rx - 52).forEach((line, i) => doc.text(line, rx + 52, ry + i * lead));
      ry += lead + 4;
    });
    y = Math.max(y, ry) + 2;
  } else if (L.header === 'creative') {
    const initials = name.split(/\s+/).map((s) => s[0]).slice(0, 2).join('').toUpperCase();
    doc.setFillColor(...A); doc.roundedRect(M, y - 16, 74, 74, 5, 5, 'F');
    setF('bold', 26, [255, 255, 255]);
    doc.text(initials, M + 37 - doc.getTextWidth(initials) / 2, y + 30);
    const hx = M + 94, hw = W - 94;
    setF('bold', 22, [60, 74, 82]); doc.text(name, hx, y + 8);
    if (data.jobCategory) { setF('bold', 11, A); doc.text(data.jobCategory, hx, y + 26); }
    doc.setDrawColor(...A); doc.setLineWidth(1.2); doc.line(hx, y + 38, hx + hw, y + 38);
    setF('normal', 9.8, [60, 60, 60]);
    doc.splitTextToSize([data.email, data.phone, data.address].filter(Boolean).join('  |  '), hw)
      .forEach((line, i) => doc.text(line, hx, y + 52 + i * 12));
    y += 76;
  } else if (L.header === 'dense') {
    row(name, contact, M, W, { size: 16 });
    if (data.jobCategory) { setF('bold', body); doc.text(data.jobCategory, M, y); y += lead; }
  } else { // center / center-caps / left
    const center = L.header !== 'left';
    const drawC = (text, style, size, color, dy) => {
      setF(style, size, color);
      const t = L.header === 'center-caps' && dy === 0 ? text.toUpperCase() : text;
      doc.splitTextToSize(t, W).forEach((line) => {
        doc.text(line, center ? (PDF_PAGE_WIDTH - doc.getTextWidth(line)) / 2 : M, y); y += dy || lead;
      });
    };
    drawC(name, 'bold', L.dense ? 20 : 23, L.heading === 'accent-rule' ? A : [17, 17, 17], 24);
    if (data.jobCategory) drawC(data.jobCategory, L.header === 'center-caps' ? 'bold' : 'normal', 11.5,
      L.header === 'center-caps' ? [17, 17, 17] : A, 16);
    if (contact) drawC(contact, 'normal', 9.8, [80, 80, 80], 13);
    const links = (data.links || []).map((l) => l.label + ': ' + l.url).join('  |  ');
    if (links) drawC(links, 'normal', 9.8, [80, 80, 80], 13);
    if (L.heading === 'accent-rule' || L.header === 'center-caps') {
      doc.setDrawColor(...(L.header === 'center-caps' ? [150, 150, 150] : A));
      doc.setLineWidth(1.3); doc.line(M, y + 2, M + W, y + 2); y += 8;
    }
  }

  // ---------- Section renderers ----------
  const labels = Object.assign({
    summary: 'Professional Summary', experience: 'Experience', projects: 'Projects',
    education: 'Education', skills: 'Skills', certifications: 'Certifications',
  }, L.labels || {});
  const expBlock = (e, x, w) => {
    if (L.exp === 'role-first') {
      row(e.role, '', x, w);
      row([e.company, e.location].filter(Boolean).join(' · '), e.duration, x, w, { style: 'normal' });
    } else if (L.exp === 'company-role') {
      row([e.company, e.role].filter(Boolean).join(', '), e.duration, x, w, { color: A, rightStyle: 'bold', rightColor: A });
      if (e.location) para(e.location, x, w, body, 'italic', [80, 80, 80]);
    } else if (L.exp === 'italic-role') {
      row(e.company, e.duration, x, w, { style: 'normal', color: [90, 90, 90] });
      row(e.role, '', x, w, { style: 'bolditalic' });
    } else if (L.exp === 'academic') {
      row(e.company, e.location, x, w);
      row(e.role, e.duration, x, w, { style: 'italic', rightStyle: 'italic' });
    } else if (L.exp === 'creative') {
      row(e.role, e.duration, x, w, { rightStyle: 'italic', rightColor: A });
      para([e.company, e.location].filter(Boolean).join(' · '), x, w);
    } else if (L.exp === 'dense') {
      row(e.company, '', x, w);
      row([e.role, e.location].filter(Boolean).join(' · '), e.duration ? '(' + e.duration + ')' : '', x, w,
        { style: 'normal', rightStyle: 'bold', rightColor: [20, 20, 20] });
    } else if (L.exp === 'nasa') {
      row(e.company, e.location ? 'Location: ' + e.location : '', x, w);
      row('Position: ' + (e.role || ''), e.duration ? 'Duration: ' + e.duration : '', x, w, { style: 'normal' });
    } else if (L.exp === 'sidebar') {
      para([e.role, e.company].filter(Boolean).join(' | ') + (e.location ? ', ' + e.location : ''), x, w, body + 0.3, 'bold');
      if (e.duration) para(e.duration.toUpperCase(), x, w, body - 0.4, 'normal', [60, 60, 60]);
    } else {
      row([e.role, e.company].filter(Boolean).join(' — '), e.duration, x, w);
      if (e.location) para(e.location, x, w, body - 0.6, 'italic', [110, 110, 110]);
    }
    bullets(e.description, x + (L.exp === 'nasa' ? 16 : 0), w - (L.exp === 'nasa' ? 16 : 0));
    y += L.dense ? 5 : 8;
  };
  const eduBlock = (e, x, w) => {
    if (L.exp === 'academic' || templateName === 'ref-academic') {
      row(e.institution, e.year, x, w);
      para(e.degree, x, w, body, 'italic');
      if (e.percentage) bullets(e.percentage, x, w);
    } else if (templateName === 'ref-medical') {
      row(e.institution, e.year, x, w, { style: 'normal', color: [90, 90, 90], rightStyle: 'italic' });
      para([e.degree, e.percentage].filter(Boolean).join(' · '), x, w, body, 'italic');
    } else if (templateName === 'ref-nasa-engineering') {
      row(e.institution, data.address ? 'Location: ' + data.address : '', x, w);
      row('Degree: ' + (e.degree || ''), e.year ? 'Graduated: ' + e.year : '', x, w, { style: 'normal' });
      if (e.percentage) para('GPA / Score: ' + e.percentage, x, w);
    } else if (L.exp === 'dense') {
      row(e.degree, '', x, w);
      para([e.institution, e.year ? '(' + e.year + ')' : '', e.percentage].filter(Boolean).join(' '), x, w);
    } else if (templateName === 'ref-teal-consultant' || templateName === 'corporate') {
      bullets([e.degree, e.institution].filter(Boolean).join(' – ') + (e.year ? ', ' + e.year : '') +
        (e.percentage ? ' · ' + e.percentage : ''), x, w);
    } else {
      row(e.degree, e.year, x, w, { rightColor: L.heading === 'teal-line' ? A : undefined, rightStyle: L.heading === 'teal-line' ? 'italic' : 'normal' });
      para([e.institution, e.percentage].filter(Boolean).join(' · '), x, w, body - 0.4, 'normal', [90, 90, 90]);
    }
    y += 5;
  };
  const sections = {
    summary: (x, w) => { if (data.summary) { heading(labels.summary, x, w); para(data.summary, x, w); } },
    experience: (x, w) => { if ((data.experience || []).length) { heading(labels.experience, x, w); data.experience.forEach((e) => expBlock(e, x, w)); } },
    projects: (x, w) => {
      if (!(data.projects || []).length) return;
      heading(labels.projects, x, w);
      data.projects.forEach((p) => {
        row(p.title, '', x, w, templateName === 'ref-academic' ? { style: 'normal' } : {});
        bullets(p.description, x + (templateName === 'ref-nasa-engineering' ? 16 : 0), w);
        [p.link, p.githubLink].filter(Boolean).forEach((u) => {
          need(13); setF('normal', 9.3, A);
          const url = /^https?:\/\//i.test(u) ? u : 'https://' + u;
          doc.textWithLink(u, x + 14, y, { url }); y += 13;
        });
        y += 6;
      });
    },
    education: (x, w) => { if ((data.education || []).length) { heading(labels.education, x, w); data.education.forEach((e) => eduBlock(e, x, w)); } },
    skills: (x, w) => {
      if (!(data.skills || []).length) return;
      if (L.skills === 'twocol') {
        const half = Math.ceil(data.skills.length / 2);
        const colW = (w - 24) / 2;
        need(30); y += 12;
        setF('bold', 12.5, A);
        doc.text('Professional Skills', x, y);
        doc.text('Relevant Skills', x + colW + 24, y);
        doc.setDrawColor(...A); doc.setLineWidth(1.1);
        doc.line(x + doc.getTextWidth('Professional Skills') + 8, y - 4, x + colW, y - 4);
        doc.line(x + colW + 24 + doc.getTextWidth('Relevant Skills') + 8, y - 4, x + w, y - 4);
        y += 17;
        const startY = y;
        data.skills.slice(0, half).forEach((s) => bullets(s, x, colW));
        const leftEnd = y; y = startY;
        data.skills.slice(half).forEach((s) => bullets(s, x + colW + 24, colW));
        y = Math.max(leftEnd, y); return;
      }
      heading(labels.skills, x, w);
      if (L.skills === 'bullets') data.skills.forEach((s) => bullets(s, x, w));
      else if (L.skills === 'tech') {
        bullets('Core Skills: ' + data.skills.join(', '), x, w);
        if ((data.certifications || []).length && templateName === 'ref-dense-engineer') {
          bullets('Certifications: ' + data.certifications.map((c) => c.name).join(', '), x, w);
          data._certsInSkills = true;
        }
      } else para(data.skills.join(L.skills === 'comma' ? ', ' : '  •  '), x, w);
    },
    certifications: (x, w) => {
      if (!(data.certifications || []).length || data._certsInSkills) return;
      heading(labels.certifications, x, w);
      data.certifications.forEach((c) => {
        if (templateName === 'ref-classic-serif') {
          row([c.name, c.issuer].filter(Boolean).join(' — '), c.date, x, w, { style: 'normal' });
        } else if (templateName === 'ref-medical') {
          bullets(c.name + (c.issuer ? ': ' + c.issuer : '') + (c.date ? ' (' + c.date + ')' : ''), x, w);
        } else {
          row([c.name, c.issuer ? '— ' + c.issuer : ''].filter(Boolean).join(' '), c.date, x, w, { style: 'normal' });
        }
        if (c.link) {
          need(13); setF('normal', 9.3, A);
          const url = /^https?:\/\//i.test(c.link) ? c.link : 'https://' + c.link;
          doc.textWithLink(c.link, x + 14, y, { url }); y += 13;
        }
      });
    },
  };

  if (L.sidebar) {
    const sideX = M, sideW = 158, mainX = M + 186, mainW = W - 186;
    const topY = y + 6;
    // Sidebar column
    y = topY;
    const sideHead = (t) => {
      need(28); y += 14; setF('bold', 12, [22, 22, 22]);
      if (doc.setCharSpace) doc.setCharSpace(2.2); doc.text(t.toUpperCase(), sideX, y); if (doc.setCharSpace) doc.setCharSpace(0); y += 17;
    };
    sideHead('Contact');
    [[data.phone], [data.email], [data.address], [data.linkedin], [data.github],
     ...(data.links || []).map((l) => [l.url])].flat().filter(Boolean)
      .forEach((c) => para(c, sideX, sideW, 9.8));
    if ((data.skills || []).length) { sideHead('Skills'); data.skills.forEach((s) => bullets(s, sideX, sideW)); }
    if ((data.education || []).length) {
      sideHead('Education');
      data.education.forEach((e) => {
        para((e.institution || '').toUpperCase(), sideX, sideW, 9.8, 'bold');
        para(e.degree, sideX, sideW, 9.8);
        para([e.year, e.percentage].filter(Boolean).join(' · '), sideX, sideW, 9.8);
        y += 6;
      });
    }
    if ((data.certifications || []).length) {
      sideHead('Certifications');
      data.certifications.forEach((c) => {
        para(c.name + (c.issuer ? ' (' + c.issuer + ')' : ''), sideX, sideW, 9.8);
        if (c.date) para(c.date, sideX, sideW, 9.8, 'normal', [80, 80, 80]);
        y += 6;
      });
    }
    const sideEnd = y;
    // Main column
    y = topY - 12;
    L.order.forEach((k) => sections[k] && sections[k](mainX, mainW));
    y = Math.max(y, sideEnd);
  } else {
    L.order.forEach((k) => sections[k] && sections[k](M, W));
    if ((data.links || []).length && templateName !== 'ref-sidebar-analyst') {
      heading('Links', M, W);
      data.links.forEach((l) => {
        if (!l.url) return;
        need(13); setF('normal', 9.8, A);
        const url = /^https?:\/\//i.test(l.url) ? l.url : 'https://' + l.url;
        doc.textWithLink((l.label ? l.label + ': ' : '') + l.url, M, y, { url }); y += 13;
      });
    }
  }
  if (L.footer) { y += 14; need(16); para(L.footer, M, W, body, 'italic'); }
  delete data._certsInSkills;
  doc.save('resume.pdf');
}

// Word-compatible export (.doc) using the exact on-screen template markup,
// so the chosen layout (frame, sidebar, headings) carries into Word/Docs.
function downloadResumeAsWord(templateName, data) {
  const bodyHtml = renderResumeTemplate(templateName, data);
  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset="utf-8"><title>Resume</title>
    <style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif}
    .r-item{page-break-inside:avoid}h3{page-break-after:avoid}</style></head>
    <body>${bodyHtml}</body>
    </html>`;
  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'resume.doc';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Small reusable dropdown: "Download as PDF" / "Download as Word".
function showDownloadMenu(anchorBtn, templateName, getData) {
  const existing = document.getElementById('downloadMenu');
  if (existing) existing.remove();
  const menu = document.createElement('div');
  menu.id = 'downloadMenu';
  menu.className = 'download-menu';
  menu.innerHTML = `
    <button type="button" class="download-menu-item" id="dlPdfBtn">📄 Download as PDF</button>
    <button type="button" class="download-menu-item" id="dlWordBtn">📝 Download as Word (.doc)</button>
  `;
  document.body.appendChild(menu);
  const rect = anchorBtn.getBoundingClientRect();
  menu.style.top = `${rect.bottom + window.scrollY + 8}px`;
  menu.style.left = `${Math.max(8, Math.min(rect.left + window.scrollX, window.innerWidth - 260))}px`;
  document.getElementById('dlPdfBtn').addEventListener('click', () => {
    downloadResumeAsPdf(getData(), templateName);
    menu.remove();
  });
  document.getElementById('dlWordBtn').addEventListener('click', () => {
    downloadResumeAsWord(templateName, getData());
    menu.remove();
  });
  setTimeout(() => {
    document.addEventListener('click', function closeMenu(e) {
      if (!menu.contains(e.target) && e.target !== anchorBtn) {
        menu.remove();
        document.removeEventListener('click', closeMenu);
      }
    });
  }, 0);
}
