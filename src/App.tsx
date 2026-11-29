import { useCallback, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { DashboardScreen } from './components/DashboardScreen';
import { GameScreen } from './components/GameScreen';
import { ResultScreen } from './components/ResultScreen';
import { TitleScreen } from './components/TitleScreen';
import { DifficultyLevel, GameResultStats, ScreenState } from './types/game';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('title');
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel>('mudah');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gameSessionKey, setGameSessionKey] = useState(1);
  const [lastResult, setLastResult] = useState<GameResultStats | null>(null);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) soundEngine.playClick();
      return next;
    });
  }, []);

  const handleStartFromTitle = useCallback(() => {
    soundEngine.playClick();
    setScreen('dashboard');
  }, []);

  const handleSelectLevel = useCallback((level: DifficultyLevel) => {
    soundEngine.playClick();
    setSelectedLevel(level);
    setGameSessionKey((k) => k + 1);
    setScreen('playing');
  }, []);

  const handleFinishGame = useCallback((stats: GameResultStats) => {
    setLastResult(stats);
    setScreen('result');
  }, []);

  const handlePlayAgain = useCallback(() => {
    soundEngine.playClick();
    setGameSessionKey((k) => k + 1);
    setScreen('playing');
  }, []);

  const handleMainMenu = useCallback(() => {
    soundEngine.playClick();
    setScreen('dashboard');
  }, []);

  const handleGoHome = useCallback(() => {
    soundEngine.playClick();
    setScreen('title');
  }, []);

  if (screen === 'title') {
    return (
      <TitleScreen
        onStart={handleStartFromTitle}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />
    );
  }

  if (screen === 'dashboard') {
    return (
      <DashboardScreen
        onSelectLevel={handleSelectLevel}
        onGoHome={handleGoHome}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
      />
    );
  }

  if (screen === 'playing') {
    return (
      <GameScreen
        key={gameSessionKey}
        level={selectedLevel}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onExitToDashboard={handleMainMenu}
        onFinishGame={handleFinishGame}
      />
    );
  }

  return (
    <ResultScreen
      stats={
        lastResult ?? {
          won: true,
          score: 1250,
          timeFormatted: '01:30',
          elapsedSeconds: 90,
          maxSpeedKmh: 180,
          correctCount: 8,
          wrongCount: 1,
          policeBoostCount: 1,
          boxesCollected: 4,
          level: selectedLevel,
          history: [],
        }
      }
      onPlayAgain={handlePlayAgain}
      onMainMenu={handleMainMenu}
    />
  );
}
