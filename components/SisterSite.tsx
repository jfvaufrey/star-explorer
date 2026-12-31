export const SISTER = { name: 'Flag Explorer', url: 'https://flag-explorer.org/' }

/** Drawn, because Windows shows flag emoji as plain letters. */
function Flags() {
  return (
    <svg viewBox="0 0 120 80" className="w-28 shrink-0 sm:w-36" aria-hidden>
      <g transform="rotate(-8 34 30)"><path fill="#1f4fbf" d="M6 12h19v36H6z" /><path fill="#fff" d="M25 12h19v36H25z" /><path fill="#e0363f" d="M44 12h19v36H44z" /></g>
      <g transform="rotate(7 86 32)"><path fill="#fff" d="M58 14h54v36H58z" /><circle cx="85" cy="32" r="11" fill="#d0243c" /></g>
      <g><path fill="#169b4b" d="M32 38h56v37H32z" /><path fill="#ffd42a" d="M60 42l23 14.500-23 14.500-23-14.500z" /><circle cx="60" cy="56.500" r="8" fill="#23408f" /></g>
    </svg>
  )
}

export function SisterCard() {
  return (
    <a href={SISTER.url} className="panel group mt-8 flex flex-col items-center gap-5 p-6 text-center transition hover:border-gold sm:flex-row sm:text-left">
      <Flags />
      <span className="flex-1">
        <span className="block font-display text-2xl">Now explore the world’s flags!</span>
        <span className="mt-1 block text-white/80">Learn the flags and capitals of every country on our sister site, Flag Explorer.</span>
      </span>
      <span className="btn-gold whitespace-nowrap">Go to Flag Explorer</span>
    </a>
  )
}
