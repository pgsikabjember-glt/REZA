import React from 'react';

export function ThiefAvatarBadge({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#1e293b" stroke="#f8fafc" strokeWidth="3" />
      {/* Striped collar */}
      <path d="M16 55 C20 45, 44 45, 48 55" fill="#f8fafc" />
      <path d="M19 51 H45" stroke="#0f172a" strokeWidth="4" />
      {/* Face */}
      <circle cx="32" cy="31" r="15" fill="#f6c29b" />
      {/* Domino eye mask */}
      <rect x="17" y="24" width="30" height="10" rx="5" fill="#09090b" />
      <circle cx="26" cy="29" r="3" fill="#ffffff" />
      <circle cx="26.5" cy="29" r="1.5" fill="#09090b" />
      <circle cx="38" cy="29" r="3" fill="#ffffff" />
      <circle cx="38.5" cy="29" r="1.5" fill="#09090b" />
      {/* Knit beanie */}
      <path d="M16 24 C16 12, 48 12, 48 24 Z" fill="#18181b" />
      <rect x="15" y="20" width="34" height="5" rx="2.5" fill="#27272a" />
      {/* Grin */}
      <path d="M27 39 Q32 42 37 39" fill="none" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function PoliceAvatarBadge({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="#1e3a8a" stroke="#f8fafc" strokeWidth="3" />
      {/* Uniform collar */}
      <path d="M16 55 C20 45, 44 45, 48 55" fill="#2563eb" />
      {/* Face */}
      <circle cx="32" cy="33" r="14" fill="#f4bfa0" />
      {/* Eyes & brows */}
      <circle cx="26.5" cy="31" r="2.6" fill="#0f172a" />
      <circle cx="37.5" cy="31" r="2.6" fill="#0f172a" />
      <path d="M23 26.5 L29 28" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M41 26.5 L35 28" stroke="#0f172a" strokeWidth="2.2" strokeLinecap="round" />
      {/* Police Cap */}
      <path d="M14 23 L50 23 L45 12 L19 12 Z" fill="#1d4ed8" stroke="#0f172a" strokeWidth="1.5" />
      <rect x="17" y="21" width="30" height="4" fill="#0f172a" />
      <path d="M18 24 Q32 29 46 24" fill="#09090b" />
      <circle cx="32" cy="17" r="3.2" fill="#facc15" />
    </svg>
  );
}

export function SoccerBallIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="#f8fafc" stroke="#0f172a" strokeWidth="3.5" />
      <polygon points="32,19 43,27 39,40 25,40 21,27" fill="#111827" />
      <path d="M32 19 V5 M43 27 L56 21 M39 40 L48 53 M25 40 L16 53 M21 27 L8 21" stroke="#111827" strokeWidth="3" strokeLinecap="round" />
      <polygon points="32,4 25,9 39,9" fill="#111827" />
      <polygon points="58,22 52,15 55,29" fill="#111827" />
      <polygon points="6,22 12,15 9,29" fill="#111827" />
      <polygon points="48,55 41,50 53,48" fill="#111827" />
      <polygon points="16,55 23,50 11,48" fill="#111827" />
    </svg>
  );
}

export function TrophyGoldIcon({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Handles */}
      <path d="M18 16 H10 C8 25, 13 31, 20 31" fill="none" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M46 16 H54 C56 25, 51 31, 44 31" fill="none" stroke="#d97706" strokeWidth="4.5" strokeLinecap="round" />
      {/* Cup */}
      <path d="M18 11 H46 V24 C46 34, 39 41, 32 41 C25 41, 18 34, 18 24 Z" fill="#facc15" stroke="#92400e" strokeWidth="2.5" />
      {/* Shine */}
      <path d="M23 15 V24 C23 29, 25 32, 27 34" fill="none" stroke="#fef9c3" strokeWidth="3" strokeLinecap="round" />
      {/* Stem & Base */}
      <rect x="28.5" y="41" width="7" height="10" fill="#eab308" stroke="#92400e" strokeWidth="2" />
      <rect x="20" y="51" width="24" height="7" rx="2" fill="#78350f" stroke="#451a03" strokeWidth="2" />
    </svg>
  );
}

export function CheckeredFlagIcon({ className = 'w-20 h-20', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <rect x="10" y="10" width="5" height="62" rx="2.5" fill="#334155" />
      <g transform="rotate(-12 15 16)">
        <rect x="15" y="12" width="48" height="32" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="2.5" />
        {/* Checkerboard pattern */}
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4, 5].map((col) =>
            (row + col) % 2 === 0 ? (
              <rect
                key={`${row}-${col}`}
                x={15 + col * 8}
                y={12 + row * 8}
                width="8"
                height="8"
                fill="#0f172a"
              />
            ) : null
          )
        )}
      </g>
    </svg>
  );
}
