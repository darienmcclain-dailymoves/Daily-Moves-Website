import mark from "@/assets/site/mark.png";

/** Drawn stand-in. Swap for a photo of the real journal when the cover is final. */
export function JournalCover({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 110 140" aria-hidden="true">
      <g transform="rotate(9 55 70)">
        <rect x="19" y="13" width="82" height="118" rx="6" fill="#a8987c" />
        <rect x="16" y="10" width="80" height="118" rx="4" fill="#fffdf8" />
        <rect x="12" y="8" width="80" height="118" rx="6" fill="#0b0b0c" />
        <path d="M21 8v118" stroke="#38383c" strokeWidth="2" />
        <path d="M78 8v118" stroke="#d8ccb8" strokeWidth="4" />
        <image href={mark} x="32" y="44" width="34" height="32" />
      </g>
    </svg>
  );
}
