// Handles downloading a resume as a real, crisp, selectable-text PDF
// (built with jsPDF directly — no screenshot/rasterization involved,
// which is what was causing blurry text and blank-space bugs before,
// and also what makes it genuinely readable by ATS systems), plus a
// basic Word (.doc) export.
// You do NOT need to edit this file.

const PDF_MARGIN = 44;
const PDF_PAGE_WIDTH = 595.28;  // A4 in points
const PDF_PAGE_HEIGHT = 841.89;
const PDF_CONTENT_WIDTH = PDF_PAGE_WIDTH - PDF_MARGIN * 2;

function pdfCheckPageBreak(doc, y, needed) {
  if (y + needed > PDF_PAGE_HEIGHT - PDF_MARGIN) {
    doc.addPage();
    return PDF_MARGIN;
  }
  return y;
}

let PDF_ACCENT = [20, 20, 20];
let PDF_FONT = 'helvetica';
function pdfSetDesign(data) {
  const m = /^#([0-9a-f]{6})$/i.exec(data?.designAccent || '');
  PDF_ACCENT = m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)) : [109, 75, 216];
  PDF_FONT = (data?.designFont === 'serif' || data?.designFont === 'classic') ? 'times' : data?.designFont === 'mono' ? 'courier' : 'helvetica';
}
function pdfSectionHeading(doc, text, y) {
  y = pdfCheckPageBreak(doc, y, 26);
  doc.setFont(PDF_FONT, 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...PDF_ACCENT);
  doc.text(text.toUpperCase(), PDF_MARGIN, y);
  doc.setDrawColor(...PDF_ACCENT);
  doc.setLineWidth(0.75);
  doc.line(PDF_MARGIN, y + 4, PDF_PAGE_WIDTH - PDF_MARGIN, y + 4);
  return y + 20;
}

function pdfParagraph(doc, text, y, size = 10.5) {
  if (!text) return y;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(size);
  doc.setTextColor(40, 40, 40);
  const lines = doc.splitTextToSize(text, PDF_CONTENT_WIDTH);
  for (const line of lines) {
    y = pdfCheckPageBreak(doc, y, 14);
    doc.text(line, PDF_MARGIN, y);
    y += 14;
  }
  return y;
}

function pdfBulletList(doc, text, y, size = 10.5) {
  if (!text) return y;
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const items = lines.length ? lines : [text];
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(size);
  doc.setTextColor(40, 40, 40);
  for (const item of items) {
    const wrapped = doc.splitTextToSize('• ' + item, PDF_CONTENT_WIDTH - 10);
    for (let i = 0; i < wrapped.length; i++) {
      y = pdfCheckPageBreak(doc, y, 14);
      doc.text(wrapped[i], PDF_MARGIN + (i === 0 ? 0 : 10), y);
      y += 14;
    }
  }
  return y;
}

function pdfRowLine(doc, leftText, rightText, y, boldLeft = true) {
  leftText = leftText || '';
  rightText = rightText || '';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  const rightWidth = rightText ? doc.getTextWidth(rightText) : 0;
  // Reserve space for the right-aligned text (plus a gap) so the left text
  // never runs underneath/past it and off the page.
  const leftMaxWidth = PDF_CONTENT_WIDTH - (rightText ? rightWidth + 16 : 0);

  doc.setFont('helvetica', boldLeft ? 'bold' : 'normal');
  doc.setFontSize(11);
  doc.setTextColor(20, 20, 20);
  const leftLines = doc.splitTextToSize(leftText, Math.max(leftMaxWidth, 60));

  y = pdfCheckPageBreak(doc, y, 14 * leftLines.length);
  const startY = y;
  leftLines.forEach((line, i) => {
    doc.text(line, PDF_MARGIN, y + i * 14);
  });

  if (rightText) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 100, 100);
    doc.text(rightText, PDF_PAGE_WIDTH - PDF_MARGIN - rightWidth, startY);
  }

  return startY + 14 * leftLines.length;
}

function pdfLinkLine(doc, label, url, y) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(0, 113, 227);
  const fullText = `${label}: ${url}`;
  const lines = doc.splitTextToSize(fullText, PDF_CONTENT_WIDTH - 10);

  for (const line of lines) {
    y = pdfCheckPageBreak(doc, y, 13);
    doc.textWithLink(line, PDF_MARGIN + 10, y, { url });
    y += 13;
  }
  return y;
}

// Builds a clean, single-column, ATS-safe PDF directly from resume data.
// This intentionally does not try to visually match the colorful on-screen
// template — real selectable text is what makes it both crisp AND
// actually readable by ATS systems, which matters more for a resume.
function downloadResumeAsPdf(data) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  pdfSetDesign(data);
  let y = PDF_MARGIN;

  // Header — name shrinks automatically if it's too long to fit on one line
  doc.setFont('helvetica', 'bold');
  let nameFontSize = 20;
  doc.setFontSize(nameFontSize);
  while (doc.getTextWidth(data.fullName || '') > PDF_CONTENT_WIDTH && nameFontSize > 12) {
    nameFontSize -= 1;
    doc.setFontSize(nameFontSize);
  }
  doc.setTextColor(...PDF_ACCENT);
  doc.text(data.fullName || '', PDF_MARGIN, y);
  y += nameFontSize;

  if (data.jobCategory) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(90, 90, 90);
    doc.text(data.jobCategory, PDF_MARGIN, y);
    y += 16;
  }

  const contactBits = [data.email, data.phone, data.address, data.linkedin, data.github].filter(Boolean);
  if (contactBits.length) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(90, 90, 90);
    const contactLines = doc.splitTextToSize(contactBits.join('   |   '), PDF_CONTENT_WIDTH);
    contactLines.forEach((line, i) => {
      doc.text(line, PDF_MARGIN, y + i * 13);
    });
    y += 13 * contactLines.length + 1;
  }

  y += 6;
  doc.setDrawColor(...PDF_ACCENT);
  doc.setLineWidth(1.2);
  doc.line(PDF_MARGIN, y, PDF_PAGE_WIDTH - PDF_MARGIN, y);
  y += 20;

  if (data.summary) {
    y = pdfSectionHeading(doc, 'Summary', y);
    y = pdfParagraph(doc, data.summary, y);
    y += 8;
  }

  if (data.experience && data.experience.length) {
    y = pdfSectionHeading(doc, 'Experience', y);
    data.experience.forEach((e) => {
      y = pdfRowLine(doc, `${e.role || ''}${e.role && e.company ? ' — ' : ''}${e.company || ''}`, e.duration, y);
      if (e.location) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(9.5);
        doc.setTextColor(120, 120, 120);
        y = pdfCheckPageBreak(doc, y, 12);
        doc.text(e.location, PDF_MARGIN, y);
        y += 12;
      }
      y = pdfBulletList(doc, e.description, y);
      y += 6;
    });
  }

  if (data.projects && data.projects.length) {
    y = pdfSectionHeading(doc, 'Projects', y);
    data.projects.forEach((p) => {
      y = pdfCheckPageBreak(doc, y, 14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(20, 20, 20);
      doc.text(p.title || '', PDF_MARGIN, y);
      y += 14;
      y = pdfBulletList(doc, p.description, y);
      if (p.link) y = pdfLinkLine(doc, 'Live Preview', p.link, y);
      if (p.githubLink) y = pdfLinkLine(doc, 'GitHub', p.githubLink, y);
      y += 6;
    });
  }

  if (data.education && data.education.length) {
    y = pdfSectionHeading(doc, 'Education', y);
    data.education.forEach((e) => {
      y = pdfRowLine(doc, e.degree, e.year, y);
      if (e.institution || e.percentage) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(90, 90, 90);
        y = pdfCheckPageBreak(doc, y, 13);
        doc.text([e.institution, e.percentage].filter(Boolean).join('   ·   '), PDF_MARGIN, y);
        y += 13;
      }
      y += 4;
    });
  }

  if (data.skills && data.skills.length) {
    y = pdfSectionHeading(doc, 'Skills', y);
    y = pdfParagraph(doc, data.skills.join('  •  '), y);
    y += 8;
  }

  if (data.certifications && data.certifications.length) {
    y = pdfSectionHeading(doc, 'Certifications', y);
    data.certifications.forEach((c) => {
      const label = [c.name, c.issuer ? `— ${c.issuer}` : ''].filter(Boolean).join(' ');
      y = pdfRowLine(doc, label, c.date, y, false);
      if (c.link) y = pdfLinkLine(doc, 'Verify', c.link, y);
    });
    y += 4;
  }

  if (data.links && data.links.length) {
    y = pdfSectionHeading(doc, 'Links', y);
    data.links.forEach((l) => {
      if (l.label && l.url) y = pdfLinkLine(doc, l.label, l.url, y);
    });
  }

  doc.save('resume.pdf');
}

// Basic Word-compatible export (.doc). This uses an HTML-in-Word trick that
// Microsoft Word, Google Docs, and LibreOffice can all open directly.
// It's a simple .doc file, not a native OOXML .docx — but it opens in Word
// with your content and basic formatting intact, which covers the common need.
function downloadResumeAsWord(templateName, data) {
  const bodyHtml = renderResumeTemplate(templateName, data);
  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset="utf-8"><title>Resume</title></head>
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

// Small reusable dropdown: shows "Download as PDF" / "Download as Word"
// next to whichever button triggered it.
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
  menu.style.left = `${rect.left + window.scrollX}px`;

  document.getElementById('dlPdfBtn').addEventListener('click', () => {
    downloadResumeAsPdf(getData());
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
