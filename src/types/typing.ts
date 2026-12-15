export type Language = 'vi' | 'en';

export type DurationOption = 20 | 30 | 60 | 120;

export interface WordToken {
  wordIndex: number;
  start: number;
  end: number;
  chars: string[];
  hasTrailingSpace: boolean;
}

export interface TypingStats {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  correctWords: number;
  attemptedWords: number;
  correctChars: number;
  totalTypedChars: number;
  completedPassages: number;
}

export interface TestSummary extends TypingStats {
  language: Language;
  duration: DurationOption;
  elapsedSeconds: number;
  finishedAt: number;
}
