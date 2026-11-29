import { useState } from 'react';
import { BookOpen, Clock, Gauge, Home, RotateCcw, Star, X } from 'lucide-react';
import { GameResultStats } from '../types/game';
import { CheckeredFlagIcon, SoccerBallIcon, TrophyGoldIcon } from './StoryboardIcons';

interface ResultScreenProps {
  stats: GameResultStats;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

const CONFETTI_COLORS = ['#facc15', '#38bdf8', '#ef4444', '#4ade80', '#a855f7'];

export function ResultScreen({ stats, onPlayAgain, onMainMenu }: ResultScreenProps) {
  const [showReview, setShowReview] = useState(false);

  return (
    <div className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center px-4 py-6 select-none bg-gradient-to-b from-sky-400 via-sky-300 to-emerald-500">
      {/* Illustrated Stadium Backdrop matching Storyboard Panel 4 */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="resSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="70%" stopColor="#bae6fd" />
            <stop offset="100%" stopColor="#e0f2fe" />
          </linearGradient>
        </defs>
        <rect width="1440" height="580" fill="url(#resSky)" />
        <path d="M0 390 Q720 290 1440 390 L1440 560 L0 560 Z" fill="#1e3a8a" />
        <path d="M0 430 Q720 340 1440 430 L1440 560 L0 560 Z" fill="#2563eb" opacity="0.65" />
        <rect x="0" y="530" width="1440" height="370" fill="#22c55e" />
        <line x1="0" y1="548" x2="1440" y2="548" stroke="#ffffff" strokeWidth="6" opacity="0.7" />
        <ellipse cx="720" cy="720" rx="220" ry="74" fill="none" stroke="#ffffff" strokeWidth="6" opacity="0.6" />
      </svg>

      {/* Festive Confetti on Victory */}
      {stats.won && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, idx) => (
            <span
              key={idx}
              className="confetti-piece absolute top-0 w-3 h-4 rounded-xs"
              style={{
                left: `${(idx * 4.2) % 98}%`,
                backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                animationDuration: `${3.2 + (idx % 5) * 0.6}s`,
                animationDelay: `${-(idx % 6) * 0.5}s`,
              }}
            />
          ))}
        </div>
      )}

      <main className="relative z-10 w-full max-w-xl flex flex-col items-center">
        {/* Checkered Flags + Golden Trophy + Red Ribbon Banner matching Panel 4 */}
        <div className="relative flex flex-col items-center w-full">
          <div className="flex items-end justify-center gap-2 -mb-3">
            <CheckeredFlagIcon className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md" />
            <div className="relative flex items-center justify-center">
              {/* Laurel wreath accent */}
              <div className="absolute -inset-2 rounded-full border-4 border-dashed border-lime-400/80 opacity-80" />
              <TrophyGoldIcon className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-lg" />
            </div>
            <CheckeredFlagIcon className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-md" flip />
          </div>

          <div
            className={`relative z-10 rounded-2xl border-4 border-white px-10 py-2.5 shadow-[0_6px_0_rgba(0,0,0,0.35),0_12px_20px_rgba(0,0,0,0.3)] ${
              stats.won
                ? 'bg-gradient-to-b from-rose-500 to-red-700'
                : 'bg-gradient-to-b from-slate-700 to-slate-900'
            }`}
          >
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-wide text-amber-300 text-stroke-dark uppercase">
              {stats.won ? 'KAMU MENANG!' : 'TERTANGKAP POLISI!'}
            </h1>
          </div>
        </div>

        {/* Parchment Stats Card matching Storyboard Panel 4 */}
        <div className="parchment-panel rounded-3xl w-full mt-3 px-6 sm:px-9 py-5">
          <div className="space-y-3 text-slate-900">
            <div className="flex items-center justify-between border-b border-amber-900/15 pb-2">
              <div className="flex items-center gap-3">
                <Star className="w-7 h-7 text-amber-600 fill-yellow-400" />
                <span className="font-display text-lg sm:text-xl font-bold">Skor Akhir</span>
              </div>
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-amber-950">
                : {stats.score.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-amber-900/15 pb-2">
              <div className="flex items-center gap-3">
                <Clock className="w-7 h-7 text-blue-600" />
                <span className="font-display text-lg sm:text-xl font-bold">Waktu</span>
              </div>
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-amber-950">
                : {stats.timeFormatted}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-3">
                <Gauge className="w-7 h-7 text-orange-600" />
                <span className="font-display text-lg sm:text-xl font-bold">Kecepatan Maks</span>
              </div>
              <span className="font-mono-num text-xl sm:text-2xl font-bold text-amber-950">
                : {stats.maxSpeedKmh} km/jam
              </span>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-amber-900/15 flex items-center justify-between text-xs font-bold text-amber-900">
            <span>
              Benar: {stats.correctCount} · Salah: {stats.wrongCount} · Kotak [?]: {stats.boxesCollected}
            </span>
            {stats.history.length > 0 && (
              <button
                type="button"
                onClick={() => setShowReview(true)}
                className="inline-flex items-center gap-1 text-blue-700 hover:text-blue-900 underline cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Pembahasan Soal
              </button>
            )}
          </div>
        </div>

        {/* Golden Feedback Banner with Soccer Ball Icon */}
        <div className="mt-3.5 w-full rounded-2xl bg-gradient-to-b from-yellow-300 to-amber-400 border-3 border-amber-900 px-5 py-3 shadow-[0_5px_0_#78350f] flex items-center gap-4">
          <SoccerBallIcon className="w-12 h-12 shrink-0 drop-shadow-sm" />
          <p className="font-display text-sm sm:text-base font-bold text-amber-950 leading-snug">
            {stats.won
              ? 'Hebat! Kamu berhasil menghindari kejaran polisi dan menunjukkan pengetahuan tentang sepak bola!'
              : 'Hampir berhasil! Pelajari kembali materi sepak bola dan jawab lebih cepat untuk menghindari polisi!'}
          </p>
        </div>

        {/* Action Buttons matching Storyboard Panel 4: Main Lagi (Blue) & Menu Utama (Purple) */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 w-full">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-sky-400 via-blue-500 to-blue-600 border-4 border-white px-7 py-3.5 font-display text-xl sm:text-2xl font-bold text-white shadow-[0_6px_0_#1e3a8a,0_12px_20px_rgba(0,0,0,0.3)] hover:brightness-105 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-6 h-6" />
            Main Lagi
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-b from-fuchsia-400 via-purple-600 to-purple-700 border-4 border-white px-7 py-3.5 font-display text-xl sm:text-2xl font-bold text-white shadow-[0_6px_0_#581c87,0_12px_20px_rgba(0,0,0,0.3)] hover:brightness-105 active:translate-y-0.5 transition-all cursor-pointer"
          >
            <Home className="w-6 h-6" />
            Menu Utama
          </button>
        </div>
      </main>

      {/* Optional Answer Review Modal */}
      {showReview && (
        <div className="fixed inset-0 z-40 bg-slate-950/70 flex items-center justify-center p-4">
          <div className="parchment-panel rounded-3xl max-w-xl w-full max-h-[82vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-amber-900/20">
              <h2 className="font-display text-2xl font-bold text-amber-950">Pembahasan Soal Sepak Bola</h2>
              <button
                type="button"
                onClick={() => setShowReview(false)}
                aria-label="Tutup pembahasan"
                className="w-9 h-9 rounded-full bg-amber-900/15 hover:bg-amber-900/25 flex items-center justify-center text-amber-950 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-5 space-y-3">
              {stats.history.map((item, i) => (
                <div
                  key={i}
                  className={`rounded-xl border-2 p-3.5 ${
                    item.isCorrect
                      ? 'bg-emerald-50 border-emerald-400'
                      : 'bg-rose-50 border-rose-400'
                  }`}
                >
                  <p className="font-bold text-sm text-slate-900">
                    {i + 1}. {item.question}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-700">
                    Jawabanmu: <span className="font-bold">{item.selectedOption}</span> · Kunci:{' '}
                    <span className="font-bold text-emerald-800">{item.correctOption}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{item.explanation}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
