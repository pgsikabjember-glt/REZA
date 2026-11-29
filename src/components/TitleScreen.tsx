import { Play, Volume2, VolumeX } from 'lucide-react';
import { ShowcaseStage3D } from './ShowcaseStage3D';
import { SoccerBallIcon } from './StoryboardIcons';

interface TitleScreenProps {
  onStart: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function TitleScreen({ onStart, soundEnabled, onToggleSound }: TitleScreenProps) {
  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      {/* Live 3D Showcase: 3D Thief (left), 3D Police Officer (right), 3D Soccer Ball & City Street */}
      <ShowcaseStage3D />

      {/* Subtle top-to-bottom readability vignette without obscuring 3D characters */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(15, 23, 42, 0.14) 0%, rgba(15, 23, 42, 0.05) 55%, rgba(15, 23, 42, 0.35) 100%)',
        }}
      />

      {/* Top Storyboard Header Bar */}
      <header className="relative z-10 flex items-center justify-between px-6 pt-4 pb-2">
        <div className="flex items-center gap-3">
          <SoccerBallIcon className="w-10 h-10 drop-shadow-md shrink-0" />
          <div className="text-white drop-shadow-[0_2px_4px_rgba(15,23,42,0.85)]">
            <p className="font-display text-sm sm:text-base font-bold tracking-wide">
              Materi: Aktivitas Permainan Sepak Bola
            </p>
            <p className="text-xs text-sky-100 font-medium">
              Belajar sambil bermain, raih kemenangan!
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
          className="w-12 h-12 rounded-full bg-gradient-to-b from-sky-400 to-blue-600 border-3 border-white shadow-[0_4px_0_#1e3a8a,0_8px_14px_rgba(0,0,0,0.3)] flex items-center justify-center text-white hover:brightness-110 active:translate-y-0.5 transition-transform cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
        </button>
      </header>

      {/* Center Storyboard Title & CTA anchored cleanly between the 3D characters */}
      <main className="relative z-10 flex flex-col items-center justify-between h-[calc(100vh-80px)] px-4 pt-2 pb-8 pointer-events-none">
        <div className="flex flex-col items-center text-center mt-2 sm:mt-4">
          <h1 className="font-display uppercase leading-[0.95] tracking-tight drop-shadow-[0_8px_10px_rgba(15,23,42,0.65)]">
            <span className="block text-5xl sm:text-7xl md:text-8xl font-bold text-amber-300 text-stroke-heavy -rotate-2">
              PENCURI
            </span>
            <span className="block text-4xl sm:text-6xl md:text-7xl font-bold text-sky-100 text-stroke-heavy -rotate-1 mt-1">
              DIKEJAR POLISI
            </span>
          </h1>
        </div>

        <div className="flex flex-col items-center gap-4 w-full max-w-md pointer-events-auto mb-2">
          {/* Parchment Subtitle Box matching Storyboard Panel 1 */}
          <div className="parchment-panel rounded-2xl px-6 py-3.5 text-center">
            <p className="font-display text-base sm:text-lg font-semibold text-amber-950 leading-snug text-balance">
              Hindari kejaran polisi dengan menjawab pertanyaan seputar sepak bola!
            </p>
          </div>

          {/* Glowing Golden MULAI CTA Button */}
          <button
            type="button"
            onClick={onStart}
            className="group relative inline-flex items-center justify-center gap-3 px-12 py-4 rounded-full bg-gradient-to-b from-yellow-300 via-amber-400 to-amber-500 border-4 border-white shadow-[0_6px_0_#b45309,0_12px_24px_rgba(15,23,42,0.5)] hover:brightness-105 active:translate-y-1 active:shadow-[0_2px_0_#b45309] transition-all cursor-pointer"
          >
            <span className="w-9 h-9 rounded-lg bg-white border-2 border-amber-900 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <Play className="w-5 h-5 text-amber-900 fill-amber-900 ml-0.5" />
            </span>
            <span className="font-display text-3xl sm:text-4xl font-bold tracking-wider text-amber-950 drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]">
              MULAI
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
