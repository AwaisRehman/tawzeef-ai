import { useRef, useState } from "react";
import { api } from "../api";

export default function InterviewScreen({ t, lang, cvText, jobText }) {
  const [questions, setQuestions] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [scores, setScores] = useState([]);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  const recRef = useRef(null);

  const hasData = cvText.trim().length > 50 && jobText.trim().length > 50;

  async function generate() {
    if (!hasData) return setError(t.needBoth);
    setError("");
    setBusy("questions");
    try {
      const res = await api.questions({ cvText, jobDescription: jobText, language: lang });
      setQuestions(res.questions || []);
      setIdx(0); setAnswer(""); setFeedback(null); setScores([]); setFinished(false);
    } catch {
      setError(t.error);
    } finally {
      setBusy("");
    }
  }

  function toggleVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return setError(t.voiceUnsupported);
    if (recording) { recRef.current?.stop(); return; }
    setError("");
    const rec = new SR();
    rec.lang = lang === "ar" ? "ar-SA" : "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    let finalText = answer ? answer + " " : "";
    rec.onresult = (e) => {
      let interim = "";
      for (const r of e.results) {
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interim += r[0].transcript;
      }
      setAnswer((finalText + interim).trim());
    };
    rec.onend = () => setRecording(false);
    rec.onerror = () => setRecording(false);
    recRef.current = rec;
    rec.start();
    setRecording(true);
  }

  async function submit() {
    if (!answer.trim()) return;
    recRef.current?.stop();
    setBusy("feedback");
    setFeedback(null);
    try {
      const res = await api.feedback({
        question: questions[idx].question,
        answer,
        jobDescription: jobText,
        language: lang,
      });
      setFeedback(res);
      setScores((s) => {
        const copy = [...s];
        copy[idx] = res.score;
        return copy;
      });
    } catch {
      setError(t.error);
    } finally {
      setBusy("");
    }
  }

  function next() {
    if (idx >= questions.length - 1) return setFinished(true);
    setIdx((i) => i + 1);
    setAnswer("");
    setFeedback(null);
  }

  /* ---- Empty state ---- */
  if (!questions)
    return (
      <div>
        <div className="card">
          <p className="summary" style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
            {hasData ? t.interviewIntro : t.interviewNeedsData}
          </p>
        </div>
        <button className="btn btn-primary" onClick={generate} disabled={busy === "questions" || !hasData}>
          {busy === "questions" ? t.generatingQs : t.startInterview}
        </button>
        {busy === "questions" && <p className="loading"><span className="spinner" /> {t.generatingQs}</p>}
        {error && <p className="error">{error}</p>}
      </div>
    );

  /* ---- Session summary ---- */
  if (finished) {
    const valid = scores.filter((s) => typeof s === "number");
    const avg = valid.length ? (valid.reduce((a, b) => a + b, 0) / valid.length).toFixed(1) : "—";
    return (
      <div className="card session-summary">
        <h3 className="section">{t.sessionTitle}</h3>
        <div className="big-score">
          <div className="val">{avg}</div>
          <div className="lbl">{t.avgScore} / 10</div>
        </div>
        {questions.map((q, i) => (
          <div className="q-score-row" key={i}>
            <span className="qn">{t.question}{i + 1}</span>
            <span className="bar"><i style={{ width: `${(scores[i] ?? 0) * 10}%` }} /></span>
            <span className="sc">{scores[i] ?? "—"}/10</span>
          </div>
        ))}
        <div style={{ height: 14 }} />
        <button className="btn btn-primary" onClick={generate}>{t.restart}</button>
      </div>
    );
  }

  /* ---- Question flow ---- */
  const q = questions[idx];
  return (
    <div>
      <div className="iv-progress">
        {questions.map((_, i) => (
          <span key={i} className={`seg ${i < idx ? "done" : i === idx ? "now" : ""}`} />
        ))}
      </div>

      <div className="card question-card">
        <span className="qnum">{idx + 1} / {questions.length}</span>
        <p>{q.question}</p>
        <div className="focus-tag">{q.focus}</div>
      </div>

      <div className="card">
        <button className={`btn btn-ghost ${recording ? "recording" : ""}`} onClick={toggleVoice}>
          {recording ? `⏺ ${t.listening}` : `🎙 ${t.speak}`}
        </button>
        <div style={{ height: 12 }} />
        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={t.typePlaceholder} />
        <div style={{ height: 12 }} />
        <button className="btn btn-primary" onClick={submit} disabled={busy === "feedback" || !answer.trim()}>
          {busy === "feedback" ? t.scoring : t.submitAnswer}
        </button>
        {busy === "feedback" && <p className="loading"><span className="spinner" /> {t.scoring}</p>}
        {error && <p className="error">{error}</p>}
      </div>

      {feedback && (
        <div className="card">
          <div className="fb-head">
            <span className="fb-score">{feedback.score}/10</span>
            <span className="fb-verdict">{feedback.verdict}</span>
          </div>
          <div className="fb-block"><b>{t.contentFb}</b> {feedback.content}</div>
          <div className="fb-block"><b>{t.deliveryFb}</b> {feedback.delivery}</div>
          <div className="fb-block model"><b>{t.modelAnswer}</b> {feedback.modelAnswer}</div>
          <div style={{ height: 14 }} />
          <button className="btn btn-primary" onClick={next}>
            {idx < questions.length - 1 ? t.next : t.finish}
          </button>
        </div>
      )}
    </div>
  );
}
