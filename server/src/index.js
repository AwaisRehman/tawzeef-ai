import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import { createRequire } from "module";
import {
  analyzeCv,
  interviewQuestions,
  interviewFeedback,
  improveCv,
} from "./services/claude.js";

const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(500).json({ error: err.message || "Server error" });
  });

app.get("/api/health", (_req, res) => res.json({ ok: true }));

/** Extract text from an uploaded CV PDF. */
app.post(
  "/api/cv/extract",
  upload.single("file"),
  wrap(async (req, res) => {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const { text } = await pdfParse(req.file.buffer);
    res.json({ text: text.trim() });
  })
);

/** CV vs job-description analysis. */
app.post(
  "/api/analyze",
  wrap(async (req, res) => {
    const { cvText, jobDescription, language = "en" } = req.body;
    if (!cvText?.trim() || !jobDescription?.trim())
      return res
        .status(400)
        .json({ error: "cvText and jobDescription are required" });
    res.json(await analyzeCv({ cvText, jobDescription, language }));
  })
);

/** Agentic rewrite: generate a full improved CV tailored to the job. */
app.post(
  "/api/cv/improve",
  wrap(async (req, res) => {
    const { cvText, jobDescription, analysis, language = "en" } = req.body;
    if (!cvText?.trim() || !jobDescription?.trim())
      return res
        .status(400)
        .json({ error: "cvText and jobDescription are required" });
    res.json(await improveCv({ cvText, jobDescription, analysis, language }));
  })
);

/** Tailored interview questions. */
app.post(
  "/api/interview/questions",
  wrap(async (req, res) => {
    const { cvText, jobDescription, language = "en" } = req.body;
    if (!cvText?.trim() || !jobDescription?.trim())
      return res
        .status(400)
        .json({ error: "cvText and jobDescription are required" });
    res.json(await interviewQuestions({ cvText, jobDescription, language }));
  })
);

/** Feedback on one answer. */
app.post(
  "/api/interview/feedback",
  wrap(async (req, res) => {
    const { question, answer, jobDescription, language = "en" } = req.body;
    if (!question?.trim() || !answer?.trim())
      return res.status(400).json({ error: "question and answer are required" });
    res.json(
      await interviewFeedback({ question, answer, jobDescription, language })
    );
  })
);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Tawzeef API running on :${PORT}`));
