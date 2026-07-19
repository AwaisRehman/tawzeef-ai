export default function ScoreGauge({ value, label, dark = false }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const color = dark
    ? "#c9a227"
    : pct >= 70 ? "#14683a" : pct >= 45 ? "#c9a227" : "#b3422e";
  const track = dark ? "rgba(255,255,255,0.18)" : "#e2e6e0";
  const sub = dark ? "#cfe0d6" : "#5c6b61";
  return (
    <svg className="gauge" width="126" height="126" viewBox="0 0 130 130" role="img" aria-label={`${label}: ${pct}`}>
      <circle cx="65" cy="65" r={r} fill="none" stroke={track} strokeWidth="10" />
      <circle
        cx="65" cy="65" r={r} fill="none"
        stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct / 100)}
        transform="rotate(-90 65 65)"
        style={{ transition: "stroke-dashoffset 0.9s ease" }}
      />
      <text x="65" y="63" textAnchor="middle" fontSize="27" fill={dark ? "#fff" : color} fontFamily="IBM Plex Mono, monospace">{pct}</text>
      <text x="65" y="83" textAnchor="middle" fontSize="10" fill={sub} fontFamily="IBM Plex Mono, monospace">/ 100</text>
    </svg>
  );
}
