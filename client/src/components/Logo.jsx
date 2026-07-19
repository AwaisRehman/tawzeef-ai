/** Tawzeef mark: the letter ت drawn as a score gauge with gold progress. */
export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="tw-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0d4527" />
          <stop offset="1" stopColor="#178a4c" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#tw-bg)" />
      <path d="M 14 30 C 14 47, 50 47, 50 30" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
      <path d="M 38.5 41.2 C 45 39.2, 50 35.5, 50 30" fill="none" stroke="#c9a227" strokeWidth="6" strokeLinecap="round" />
      <circle cx="26.5" cy="19" r="3.6" fill="#ffffff" />
      <circle cx="37.5" cy="19" r="3.6" fill="#c9a227" />
    </svg>
  );
}
