import ScoreGauge from "./ScoreGauge";

export default function Landing({ t, onStart }) {
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="landing">
      {/* ---------- Hero: text + floating product cards ---------- */}
      <section className="lhero">
        <div className="lhero-text">
          <div className="kicker">{t.heroKicker}</div>
          <h2>
            {t.heroTitleA}
            <br />
            <span className="hl">{t.heroTitleB}</span>
          </h2>
          <p>{t.heroBody}</p>
          <div className="lhero-actions">
            <button className="btn btn-primary" onClick={onStart}>{t.heroCta}</button>
            <button className="btn btn-ghost" onClick={() => scrollTo("how")}>{t.heroCta2}</button>
          </div>
          <div className="lstats">
            <div className="lstat"><span className="n">{t.stat1n}</span><span className="l">{t.stat1l}</span></div>
            <div className="lstat"><span className="n">{t.stat2n}</span><span className="l">{t.stat2l}</span></div>
            <div className="lstat"><span className="n">{t.stat3n}</span><span className="l">{t.stat3l}</span></div>
          </div>
        </div>

        <div className="lhero-cards" aria-hidden="true">
          <div className="float-card fc-score">
            <div className="fc-label">{t.mockScoreLabel}</div>
            <div className="fc-score-row">
              <ScoreGauge value={78} label={t.mockScoreLabel} />
              <div className="fc-lines">
                <div className="fc-line ok">✓ {t.mockStrength}</div>
                <div className="fc-line warn">△ {t.mockGap}</div>
              </div>
            </div>
          </div>
          <div className="float-card fc-kw">
            <div className="fc-label">{t.mockKwLabel}</div>
            <div className="chips">
              <span className="chip">{t.mockKw1}</span>
              <span className="chip">{t.mockKw2}</span>
              <span className="chip">{t.mockKw3}</span>
            </div>
          </div>
          <div className="float-card fc-iv">
            <div className="fc-label">{t.mockIvLabel}</div>
            <div className="fc-q">{t.mockIvQ}</div>
            <div className="fc-iv-foot">
              <span className="fc-iv-score">8/10</span>
              <span className="fc-line ok">✓ {t.mockIvFb}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Roles marquee ---------- */}
      <section className="marquee-wrap">
        <div className="marquee-label">{t.marqueeLabel}</div>
        <div className="marquee">
          <div className="marquee-track">
            {[...t.roles, ...t.roles].map((r, i) => (
              <span className="role-pill" key={i}><i className="dot" />{r}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="lsection">
        <h3 className="ltitle">{t.featTitle}</h3>
        <p className="lsub">{t.featSub}</p>
        <div className="feat-grid">
          <div className="feat-card">
            <div className="feat-ico">🎯</div>
            <h4>{t.feat1t}</h4>
            <p>{t.feat1b}</p>
          </div>
          <div className="feat-card">
            <div className="feat-ico">🎙</div>
            <h4>{t.feat2t}</h4>
            <p>{t.feat2b}</p>
          </div>
          <div className="feat-card">
            <div className="feat-ico">🗺</div>
            <h4>{t.feat3t}</h4>
            <p>{t.feat3b}</p>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how" className="lsection">
        <h3 className="ltitle">{t.howTitle}</h3>
        <div className="how-grid">
          {[
            { n: "1", t: t.how1t, b: t.how1b },
            { n: "2", t: t.how2t, b: t.how2b },
            { n: "3", t: t.how3t, b: t.how3b },
          ].map((s) => (
            <div className="how-card" key={s.n}>
              <div className="how-n">{s.n}</div>
              <h4>{s.t}</h4>
              <p>{s.b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- CTA band ---------- */}
      <section className="cta-band">
        <h3>{t.ctaTitle}</h3>
        <button className="btn btn-gold" onClick={onStart}>{t.ctaBtn}</button>
      </section>

      <footer className="lfoot">{t.footNote}</footer>
    </div>
  );
}
