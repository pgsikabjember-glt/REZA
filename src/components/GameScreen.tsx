import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  Lightbulb,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { getQuestionsByLevel } from '../data/soccerQuestions';
import { AnsweredRecord, DifficultyLevel, GameResultStats, SoccerQuestion } from '../types/game';
import { ChaseEngineState, GameChase3D } from './GameChase3D';
import { PoliceAvatarBadge, ThiefAvatarBadge } from './StoryboardIcons';

interface GameScreenProps {
  level: DifficultyLevel;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToDashboard: () => void;
  onFinishGame: (stats: GameResultStats) => void;
}

const TOTAL_CHASE_SECONDS = 90;

const LEVEL_CONFIG: Record<
  DifficultyLevel,
  { initialPoliceSpeed: number; policeQuizAccuracy: number; scoreMultiplier: number; label: string }
> = {
  mudah: { initialPoliceSpeed: 1, policeQuizAccuracy: 0.45, scoreMultiplier: 1, label: 'Mudah' },
  sedang: { initialPoliceSpeed: 2, policeQuizAccuracy: 0.65, scoreMultiplier: 1.25, label: 'Sedang' },
  sulit: { initialPoliceSpeed: 2, policeQuizAccuracy: 0.82, scoreMultiplier: 1.5, label: 'Sulit' },
};

function formatTimeMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function GameScreen({
  level,
  soundEnabled,
  onToggleSound,
  onExitToDashboard,
  onFinishGame,
}: GameScreenProps) {
  const cfg = LEVEL_CONFIG[level];

  const [questions] = useState<SoccerQuestion[]>(() => getQuestionsByLevel(level));
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerLocked, setAnswerLocked] = useState(false);

  const [thiefSpeed, setThiefSpeed] = useState(3); // 1..5 segments
  const [policeSpeed, setPoliceSpeed] = useState(cfg.initialPoliceSpeed); // 1..5 segments
  const [timeRemaining, setTimeRemaining] = useState(TOTAL_CHASE_SECONDS);
  const [score, setScore] = useState(0);
  const [chaseGapPct, setChaseGapPct] = useState(65); // 0% caught .. 100% safe
  const [paused, setPaused] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; tone: 'good' | 'warn' | 'info' } | null>(null);

  const engineStateRef = useRef<ChaseEngineState>({
    thiefSpeedLevel: 3,
    policeSpeedLevel: cfg.initialPoliceSpeed,
    chaseGap: 6.2,
    targetLane: 0,
    paused: false,
    gameOver: false,
    boostFlashAt: 0,
    policeBoostFlashAt: 0,
  });

  const statsRef = useRef({
    score: 0,
    maxSpeedKmh: 120,
    correctCount: 0,
    wrongCount: 0,
    policeBoostCount: 0,
    boxesCollected: 0,
    elapsedSeconds: 0,
    history: [] as AnsweredRecord[],
    finished: false,
  });

  const toastTimerRef = useRef<number>(0);

  const showToast = useCallback((text: string, tone: 'good' | 'warn' | 'info') => {
    setToastMsg({ text, tone });
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2400);
  }, []);

  const triggerGameOver = useCallback(
    (won: boolean) => {
      if (statsRef.current.finished) return;
      statsRef.current.finished = true;
      engineStateRef.current.gameOver = true;

      if (won) {
        soundEngine.playVictory();
      } else {
        soundEngine.playCaught();
      }

      const finalElapsed = won ? TOTAL_CHASE_SECONDS : statsRef.current.elapsedSeconds;
      onFinishGame({
        won,
        score: Math.round(statsRef.current.score),
        timeFormatted: formatTimeMMSS(finalElapsed),
        elapsedSeconds: finalElapsed,
        maxSpeedKmh: statsRef.current.maxSpeedKmh,
        correctCount: statsRef.current.correctCount,
        wrongCount: statsRef.current.wrongCount,
        policeBoostCount: statsRef.current.policeBoostCount,
        boxesCollected: statsRef.current.boxesCollected,
        level,
        history: statsRef.current.history,
      });
    },
    [level, onFinishGame]
  );

  // Sync pause flag
  useEffect(() => {
    engineStateRef.current.paused = paused;
  }, [paused]);

  // Main 100ms chase & timer simulation tick
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (paused || statsRef.current.finished) return;

      const st = engineStateRef.current;
      statsRef.current.elapsedSeconds += 0.1;
      const newRemaining = Math.max(0, TOTAL_CHASE_SECONDS - statsRef.current.elapsedSeconds);
      setTimeRemaining(Math.ceil(newRemaining));

      // Chase gap updates based on relative speed difference
      const speedDiff = st.thiefSpeedLevel - st.policeSpeedLevel;
      const difficultyDrain = level === 'sulit' ? 0.34 : level === 'sedang' ? 0.22 : 0.14;
      st.chaseGap = Math.max(0.5, Math.min(10.0, st.chaseGap + (speedDiff * 0.26 - difficultyDrain) * 0.12));
      setChaseGapPct(Math.round(((st.chaseGap - 0.5) / 9.5) * 100));

      // Track max speed km/h (80 km/h base .. 180 km/h at level 5)
      const currentKmh = 80 + st.thiefSpeedLevel * 20;
      if (currentKmh > statsRef.current.maxSpeedKmh) {
        statsRef.current.maxSpeedKmh = currentKmh;
      }

      // Passive survival points
      statsRef.current.score += 1.2 * cfg.scoreMultiplier;
      setScore(Math.round(statsRef.current.score));

      // Check win/loss conditions
      if (st.chaseGap <= 0.75) {
        triggerGameOver(false);
      } else if (newRemaining <= 0) {
        triggerGameOver(true);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [cfg.scoreMultiplier, level, paused, triggerGameOver]);

  const moveLane = useCallback((dir: -1 | 1) => {
    if (engineStateRef.current.paused || engineStateRef.current.gameOver) return;
    const next = Math.max(-1, Math.min(1, engineStateRef.current.targetLane + dir));
    if (next !== engineStateRef.current.targetLane) {
      engineStateRef.current.targetLane = next;
      soundEngine.playLaneSwitch();
    }
  }, []);

  const currentQuestion = questions[questionIdx % questions.length];

  const handleAnswer = useCallback(
    (optIndex: number) => {
      if (answerLocked || paused || statsRef.current.finished) return;
      setSelectedOption(optIndex);
      setAnswerLocked(true);

      const isCorrect = optIndex === currentQuestion.correctIndex;
      statsRef.current.history.push({
        question: currentQuestion.question,
        selectedOption: currentQuestion.options[optIndex],
        correctOption: currentQuestion.options[currentQuestion.correctIndex],
        isCorrect,
        explanation: currentQuestion.explanation,
      });

      const st = engineStateRef.current;
      if (isCorrect) {
        soundEngine.playCorrect();
        statsRef.current.correctCount += 1;
        const pts = Math.round(150 * cfg.scoreMultiplier);
        statsRef.current.score += pts;
        setScore(Math.round(statsRef.current.score));

        const nextSpeed = Math.min(5, st.thiefSpeedLevel + 1);
        st.thiefSpeedLevel = nextSpeed;
        setThiefSpeed(nextSpeed);
        st.chaseGap = Math.min(10, st.chaseGap + 1.45);
        showToast(`Benar! +${pts} poin · Pencuri melesat lebih cepat!`, 'good');
      } else {
        soundEngine.playWrong();
        statsRef.current.wrongCount += 1;
        const nextSpeed = Math.max(1, st.thiefSpeedLevel - 1);
        st.thiefSpeedLevel = nextSpeed;
        setThiefSpeed(nextSpeed);
        st.chaseGap = Math.max(0.9, st.chaseGap - 1.1);
        showToast(`Kurang tepat! Jawaban: ${currentQuestion.options[currentQuestion.correctIndex]}`, 'warn');
      }

      window.setTimeout(() => {
        if (!statsRef.current.finished) {
          setSelectedOption(null);
          setAnswerLocked(false);
          setQuestionIdx((prev) => prev + 1);
        }
      }, 1150);
    },
    [answerLocked, cfg.scoreMultiplier, currentQuestion, paused, showToast]
  );

  // Keyboard shortcuts: ArrowLeft/A, ArrowRight/D, 1/2/3 for answers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLane(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveLane(1);
      } else if (e.key === '1') {
        handleAnswer(0);
      } else if (e.key === '2') {
        handleAnswer(1);
      } else if (e.key === '3') {
        handleAnswer(2);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAnswer, moveLane]);

  const handleThiefCollectBox = useCallback(() => {
    if (statsRef.current.finished) return;
    soundEngine.playBoxPickup();
    statsRef.current.boxesCollected += 1;
    const bonus = Math.round(100 * cfg.scoreMultiplier);
    statsRef.current.score += bonus;
    setScore(Math.round(statsRef.current.score));
    engineStateRef.current.chaseGap = Math.min(10, engineStateRef.current.chaseGap + 0.55);
    showToast(`Kotak [?] diambil! +${bonus} skor & cegah polisi ngebut!`, 'info');
  }, [cfg.scoreMultiplier, showToast]);

  const handlePoliceHitBox = useCallback(() => {
    if (statsRef.current.finished) return;
    // Police hits a "?" box and attempts a quiz check
    if (Math.random() <= cfg.policeQuizAccuracy) {
      soundEngine.playPoliceChirp();
      statsRef.current.policeBoostCount += 1;
      const st = engineStateRef.current;
      const nextPoliceSpeed = Math.min(5, st.policeSpeedLevel + 1);
      st.policeSpeedLevel = nextPoliceSpeed;
      setPoliceSpeed(nextPoliceSpeed);
      st.chaseGap = Math.max(0.95, st.chaseGap - 0.95);
      showToast('Polisi menabrak kotak [?] & menjawab benar! Laju polisi naik!', 'warn');
    }
  }, [cfg.policeQuizAccuracy, showToast]);

  const currentKmh = 80 + thiefSpeed * 20;

  return (
    <div className="relative w-full h-screen overflow-hidden select-none bg-sky-300">
      {/* Full-Viewport Interactive 3D Chase Arena */}
      <GameChase3D
        engineStateRef={engineStateRef}
        onThiefCollectBox={handleThiefCollectBox}
        onPoliceHitBox={handlePoliceHitBox}
      />

      {/* TOP HUD BAR matching Storyboard Panel 3 (Solid/RGBA surfaces, zero backdrop-blur) */}
      <header className="relative z-10 flex flex-wrap items-start justify-between gap-3 px-4 sm:px-6 pt-3 pointer-events-none">
        {/* Top-Left: Pemain (Pencuri) Speed Capsule */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-slate-900/90 border-2 border-slate-400/70 px-3.5 py-2 shadow-lg">
          <ThiefAvatarBadge className="w-11 h-11 shrink-0" />
          <div className="pr-2">
            <div className="flex items-center gap-2 text-white">
              <span className="font-display text-sm sm:text-base font-bold leading-tight">
                Pemain <span className="text-sky-300 text-xs font-semibold">(Pencuri)</span>
              </span>
              <span className="font-mono-num text-xs text-lime-300 font-bold">
                {currentKmh} km/j
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-200 font-semibold">Kecepatan:</span>
              <div className="flex items-center gap-1" aria-label={`Kecepatan pencuri ${thiefSpeed} dari 5`}>
                {[1, 2, 3, 4, 5].map((seg) => (
                  <span
                    key={seg}
                    className={`w-4 h-3 rounded-sm border border-slate-950 transition-colors ${
                      seg <= thiefSpeed ? 'bg-lime-400 shadow-[0_0_6px_#84cc16]' : 'bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Top-Center: Stopwatch Waktu + Score & Distance */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-full bg-slate-900/90 border-2 border-slate-300/75 px-4 py-1.5 shadow-lg">
          <div className="w-10 h-10 rounded-full bg-white border-2 border-slate-800 flex items-center justify-center shrink-0">
            <Clock className="w-6 h-6 text-slate-900" />
          </div>
          <div className="text-center pr-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-200">Waktu</p>
            <p className="font-mono-num text-xl sm:text-2xl font-bold text-white leading-none">
              {formatTimeMMSS(timeRemaining)}
            </p>
          </div>
          <div className="h-8 w-px bg-slate-600" aria-hidden="true" />
          <div className="text-left min-w-[78px]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">Skor</p>
            <p className="font-mono-num text-lg font-bold text-white leading-none">
              {score.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="hidden md:flex flex-col w-24">
            <div className="flex justify-between text-[10px] font-bold text-slate-300 mb-1">
              <span>Jarak Aman</span>
              <span>{chaseGapPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
              <div
                className={`h-full transition-all duration-200 ${
                  chaseGapPct > 45 ? 'bg-emerald-400' : chaseGapPct > 22 ? 'bg-amber-400' : 'bg-red-500'
                }`}
                style={{ width: `${chaseGapPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Top-Right: Polisi Speed Capsule + Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-3 rounded-full bg-slate-900/90 border-2 border-slate-400/70 px-3.5 py-2 shadow-lg">
            <PoliceAvatarBadge className="w-11 h-11 shrink-0" />
            <div className="pr-2">
              <div className="flex items-center gap-2 text-white">
                <span className="font-display text-sm sm:text-base font-bold leading-tight">Polisi</span>
                <span className="text-[11px] text-amber-300 font-bold">Level {cfg.label}</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-slate-200 font-semibold">Kecepatan:</span>
                <div className="flex items-center gap-1" aria-label={`Kecepatan polisi ${policeSpeed} dari 5`}>
                  {[1, 2, 3, 4, 5].map((seg) => (
                    <span
                      key={seg}
                      className={`w-4 h-3 rounded-sm border border-slate-950 transition-colors ${
                        seg <= policeSpeed ? 'bg-red-500 shadow-[0_0_6px_#ef4444]' : 'bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Lanjutkan permainan' : 'Jeda permainan'}
            className="w-11 h-11 rounded-full bg-amber-400 border-2 border-white text-amber-950 shadow-md flex items-center justify-center hover:brightness-105 cursor-pointer"
          >
            {paused ? <Play className="w-5 h-5 fill-amber-950" /> : <Pause className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            className="w-11 h-11 rounded-full bg-sky-500 border-2 border-white text-white shadow-md flex items-center justify-center hover:brightness-105 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onExitToDashboard}
            aria-label="Kembali ke Dashboard"
            className="w-11 h-11 rounded-full bg-blue-700 border-2 border-white text-white shadow-md flex items-center justify-center hover:brightness-105 cursor-pointer"
          >
            <Home className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Live Feedback Toast Banner (Non-blocking) */}
      {toastMsg && (
        <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-20 px-4">
          <div
            className={`rounded-full border-2 border-white px-5 py-2 font-display text-sm sm:text-base font-bold text-white shadow-xl ${
              toastMsg.tone === 'good'
                ? 'bg-emerald-600'
                : toastMsg.tone === 'warn'
                ? 'bg-red-600'
                : 'bg-amber-600'
            }`}
          >
            {toastMsg.text}
          </div>
        </div>
      )}

      {/* LEFT QUESTION PANEL matching Storyboard Panel 3 */}
      <aside className="relative z-10 mt-4 ml-4 sm:ml-6 w-[290px] sm:w-[335px] pointer-events-auto">
        {/* Parchment Question Card */}
        <div className="parchment-panel rounded-2xl p-4 text-center">
          <p className="font-display text-lg font-bold text-amber-900">Pertanyaan:</p>
          <p className="mt-1.5 text-base sm:text-[17px] font-extrabold text-slate-900 leading-snug">
            {currentQuestion.question}
          </p>
        </div>

        {/* 3 Glossy Blue Option Buttons (A, B, C) */}
        <div className="mt-2.5 flex flex-col gap-2">
          {currentQuestion.options.map((opt, idx) => {
            const letter = ['A', 'B', 'C'][idx];
            const isSelected = selectedOption === idx;
            const isCorrectOpt = idx === currentQuestion.correctIndex;

            let btnStyle =
              'from-sky-400 via-blue-500 to-blue-600 border-white text-white shadow-[0_4px_0_#1e3a8a] hover:brightness-105';
            if (answerLocked) {
              if (isCorrectOpt) {
                btnStyle =
                  'from-emerald-400 via-green-500 to-emerald-600 border-white text-white shadow-[0_4px_0_#166534]';
              } else if (isSelected) {
                btnStyle =
                  'from-rose-400 via-red-500 to-red-600 border-white text-white shadow-[0_4px_0_#991b1b]';
              } else {
                btnStyle =
                  'from-slate-500 to-slate-600 border-slate-300 text-slate-200 opacity-75 shadow-[0_3px_0_#334155]';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answerLocked || paused}
                onClick={() => handleAnswer(idx)}
                className={`w-full rounded-full bg-gradient-to-b border-3 px-4 py-2.5 text-left font-display text-sm sm:text-base font-bold transition-transform active:translate-y-0.5 cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span className="inline-block w-6 font-extrabold">{letter}.</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>
      </aside>

      {/* BOTTOM HUD ROW: Left Tip Box | Center Lane Controls | Right Tip Box */}
      <footer className="fixed bottom-3 inset-x-0 z-10 px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-3 pointer-events-none">
        {/* Bottom-Left Tip Box matching Storyboard Panel 3 */}
        <div className="parchment-panel rounded-2xl px-4 py-2.5 max-w-[300px] hidden lg:flex items-center gap-3 pointer-events-auto">
          <div className="w-10 h-10 rounded-full bg-amber-200 border-2 border-amber-700 flex items-center justify-center shrink-0">
            <Lightbulb className="w-6 h-6 text-amber-700 fill-yellow-300" />
          </div>
          <p className="text-xs font-bold text-slate-800 leading-snug">
            Jika kamu menjawab dengan benar, <span className="text-red-700">pencuri</span> akan semakin cepat!
          </p>
        </div>

        {/* Center Compact Lane Steering Controls */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-slate-900/90 border-2 border-white/80 px-3 py-1.5 shadow-xl">
          <button
            type="button"
            onClick={() => moveLane(-1)}
            className="inline-flex items-center gap-1 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-sm px-4 py-2 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
            Kiri
          </button>
          <span className="text-[11px] font-semibold text-slate-200 px-1.5 hidden sm:inline whitespace-nowrap">
            Geser Jalur (← / →) · Jawab (1 / 2 / 3)
          </span>
          <button
            type="button"
            onClick={() => moveLane(1)}
            className="inline-flex items-center gap-1 rounded-full bg-sky-500 hover:bg-sky-400 text-white font-display font-bold text-sm px-4 py-2 active:scale-95 transition-all cursor-pointer"
          >
            Kanan
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom-Right Tip Box matching Storyboard Panel 3 */}
        <div className="parchment-panel rounded-2xl px-4 py-2.5 max-w-[330px] hidden lg:flex items-center gap-3 pointer-events-auto">
          <PoliceAvatarBadge className="w-10 h-10 shrink-0" />
          <p className="text-xs font-bold text-slate-800 leading-snug">
            Jika polisi menabrak kotak tanda tanya dan menjawab dengan benar, laju{' '}
            <span className="text-red-700">polisi</span> akan semakin cepat!
          </p>
        </div>
      </footer>

      {/* Pause Overlay Modal */}
      {paused && (
        <div className="fixed inset-0 z-30 bg-slate-950/65 flex items-center justify-center p-4">
          <div className="parchment-panel rounded-3xl p-7 max-w-sm w-full text-center">
            <h2 className="font-display text-3xl font-bold text-amber-950">Permainan Dijeda</h2>
            <p className="mt-2 text-sm font-semibold text-slate-700">
              Siap melanjutkan aksi kejar-kejaran sepak bola?
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="w-full rounded-full bg-gradient-to-b from-lime-400 to-green-600 border-3 border-white py-3 font-display text-xl font-bold text-white shadow-[0_4px_0_#166534] cursor-pointer"
              >
                Lanjutkan
              </button>
              <button
                type="button"
                onClick={onExitToDashboard}
                className="w-full rounded-full bg-gradient-to-b from-sky-400 to-blue-600 border-3 border-white py-3 font-display text-lg font-bold text-white shadow-[0_4px_0_#1e3a8a] cursor-pointer"
              >
                Pilih Level Lain
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
