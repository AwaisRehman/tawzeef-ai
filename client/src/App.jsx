import { useState } from "react";
import { STRINGS, applyDir } from "./i18n";
import Landing from "./components/Landing";
import Logo from "./components/Logo";
import AnalyzeScreen from "./components/AnalyzeScreen";
import InterviewScreen from "./components/InterviewScreen";

export default function App() {
  const [lang, setLang] = useState("en");
  const [view, setView] = useState("landing"); // landing | app
  const [tab, setTab] = useState("analyze");
  const [cvText, setCvText] = useState("");
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState(null);
  const t = STRINGS[lang];

  function toggleLang() {
    const next = lang === "en" ? "ar" : "en";
    setLang(next);
    applyDir(next);
  }

  return (
    <>
      <header className={`header ${view === "landing" ? "sticky" : ""}`}>
        <div
          className="brand"
          role="button"
          style={{ cursor: "pointer" }}
          onClick={() => setView("landing")}
        >
          <Logo size={40} />
          <div className="brand-text">
            <h1>{t.appName} <span className="alt-script">{t.appNameAlt}</span></h1>
            <small>{t.brandSub}</small>
          </div>
        </div>
        <div className="header-actions">
          {view === "landing" && (
            <button className="btn btn-primary btn-sm nav-cta" onClick={() => setView("app")}>
              {t.navStart}
            </button>
          )}
          <button className="lang-toggle" onClick={toggleLang}>
            {lang === "en" ? "العربية" : "English"}
          </button>
        </div>
      </header>

      {view === "landing" ? (
        <Landing t={t} onStart={() => setView("app")} />
      ) : (
        <>
          <nav className="tabs">
            <button className={tab === "analyze" ? "active" : ""} onClick={() => setTab("analyze")}>
              <span className="ico">📄</span>{t.tabAnalyze}
            </button>
            <button className={tab === "interview" ? "active" : ""} onClick={() => setTab("interview")}>
              <span className="ico">🎙</span>{t.tabInterview}
            </button>
          </nav>
          {tab === "analyze" ? (
            <AnalyzeScreen
              t={t} lang={lang}
              cvText={cvText} setCvText={setCvText}
              jobText={jobText} setJobText={setJobText}
              result={result} setResult={setResult}
            />
          ) : (
            <InterviewScreen t={t} lang={lang} cvText={cvText} jobText={jobText} />
          )}
        </>
      )}
    </>
  );
}
