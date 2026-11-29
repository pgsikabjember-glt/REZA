import { Home, Star, Volume2, VolumeX } from 'lucide-react';
import { DifficultyLevel } from '../types/game';
import { SoccerBallIcon, TrophyGoldIcon } from './StoryboardIcons';

interface DashboardScreenProps {
  onSelectLevel: (level: DifficultyLevel) => void;
  onGoHome: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const LEVELS: {
  id: DifficultyLevel;
  title: string;
  subtitle: string;
  stars: number;
  gradient: string;
  shadowColor: string;
  badgeText: string;
}[] = [
  {
    id: 'mudah',
    title: 'Mudah',
    subtitle: 'Pertanyaan Dasar',
    stars: 1,
    gradient: 'from-lime-400 via-green-500 to-emerald-600',
    shadowColor: '#15803d',
    badgeText: 'Kecepatan Polisi Normal · 10 Soal',
  },
  {
    id: 'sedang',
    title: 'Sedang',
    subtitle: 'Pertanyaan Menengah',
    stars: 2,
    gradient: 'from-amber-300 via-orange-500 to-orange-600',
    shadowColor: '#c2410c',
    badgeText: 'Kecepatan Polisi Cepat · 10 Soal',
  },
  {
    id: 'sulit',
    title: 'Sulit',
    subtitle: 'Pertanyaan Tantangan',
    stars: 3,
    gradient: 'from-rose-400 via-red-500 to-red-700',
    shadowColor: '#991b1b',
    badgeText: 'Kecepatan Polisi Maksimal · 10 Soal',
  },
];

export function DashboardScreen({
  onSelectLevel,
  onGoHome,
  soundEnabled,
  onToggleSound,
}: DashboardScreenProps) {
  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col justify-between select-none bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-500">
      {/* Illustrated Stadium Backdrop matching Storyboard Panel 2 */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="65%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
          <linearGradient id="pitchGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="100%" stopColor="#15803d" />
          </linearGradient>
        </defs>

        <rect width="1440" height="580" fill="url(#skyGrad)" />

        {/* Fluffy clouds */}
        <g fill="#ffffff" opacity="0.88">
          <ellipse cx="220" cy="140" rx="110" ry="38" />
          <ellipse cx="280" cy="125" rx="75" ry="42" />
          <ellipse cx="1180" cy="150" rx="125" ry="42" />
          <ellipse cx="1110" cy="135" rx="80" ry="44" />
        </g>

        {/* Stadium Floodlight Towers */}
        <g fill="#475569" stroke="#1e293b" strokeWidth="4">
          <rect x="260" y="130" width="14" height="220" />
          <rect x="225" y="95" width="84" height="46" rx="6" fill="#334155" />
          <rect x="1166" y="130" width="14" height="220" />
          <rect x="1131" y="95" width="84" height="46" rx="6" fill="#334155" />
        </g>
        <g fill="#fef9c3">
          <circle cx="245" cy="112" r="7" />
          <circle cx="267" cy="112" r="7" />
          <circle cx="289" cy="112" r="7" />
          <circle cx="1151" cy="112" r="7" />
          <circle cx="1173" cy="112" r="7" />
          <circle cx="1195" cy="112" r="7" />
        </g>

        {/* Stadium Grandstand Bowl */}
        <path d="M0 360 Q720 260 1440 360 L1440 540 L0 540 Z" fill="#1e3a8a" />
        <path d="M0 390 Q720 295 1440 390 L1440 540 L0 540 Z" fill="#2563eb" opacity="0.7" />
        <path d="M0 445 Q720 365 1440 445 L1440 540 L0 540 Z" fill="#0f172a" opacity="0.45" />

        {/* Soccer Pitch Lawn */}
        <rect x="0" y="510" width="1440" height="390" fill="url(#pitchGrad)" />
        {/* Alternating Mowed Grass Stripes */}
        <polygon points="0,510 1440,510 1440,900 0,900" fill="#16a34a" opacity="0.25" />
        <polygon points="240,510 480,510 380,900 80,900" fill="#4ade80" opacity="0.22" />
        <polygon points="720,510 960,510 1060,900 720,900" fill="#4ade80" opacity="0.22" />
        <polygon points="1200,510 1440,510 1440,900 1320,900" fill="#4ade80" opacity="0.22" />

        {/* White Pitch Markings */}
        <line x1="720" y1="510" x2="720" y2="900" stroke="#ffffff" strokeWidth="6" opacity="0.65" />
        <ellipse cx="720" cy="710" rx="200" ry="70" fill="none" stroke="#ffffff" strokeWidth="6" opacity="0.65" />
        <line x1="0" y1="530" x2="1440" y2="530" stroke="#ffffff" strokeWidth="6" opacity="0.75" />
      </svg>

      {/* Top Bar: Home Button | Wooden Banner "Pilih Level:" | Sound Button */}
      <header className="relative z-10 flex items-center justify-between px-6 sm:px-10 pt-6">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Kembali ke Halaman Judul"
          className="w-14 h-14 rounded-full bg-gradient-to-b from-sky-400 to-blue-600 border-4 border-white shadow-[0_5px_0_#1e3a8a,0_10px_18px_rgba(0,0,0,0.3)] flex items-center justify-center text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
        >
          <Home className="w-7 h-7" />
        </button>

        <div className="wood-banner rounded-2xl px-8 sm:px-14 py-3 text-center">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-amber-50 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)] tracking-wide">
            Pilih Level:
          </h1>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
          className="w-14 h-14 rounded-full bg-gradient-to-b from-sky-400 to-blue-600 border-4 border-white shadow-[0_5px_0_#1e3a8a,0_10px_18px_rgba(0,0,0,0.3)] flex items-center justify-center text-white hover:brightness-110 active:translate-y-0.5 transition-all cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-7 h-7" /> : <VolumeX className="w-7 h-7" />}
        </button>
      </header>

      {/* 3 Glossy Level Selection Cards matching Storyboard Panel 2 */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-9 w-full max-w-4xl">
          {LEVELS.map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => onSelectLevel(lvl.id)}
              style={{
                boxShadow: `0 8px 0 ${lvl.shadowColor}, 0 16px 28px rgba(15, 23, 42, 0.38)`,
              }}
              className={`group relative rounded-3xl bg-gradient-to-b ${lvl.gradient} border-4 border-white px-6 py-7 flex flex-col items-center text-center hover:-translate-y-1.5 active:translate-y-1 transition-all duration-150 cursor-pointer`}
            >
              {/* Glossy top highlight */}
              <div className="pointer-events-none absolute inset-x-3 top-2 h-8 rounded-2xl bg-white/30" />

              {/* Soccer Ball + Stars Cluster */}
              <div className="relative flex flex-col items-center mb-3 mt-1">
                <SoccerBallIcon className="w-16 h-16 drop-shadow-md group-hover:scale-110 transition-transform" />
                <div className="flex items-center gap-1 -mt-2">
                  {Array.from({ length: lvl.stars }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-7 h-7 text-amber-900 fill-yellow-300 drop-shadow-[0_2px_2px_rgba(0,0,0,0.45)]"
                    />
                  ))}
                </div>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white drop-shadow-[0_3px_0_rgba(0,0,0,0.35)]">
                {lvl.title}
              </h2>
              <p className="mt-1 text-base font-bold text-white/95 drop-shadow-sm">
                {lvl.subtitle}
              </p>
              <p className="mt-3 text-xs font-semibold text-white/90 tracking-wide">
                {lvl.badgeText}
              </p>
            </button>
          ))}
        </div>
      </main>

      {/* Bottom Parchment Instruction Banner matching Storyboard Panel 2 */}
      <footer className="relative z-10 flex justify-center px-6 pb-7">
        <div className="parchment-panel rounded-2xl px-6 py-3.5 max-w-2xl flex items-center gap-4">
          <TrophyGoldIcon className="w-12 h-12 shrink-0 drop-shadow-sm" />
          <p className="font-display text-base sm:text-lg font-semibold text-amber-950 leading-snug">
            Jawab pertanyaan dengan benar agar pencuri semakin cepat, dan waspadai polisi yang juga bisa mengejar dari kotak tanda tanya!
          </p>
        </div>
      </footer>
    </div>
  );
}
