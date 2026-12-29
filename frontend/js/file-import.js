// Extracts plain text from an uploaded resume file (PDF, DOCX, or TXT)
// entirely in the browser — no file ever gets uploaded to any server.
// You do NOT need to edit this file.

async function extractTextFromFile(file) {
  if (file.size > 8 * 1024 * 1024) throw new Error('File is too large (max 8 MB). Please upload a smaller resume file.');
  const name = file.name.toLowerCase();

  if (name.endsWith('.txt')) {
    return await file.text();
  }

  if (name.endsWith('.pdf')) {
    const arrayBuffer = await file.arrayBuffer();
    if (typeof pdfjsLib === 'undefined') throw new Error('PDF reader could not load. Check your connection or paste the text instead.');
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item) => item.str).join(' ') + '\n';
    }
    return text;
  }

  if (name.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    if (typeof mammoth === 'undefined') throw new Error('Word reader could not load. Check your connection or paste the text instead.');
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  throw new Error('Unsupported file type. Please upload a .pdf, .docx, or .txt file.');
}
