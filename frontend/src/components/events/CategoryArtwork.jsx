const CATEGORY_THEMES = {
  conference: {
    bg: 'bg-[#EEF1F6]',
    stroke: '#2A3F5F',
    motif: 'grid',
  },
  workshop: {
    bg: 'bg-[#F5EFE8]',
    stroke: '#9B4D36',
    motif: 'layers',
  },
  concert: {
    bg: 'bg-[#F3ECEA]',
    stroke: '#C6573A',
    motif: 'waves',
  },
  meetup: {
    bg: 'bg-[#EDF2EE]',
    stroke: '#2F5A47',
    motif: 'nodes',
  },
  theatre: {
    bg: 'bg-[#F4EEF2]',
    stroke: '#6A3F5B',
    motif: 'arch',
  },
  sports: {
    bg: 'bg-[#ECF2F5]',
    stroke: '#234F6D',
    motif: 'track',
  },
  default: {
    bg: 'bg-surface-muted',
    stroke: '#2A3F5F',
    motif: 'ticket',
  },
};

function renderMotif(motif, stroke) {
  switch (motif) {
    case 'waves':
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <path
            d="M10 38C25 18 45 18 60 38C75 58 95 58 110 38"
            stroke={stroke}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M10 24C25 8 45 8 60 24C75 40 95 40 110 24"
            stroke={stroke}
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'layers':
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <rect x="26" y="12" width="48" height="28" rx="4" stroke={stroke} strokeWidth="1.75" />
          <rect
            x="46"
            y="22"
            width="48"
            height="28"
            rx="4"
            stroke={stroke}
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'nodes':
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <circle cx="34" cy="30" r="8" stroke={stroke} strokeWidth="1.75" />
          <circle cx="62" cy="18" r="6" stroke={stroke} strokeOpacity="0.55" strokeWidth="1.5" />
          <circle cx="86" cy="36" r="9" stroke={stroke} strokeWidth="1.75" />
          <path d="M41 26L56 20M68 22L78 31" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      );
    case 'arch':
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <path d="M32 48V28a28 28 0 0 1 56 0v20" stroke={stroke} strokeWidth="1.75" />
          <path d="M44 48V30a16 16 0 0 1 32 0v18" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      );
    case 'track':
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <rect x="22" y="15" width="76" height="30" rx="15" stroke={stroke} strokeWidth="1.75" />
          <rect
            x="32"
            y="22"
            width="56"
            height="16"
            rx="8"
            stroke={stroke}
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
        </svg>
      );
    case 'grid':
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <rect x="28" y="12" width="18" height="18" rx="3" stroke={stroke} strokeWidth="1.75" />
          <rect x="52" y="12" width="18" height="18" rx="3" stroke={stroke} strokeOpacity="0.5" strokeWidth="1.5" />
          <rect x="76" y="12" width="18" height="18" rx="3" stroke={stroke} strokeWidth="1.75" />
          <path d="M28 40h66" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg className="h-14 w-28" viewBox="0 0 120 60" fill="none">
          <rect x="26" y="14" width="68" height="32" rx="6" stroke={stroke} strokeWidth="1.75" />
          <path d="M52 14v32" stroke={stroke} strokeOpacity="0.45" strokeDasharray="3 3" strokeWidth="1.5" />
        </svg>
      );
  }
}

/**
 * Neutral geometric visual fallback keyed by event category when no image is supplied.
 */
export default function CategoryArtwork({ category = '' }) {
  const key = category.trim().toLowerCase();
  const theme = CATEGORY_THEMES[key] || CATEGORY_THEMES.default;

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-32 items-center justify-center border-b border-border ${theme.bg}`}
    >
      {renderMotif(theme.motif, theme.stroke)}
    </div>
  );
}
