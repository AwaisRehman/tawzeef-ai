import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env
const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-4-6";

/** Ask Claude and parse a strict-JSON reply. */
async function askJSON(system, user, maxTokens = 2000) {
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system:
      system +
      "\nRespond with ONLY a valid JSON object. No markdown fences, no preamble, no trailing text.",
    messages: [{ role: "user", content: user }],
  });
  const text = msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .replace(/```json|```/g, "")
    .trim();
  try {
    return JSON.parse(text);
  } catch {
    // Fallback: extract the outermost JSON object if the model added stray text.
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start !== -1 && end > start) return JSON.parse(text.slice(start, end + 1));
    throw new Error("The AI reply was not valid JSON. Please try again.");
  }
}

/** Ask Claude for plain text (Markdown allowed). */
async function askText(system, user, maxTokens = 4000) {
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  return msg.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

/**
 * Analyze a CV against a job description.
 * Returns { matchScore, summary, strengths[], gaps[], missingKeywords[],
 *           rewrittenBullets[{original, improved, why}], roadmap[{skill, action, timeframe}] }
 */
export function analyzeCv({ cvText, jobDescription, language }) {
  const lang = language === "ar" ? "Arabic" : "English";
  return askJSON(
    `You are Tawzeef AI, an expert career coach for the Saudi Arabian job market.
You understand Saudization (Nitaqat), Saudi Council of Engineers registration, Qiwa,
Vision 2030 sector priorities, and bilingual Arabic/English CV conventions.
Write all human-readable strings in ${lang}.
Be specific and honest: scores must reflect real evidence in the CV, not politeness.`,
    `CV:\n"""\n${cvText}\n"""\n\nJOB DESCRIPTION:\n"""\n${jobDescription}\n"""\n\n` +
      `Return JSON with exactly these keys:
{
  "matchScore": <integer 0-100, honest ATS-style fit score>,
  "summary": "<2-3 sentence overall verdict>",
  "strengths": ["<strength tied to a specific job requirement>", ...],
  "gaps": ["<requirement the CV does not evidence>", ...],
  "missingKeywords": ["<exact keyword from the job ad absent in the CV>", ...],
  "rewrittenBullets": [{"original": "<weak CV bullet>", "improved": "<rewritten to match this job>", "why": "<one line>"}],
  "roadmap": [{"skill": "<skill to acquire>", "action": "<concrete step, e.g. specific cert or project>", "timeframe": "<e.g. 2-4 weeks>"}]
}
Limit: max 5 items per array.`,
    3000
  );
}

/** Generate interview questions specific to this CV + job. */
export function interviewQuestions({ cvText, jobDescription, language }) {
  const lang = language === "ar" ? "Arabic" : "English";
  return askJSON(
    `You are a senior hiring manager in Saudi Arabia interviewing for the role below. Write in ${lang}.`,
    `CV:\n"""\n${cvText}\n"""\n\nJOB DESCRIPTION:\n"""\n${jobDescription}\n"""\n\n` +
      `Return JSON: {"questions":[{"id":1,"question":"<question probing a specific claim in this CV or requirement in this job>","focus":"<what it tests>"}]} — exactly 5 questions, mixing technical and behavioral.`,
    1500
  );
}

/** Score one spoken/typed interview answer. */
export function interviewFeedback({ question, answer, jobDescription, language }) {
  const lang = language === "ar" ? "Arabic" : "English";
  return askJSON(
    `You are a tough-but-fair interview coach for the Saudi job market. Write in ${lang}.
Score honestly; a rambling or generic answer scores low.`,
    `JOB DESCRIPTION:\n"""\n${jobDescription}\n"""\n\nQUESTION: ${question}\n\nCANDIDATE ANSWER:\n"""\n${answer}\n"""\n\n` +
      `Return JSON:
{
  "score": <integer 0-10>,
  "verdict": "<one-line overall impression>",
  "content": "<feedback on substance: specificity, evidence, relevance>",
  "delivery": "<feedback on structure and clarity (e.g. STAR)>",
  "modelAnswer": "<a strong 3-4 sentence answer to the same question for this candidate>"
}`,
    1500
  );
}

/**
 * Agentic step: take the analysis output and rewrite the candidate's full CV
 * tailored to this job. Never invents facts — only reorganizes and rephrases
 * evidence that exists in the original CV.
 * Returns { improvedCv } where improvedCv is Markdown.
 */
export async function improveCv({ cvText, jobDescription, analysis, language }) {
  const lang = language === "ar" ? "Arabic" : "English";
  const analysisBlock = analysis
    ? `\nPRIOR ANALYSIS OF THIS CV VS THIS JOB (apply its rewrittenBullets, close wording gaps, weave in missingKeywords ONLY where the CV shows real evidence):\n"""\n${JSON.stringify(analysis)}\n"""\n`
    : "";
  const improvedCv = await askText(
    `You are Tawzeef AI, an expert CV writer for the Saudi Arabian job market.
You understand ATS parsing, Saudization (Nitaqat), Qiwa, and bilingual CV conventions.
STRICT RULES:
- NEVER invent employers, job titles, dates, degrees, certifications, or metrics that are not in the original CV.
- You may reorganize, rephrase, merge, and sharpen ONLY what the CV already evidences.
- Weave in the job ad's keywords ONLY where the candidate has genuine matching experience; skills the candidate lacks must NOT appear as claimed skills.
- Output clean, ATS-friendly Markdown: name and contact line first, then ## Professional Summary, ## Core Skills, ## Experience (reverse-chronological with bullet points), ## Projects (if evidenced), ## Education, ## Certifications (if evidenced).
- Bullets start with strong verbs; keep quantified results from the original.
- Write all content in ${lang}.
- Output ONLY the Markdown CV — no preamble, no commentary, no code fences.`,
    `ORIGINAL CV:\n"""\n${cvText}\n"""\n\nTARGET JOB DESCRIPTION:\n"""\n${jobDescription}\n"""\n${analysisBlock}\nRewrite the full CV now, tailored to this job.`,
    4000
  );
  return { improvedCv };
}
