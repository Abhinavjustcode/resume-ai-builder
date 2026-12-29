// Handles: talking to the AI (Groq — free, no credit card needed) for
// resume analysis and the help chatbot.
// You do NOT need to edit this file. Your GROQ_API_KEY in .env is what
// actually powers this — this file just calls Groq using that key.

const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');

// Groq occasionally retires or renames free models, so we try a short list
// in order and use whichever one responds. If ALL of them fail, we throw a
// real error with the actual reason — we never fabricate a fake AI response.
const GROQ_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'llama3-70b-8192'];

async function callOpenAI(prompt) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error('GROQ_API_KEY is missing from your .env file. Get a free one at https://console.groq.com/keys');
  }

  let lastError = null;

  for (const model of GROQ_MODELS) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4,
        }),
      });

      const data = await response.json();

      if (response.ok && data.choices && data.choices[0] && data.choices[0].message) {
        return data.choices[0].message.content;
      }
      lastError = new Error(data.error?.message || `Model ${model} did not return a usable response`);
    } catch (err) {
      lastError = err;
    }
  }

  // Every model failed — surface the real reason instead of hiding it.
  throw lastError || new Error('AI request failed');
}

// POST /api/ai/analyze -> deep ATS + recruiter-style analysis, returns structured JSON
router.post('/analyze', auth, async (req, res) => {
  try {
    const { resumeText, jobTitle, jobDescription } = req.body;

    if (!resumeText) {
      return res.status(400).json({ message: 'resumeText is required' });
    }

    const prompt = `You are acting as TWO experts at once:
(1) An Applicant Tracking System (ATS) parser used by large companies (like the ones Workday, Greenhouse, or Lever run), and
(2) A senior technical recruiter with 15 years of experience screening resumes for the role below, who rejects roughly 80% of the resumes they screen and is not afraid to say so.

${jobTitle ? `TARGET ROLE: ${jobTitle}\n` : ''}${jobDescription ? `FULL JOB DESCRIPTION TO MATCH AGAINST:\n${jobDescription}\n` : 'No specific job description was provided — evaluate this as a general resume for its stated field.\n'}

RESUME TO EVALUATE:
${resumeText}

BE STRICT. Do not grade on a curve and do not give encouragement points. Most resumes you see are mediocre — a score above 85 should be rare and reserved for resumes with strong quantified achievements, zero ATS formatting risk, and a near-perfect keyword match. A generic, unquantified, or poorly targeted resume should score well below 50, even if it is well-written. If the resume has no numbers/metrics anywhere in its bullet points, the impactQuantification score must not exceed 40. If no job description was provided, keywordMatch cannot exceed 60 no matter how strong the resume is, since there is nothing concrete to match against.

Score and review this resume with these exact standards:
- ATS FORMATTING: Penalize anything that would break automated parsing — tables, multi-column layouts, headers/footers, images, icons instead of text, unusual section names, non-standard fonts/symbols, missing standard section headers (Experience, Education, Skills).
- KEYWORD MATCH: Compare the resume's skills/experience language directly against the job description's required skills, tools, and qualifications (if a job description was given). List concrete missing keywords/phrases that should be added, using the exact terms from the job description where possible.
- IMPACT & QUANTIFICATION: Reward bullet points with measurable results (numbers, percentages, dollar amounts, time saved). Penalize vague task descriptions with no outcome — "responsible for X" or "helped with Y" with no result is a weakness, not a strength.
- CONTENT QUALITY: Clarity, conciseness (ideally one page for under 10 years experience), no redundancy between summary and skills, active voice, no typos.

Respond with ONLY valid JSON (no markdown fences, no explanation before or after), matching EXACTLY this shape:
{
  "overallScore": 0,
  "atsScore": 0,
  "scoreBreakdown": {
    "content": 0,
    "atsFormatting": 0,
    "impactQuantification": 0,
    "keywordMatch": 0
  },
  "strengths": ["short point", "short point"],
  "weaknesses": ["short point", "short point"],
  "missingKeywords": ["keyword", "keyword"],
  "atsWarnings": ["short warning about formatting/parsing risk"],
  "suggestions": ["specific actionable suggestion", "specific actionable suggestion"],
  "rewrittenBulletExamples": [
    { "original": "a weak bullet copied from the resume", "improved": "a stronger rewritten version with a plausible metric" }
  ]
}
All scores are integers from 0 to 100. Give 3-6 items per array. Pick 2-3 of the weakest real bullet points from the resume for rewrittenBulletExamples — use their actual original wording, don't invent unrelated bullets. If no job description was given, keywordMatch score should reflect general keyword strength for the stated field instead, and missingKeywords should suggest commonly expected keywords for that field.`;

    const result = await callOpenAI(prompt);
    const cleaned = result.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      return res.status(500).json({ message: 'AI returned an unexpected format, please try again' });
    }

    // Note: analysis results are not saved to a specific resume record —
    // with multiple saved resumes per user, there's no single unambiguous
    // "current" resume to attach this to. The Analyze page is a standalone
    // tool; the person can paste any resume text here at any time.
    res.json({ analysis: parsed });
  } catch (err) {
    res.status(500).json({ message: 'AI error', error: err.message });
  }
});

// POST /api/ai/chat -> navigation help / general resume questions chatbot
router.post('/chat', auth, async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'message is required' });
    }

    const prompt = `You are a helpful assistant inside an "AI Resume Builder" website.
Help the user navigate the site or answer resume-related questions.
Keep answers short, clear, and friendly.

User: ${message}`;

    const result = await callOpenAI(prompt);
    res.json({ reply: result });
  } catch (err) {
    res.status(500).json({ message: 'AI error', error: err.message });
  }
});

// POST /api/ai/extract -> takes pasted resume or LinkedIn "About" text and
// turns it into structured fields to auto-fill the builder form.
router.post('/extract', auth, async (req, res) => {
  try {
    const { rawText } = req.body;

    if (!rawText) {
      return res.status(400).json({ message: 'rawText is required' });
    }

    const prompt = `Extract structured resume data from the text below.
Respond with ONLY valid JSON, no markdown, no explanation, matching exactly this shape:
{
  "fullName": "",
  "email": "",
  "phone": "",
  "address": "",
  "linkedin": "",
  "github": "",
  "summary": "",
  "education": [{ "degree": "", "institution": "", "year": "", "percentage": "" }],
  "experience": [{ "company": "", "role": "", "duration": "", "location": "", "description": "" }],
  "projects": [{ "title": "", "description": "", "link": "", "githubLink": "" }],
  "skills": [""],
  "certifications": [{ "name": "", "issuer": "", "date": "", "link": "" }],
  "links": [{ "label": "", "url": "" }]
}
Leave a field as an empty string or empty array if it's not present in the text. Do not invent information.

Text:
${rawText}`;

    const result = await callOpenAI(prompt);

    // Strip markdown code fences if the model added them anyway
    const cleaned = result.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseErr) {
      return res.status(500).json({ message: 'AI returned an unexpected format, please try again' });
    }

    res.json({ extracted: parsed });
  } catch (err) {
    res.status(500).json({ message: 'AI error', error: err.message });
  }
});

module.exports = router;
