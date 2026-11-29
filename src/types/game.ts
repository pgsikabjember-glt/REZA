export type ScreenState = 'title' | 'dashboard' | 'playing' | 'result';

export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit';

export interface SoccerQuestion {
  id: string;
  level: DifficultyLevel;
  question: string;
  options: [string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface AnsweredRecord {
  question: string;
  selectedOption: string;
  correctOption: string;
  isCorrect: boolean;
  explanation: string;
}

export interface GameResultStats {
  won: boolean;
  score: number;
  timeFormatted: string;
  elapsedSeconds: number;
  maxSpeedKmh: number;
  correctCount: number;
  wrongCount: number;
  policeBoostCount: number;
  boxesCollected: number;
  level: DifficultyLevel;
  history: AnsweredRecord[];
}
