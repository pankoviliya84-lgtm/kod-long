export function BrandHero() {
  return (
    <svg
      className="kl-hero"
      viewBox="0 0 320 120"
      role="img"
      aria-label="Спокойный фирменный элемент: солнце над мягкими волнами"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="kl-hero-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#064C48" />
          <stop offset="100%" stopColor="#0B6B64" />
        </linearGradient>
        <linearGradient id="kl-hero-sun" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2B8A6" />
          <stop offset="100%" stopColor="#D97861" />
        </linearGradient>
      </defs>
      <rect width="320" height="120" rx="20" fill="url(#kl-hero-bg)" />
      <circle cx="248" cy="42" r="22" fill="url(#kl-hero-sun)" />
      <path
        d="M0 84 C 60 68, 110 96, 170 82 S 280 66, 320 80 L 320 120 L 0 120 Z"
        fill="#F7F5EF"
        opacity="0.16"
      />
      <path
        d="M0 98 C 70 84, 130 108, 200 94 S 290 82, 320 94 L 320 120 L 0 120 Z"
        fill="#F7F5EF"
        opacity="0.22"
      />
      <path
        d="M40 62 C 44 46, 60 40, 72 44 C 70 58, 56 66, 40 62 Z"
        fill="#8FD0C9"
        opacity="0.9"
      />
      <path d="M42 62 C 52 54, 62 50, 70 46" stroke="#064C48" strokeWidth="1.6" fill="none" opacity="0.5" />
    </svg>
  );
}
