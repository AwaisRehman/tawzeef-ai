import { useRef, useState } from "react";
import { api } from "../api";
import { SAMPLES } from "../samples";
import ScoreGauge from "./ScoreGauge";
import ConfirmDialog from "./ConfirmDialog";


/** Tiny Markdown renderer for the improved CV (headers, bullets, bold). */
function bold(text) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((p, i) => (i % 2 ? <b key={i}>{p}</b> : p));
}
function MarkdownCv({ md }) {
  const lines = md.split("\n");
  const out = [];
  let list = [];
  const flush = () => {
    if (list.length) {
      out.push(<ul key={`ul-${out.length}`}>{list}</ul>);
      list = [];
    }
  };
  lines.forEach((raw, i) => {
    const line = raw.trimEnd();
    if (/^#\s/.test(line)) { flush(); out.push(<h2 key={i}>{bold(line.slice(2))}</h2>); }
    else if (/^##\s/.test(line)) { flush(); out.push(<h3 key={i}>{bold(line.slice(3))}</h3>); }
    else if (/^###\s/.test(line)) { flush(); out.push(<h4 key={i}>{bold(line.slice(4))}</h4>); }
    else if (/^[-*]\s/.test(line)) { list.push(<li key={i}>{bold(line.slice(2))}</li>); }
    else if (line === "") { flush(); }
    else { flush(); out.push(<p key={i}>{bold(line)}</p>); }
  });
  flush();
  return <div className="cv-doc">{out}</div>;
}

export default function AnalyzeScreen({ t, lang, cvText, setCvText, jobText, setJobText, result, setResult }) {
  const [busy, setBusy] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [improvedCv, setImprovedCv] = useState("");
  const [improving, setImproving] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileRef = useRef();
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function onPdf(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setExtracting(true);
    try {
      const { text } = await api.extractCv(file);
      setCvText(text);
    } catch {
      setError(t.error);
    } finally {
      setExtracting(false);
      e.target.value = "";
    }
  }

  function loadSample() {
    const s = SAMPLES[lang] || SAMPLES.en;
    setCvText(s.cv);
    setJobText(s.job);
    setResult(null);
    setImprovedCv("");
    setError("");
  }

  function resetAll() {
  setConfirmOpen(true);
}

function doReset() {
  setConfirmOpen(false);
  setCvText("");
  setJobText("");
  setResult(null);
  setImprovedCv("");
  setError("");
  setCopied(false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}



  async function run() {
    if (!cvText.trim() || !jobText.trim()) return setError(t.needBoth);
    setError("");
    setBusy(true);
    setResult(null);
    setImprovedCv("");
    try {
      setResult(await api.analyze({ cvText, jobDescription: jobText, language: lang }));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  }

  async function runImprove() {
    setError("");
    setImproving(true);
    try {
      const { improvedCv: md } = await api.improveCv({
        cvText, jobDescription: jobText, analysis: result, language: lang,
      });
      setImprovedCv(md);
    } catch {
      setError(t.error);
    } finally {
      setImproving(false);
    }
  }

  function downloadCv() {
    const blob = new Blob([improvedCv], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tawzeef-improved-cv.md";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  async function copyCv() {
    try {
      await navigator.clipboard.writeText(improvedCv);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard unavailable */ }
  }

  const stepDone = [cvText.trim().length > 50, jobText.trim().length > 50, !!result];

  return (
    <div>
      <div className="steps no-print">
        {[t.step1, t.step2, t.step3].map((label, i) => (
          <span key={i} style={{ display: "contents" }}>
            {i > 0 && <span className="step-line" />}
            <span className={`step ${stepDone[i] ? "done" : ""}`}>
              <span className="n">{stepDone[i] ? "✓" : i + 1}</span> {label}
            </span>
          </span>
        ))}
      </div>

      <div className="quick-row no-print">
        <button className="btn btn-ghost btn-sm" onClick={loadSample} disabled={busy || improving}>
          ⚡ {t.tryExample}
        </button>
        {(cvText || jobText || result) && (
          <button className="btn btn-ghost btn-sm danger" onClick={resetAll} disabled={busy || improving}>
            ↺ {t.clearAll}
          </button>
        )}
      </div>

      <div className="card no-print">
        <div className="card-title">
          <span className="ico">📄</span>
          <label className="field-label">{t.cvLabel}</label>
        </div>
        <p className="hint">{t.cvHint}</p>
        <input type="file" accept="application/pdf" hidden ref={fileRef} onChange={onPdf} />
        <button className="btn btn-ghost" onClick={() => fileRef.current.click()} disabled={extracting}>
          {extracting ? t.extracting : `⬆ ${t.uploadPdf}`}
        </button>
        <div style={{ height: 12 }} />
        <textarea value={cvText} onChange={(e) => setCvText(e.target.value)} placeholder={t.cvPlaceholder} />
        {cvText && <div className="char-note">{cvText.length.toLocaleString()} {t.chars}</div>}
      </div>

      <div className="card no-print">
        <div className="card-title">
          <span className="ico">💼</span>
          <label className="field-label">{t.jobLabel}</label>
        </div>
        <p className="hint">{t.jobHint}</p>
        <textarea value={jobText} onChange={(e) => setJobText(e.target.value)} placeholder={t.jobPlaceholder} />
        {jobText && <div className="char-note">{jobText.length.toLocaleString()} {t.chars}</div>}
      </div>

      <button className="btn btn-primary no-print" onClick={run} disabled={busy}>
        {busy ? t.analyzing : t.analyze}
      </button>
      {busy && <p className="loading"><span className="spinner" /> {t.analyzing}</p>}
      {error && <p className="error">{error}</p>}

      {result && (
        <div style={{ marginTop: 18 }} className="report">
          <div className="report-head">
            <ScoreGauge value={result.matchScore} label={t.matchScore} dark />
            <div>
              <div className="score-label">{t.matchScore}</div>
              <p className="summary">{result.summary}</p>
            </div>
          </div>

          <div className="stat-grid">
            <div className="stat"><div className="num">{result.strengths?.length ?? 0}</div><div className="lbl">{t.statStrengths}</div></div>
            <div className="stat"><div className="num">{result.gaps?.length ?? 0}</div><div className="lbl">{t.statGaps}</div></div>
            <div className="stat"><div className="num">{result.missingKeywords?.length ?? 0}</div><div className="lbl">{t.statKeywords}</div></div>
          </div>

          <div className="two-col">
            <div className="card">
              <h3 className="section">{t.strengths}</h3>
              <ul className="plain">{result.strengths?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="card">
              <h3 className="section">{t.gaps}</h3>
              <ul className="plain gaps">{result.gaps?.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>

          <div className="card">
            <h3 className="section">{t.missingKeywords}</h3>
            <div className="chips">{result.missingKeywords?.map((k, i) => <span className="chip" key={i}>{k}</span>)}</div>
          </div>

          <div className="card">
            <h3 className="section">{t.rewrites}</h3>
            {result.rewrittenBullets?.map((b, i) => (
              <div className="rewrite" key={i}>
                <div className="tag">{t.original}</div>
                <p className="orig">{b.original}</p>
                <div className="tag good">{t.improved}</div>
                <p className="better">{b.improved}</p>
                <div className="why">{b.why}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 className="section">{t.roadmap}</h3>
            {result.roadmap?.map((r, i) => (
              <div className="road-item" key={i}>
                <span className="tf">{r.timeframe}</span>
                <span className="body"><b>{r.skill}</b> — {r.action}</span>
              </div>
            ))}
          </div>

          {!improvedCv && (
            <div className="card improve-card no-print">
              <h3 className="section">{t.improveTitle}</h3>
              <p className="hint">{t.improveHint}</p>
              <button className="btn btn-primary" onClick={runImprove} disabled={improving}>
                {improving ? t.improving : t.improveCta}
              </button>
              {improving && <p className="loading"><span className="spinner" /> {t.improving}</p>}
            </div>
          )}

          {improvedCv && (
            <div className="card improved-cv">
              <div className="improved-head no-print">
                <div>
                  <h3 className="section">{t.improvedTitle}</h3>
                  <p className="hint">{t.improvedNote}</p>
                </div>
                <div className="btn-row">
                  <button className="btn btn-ghost btn-sm" onClick={downloadCv}>⬇ {t.downloadMd}</button>
                  <button className="btn btn-ghost btn-sm" onClick={copyCv}>{copied ? t.copied : `⧉ ${t.copyCv}`}</button>
                </div>
              </div>
              <MarkdownCv md={improvedCv} />
            </div>
          )}

          <div className="btn-row end no-print" style={{ marginTop: 14 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>🖨 {t.savePdf}</button>
            <button className="btn btn-ghost btn-sm danger" onClick={resetAll}>↺ {t.clearAll}</button>
          </div>
        </div>
      )}

                <ConfirmDialog
            open={confirmOpen}
            title={t.clearTitle}
            message={t.clearConfirm}
            confirmLabel={t.clearYes}
            cancelLabel={t.clearNo}
            onConfirm={doReset}
            onCancel={() => setConfirmOpen(false)}
          />
    </div>
  );
}
